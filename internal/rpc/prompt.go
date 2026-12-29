package rpc

import (
	"bufio"
	"context"
	_ "embed"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"os"
	"os/exec"
	"path/filepath"
	"strings"
	"sync"
	"time"
)

// PromptOpts configures a one-shot, ephemeral prompt run.
type PromptOpts struct {
	// Message is the user prompt to send.
	Message string
	// Model is "provider/id", or "" for pi's default model. It thinks as little as
	// it can.
	Model string
	// SystemPrompt overrides pi's default coding-assistant system prompt.
	SystemPrompt string
}

// These name the problem without pi's own words, which can be those of one of the
// user's extensions and hold a key. A terminal shows them.
var (
	errPiExited  = errors.New("pi exited before the model had answered; the model or an extension may have failed to load, start pi in a terminal with this model to see why")
	errPiRefused = errors.New("pi refused the prompt; send one in a terminal with this model to see why")

	errThinkingRefused = errors.New("the model refused the thinking level")
)

// pi raises a level that its model list says the model lacks. That list can be
// wrong, and then the provider refuses the request, before the model does any
// work. leastThinking has the level each model accepted after such a refusal.
var (
	thinkingLevels = []string{"off", "minimal", "low", "medium"}
	leastThinking  sync.Map
)

//go:embed models_only.ts
var modelsOnlyExtension []byte

// OneShotPrompt spawns an ephemeral, tool-less `pi --mode rpc`, sends a single
// prompt, returns the assistant's reply text, and tears the subprocess down. It
// is the structured-RPC analogue of OneShot for sessionless completions (e.g.
// generating a session title) and never writes to the sessions directory.
//
// The model may come from one of the user's extensions, but nothing else of them
// may take part: they could add tools or act on the prompt. So pi loads only
// models_only.ts, which lets them register models. pi runs in a temporary
// directory, so nothing of a project is loaded.
func OneShotPrompt(ctx context.Context, opts PromptOpts) (string, error) {
	first := 0
	if known, ok := leastThinking.Load(opts.Model); ok {
		first = known.(int)
	}
	for i := first; ; i++ {
		text, err := promptOnce(ctx, opts, thinkingLevels[i])
		if err == nil && i > first {
			leastThinking.Store(opts.Model, i)
		}
		if !errors.Is(err, errThinkingRefused) || i == len(thinkingLevels)-1 {
			return text, err
		}
	}
}

func promptOnce(ctx context.Context, opts PromptOpts, thinking string) (string, error) {
	if strings.TrimSpace(opts.Message) == "" {
		return "", errors.New("prompt message is empty")
	}
	if _, err := exec.LookPath("pi"); err != nil {
		return "", fmt.Errorf("pi executable not found: %w", err)
	}
	dir, err := os.MkdirTemp("", "pi-web-prompt-")
	if err != nil {
		return "", err
	}
	defer os.RemoveAll(dir)
	extension := filepath.Join(dir, "models-only.ts")
	if err := os.WriteFile(extension, modelsOnlyExtension, 0o600); err != nil {
		return "", err
	}

	args := []string{
		"--mode", "rpc", "--no-session", "--no-tools",
		"--no-extensions", "--extension", extension, // also turns off pi's own MCP support
		"--no-context-files", "--no-skills", "--no-prompt-templates", "--thinking", thinking,
	}
	if strings.TrimSpace(opts.Model) != "" {
		args = append(args, "--model", opts.Model)
	}
	if strings.TrimSpace(opts.SystemPrompt) != "" {
		args = append(args, "--system-prompt", opts.SystemPrompt)
	}

	cmd := exec.CommandContext(ctx, "pi", args...)
	cmd.Dir = dir
	stdin, err := cmd.StdinPipe()
	if err != nil {
		return "", err
	}
	stdout, err := cmd.StdoutPipe()
	if err != nil {
		return "", err
	}
	if err := cmd.Start(); err != nil {
		return "", err
	}
	// Keep stdin open for the lifetime of the call: closing it early makes pi
	// shut down before the turn runs.
	defer func() {
		_ = stdin.Close()
		_ = cmd.Process.Kill()
		_ = cmd.Wait()
	}()

	reqID := fmt.Sprintf("prompt-%d", time.Now().UnixNano())
	promptCmd := map[string]any{
		"id":                reqID,
		"type":              "prompt",
		"message":           opts.Message,
		"streamingBehavior": "steer",
	}
	// pi may already have exited over its arguments; reading its output tells.
	_ = WriteCommand(stdin, promptCmd)

	type result struct {
		text string
		err  error
	}
	resCh := make(chan result, 1)
	go func() {
		text, err := readPromptReply(stdout, reqID)
		resCh <- result{text, err}
	}()

	select {
	case r := <-resCh:
		if ctx.Err() != nil {
			return "", ctx.Err()
		}
		return strings.TrimSpace(r.text), r.err
	case <-ctx.Done():
		return "", ctx.Err()
	}
}

// readPromptReply reads pi's events until the run has settled. pi's response
// only says that it accepted the prompt; the model answers later. An agent_end
// can be followed by another one when pi tries again, so the last one counts.
func readPromptReply(stdout io.Reader, reqID string) (string, error) {
	scanner := bufio.NewScanner(stdout)
	scanner.Buffer(make([]byte, 0, 64*1024), 16*1024*1024)
	var text string
	replyErr := errors.New("pi settled without an answer")
	for scanner.Scan() {
		line := scanner.Text()
		var event struct {
			Type    string `json:"type"`
			ID      string `json:"id"`
			Success bool   `json:"success"`
			Data    struct {
				Disposition string `json:"disposition"`
			} `json:"data"`
		}
		if err := json.Unmarshal([]byte(line), &event); err != nil {
			continue
		}
		switch event.Type {
		case "response":
			if event.ID != reqID {
				continue
			}
			if !event.Success {
				return "", errPiRefused
			}
			if event.Data.Disposition == "handled" {
				return "", errors.New("an extension took the prompt")
			}
		case "agent_end":
			text, replyErr = assistantTextFromAgentEnd(line)
		case "agent_settled":
			return text, replyErr
		}
	}
	if err := scanner.Err(); err != nil {
		return "", err
	}
	return "", errPiExited
}

// assistantTextFromAgentEnd pulls the final assistant text out of an agent_end
// event line: messages[last assistant].content[] joined over type=="text".
// Content stays raw until then: pi 0.86.0 and newer put a system message first,
// whose content is a string.
func assistantTextFromAgentEnd(line string) (string, error) {
	var ev struct {
		Messages []struct {
			Role       string          `json:"role"`
			Content    json.RawMessage `json:"content"`
			StopReason string          `json:"stopReason"`
			Model      string          `json:"model"`
			Error      string          `json:"errorMessage"`
		} `json:"messages"`
	}
	if err := json.Unmarshal([]byte(line), &ev); err != nil {
		return "", errors.New("pi returned an invalid agent_end event")
	}
	for i := len(ev.Messages) - 1; i >= 0; i-- {
		message := ev.Messages[i]
		if message.Role != "assistant" {
			continue
		}
		switch message.StopReason {
		case "error":
			// Such as "thinking.type.disabled is not supported for this model" or
			// "Unsupported value: 'reasoning.effort'". The name of a model may have
			// these words too.
			reason := strings.ToLower(strings.ReplaceAll(message.Error, message.Model, ""))
			// "429 rate limit reached for reasoning tokens" is no refusal.
			rateLimited := strings.Contains(reason, "429") || strings.Contains(reason, "rate limit") || strings.Contains(reason, "rate_limit")
			if !rateLimited && (strings.Contains(reason, "thinking") || strings.Contains(reason, "reasoning")) {
				return "", errThinkingRefused
			}
			return "", errors.New("pi reported a model error")
		case "aborted":
			return "", errors.New("pi aborted the prompt")
		}
		var parts []struct {
			Type string `json:"type"`
			Text string `json:"text"`
		}
		if err := json.Unmarshal(message.Content, &parts); err != nil {
			return "", errors.New("pi returned invalid assistant content")
		}
		var b strings.Builder
		for _, part := range parts {
			if part.Type == "text" {
				b.WriteString(part.Text)
			}
		}
		return b.String(), nil
	}
	return "", errors.New("pi ended without an assistant message")
}
