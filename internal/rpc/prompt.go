package rpc

import (
	"bufio"
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"os/exec"
	"strings"
	"time"
)

// PromptOpts configures a one-shot, ephemeral prompt run.
type PromptOpts struct {
	// Message is the user prompt to send.
	Message string
	// Model is a "provider/id" (optionally ":thinking") pattern, or "" for pi's
	// default model.
	Model string
	// SystemPrompt overrides pi's default coding-assistant system prompt.
	SystemPrompt string
}

// errPiEndedEarly means that pi exited before it accepted the prompt, so no
// model was asked.
var errPiEndedEarly = errors.New("pi exited before it accepted the prompt")

// OneShotPrompt spawns an ephemeral, tool-less `pi --mode rpc`, sends a single
// prompt, returns the assistant's reply text, and tears the subprocess down. It
// is the structured-RPC analogue of OneShot for sessionless completions (e.g.
// generating a session title) and never writes to the sessions directory.
//
// It first runs without extensions. pi does not know a model whose provider
// comes from an extension then, and exits before it accepts the prompt; only in
// that case it runs once more with extensions. The model is asked at most once.
//
// The flags matter:
//   - --no-session       ephemeral; nothing is persisted to the sessions dir.
//   - --no-tools         single non-agentic turn (no tool loop).
//   - --no-extensions    skip extension discovery / UI noise.
//   - --no-context-files don't load AGENTS.md/CLAUDE.md into the prompt.
func OneShotPrompt(ctx context.Context, opts PromptOpts) (string, error) {
	if strings.TrimSpace(opts.Message) == "" {
		return "", errors.New("prompt message is empty")
	}
	if _, err := exec.LookPath("pi"); err != nil {
		return "", fmt.Errorf("pi executable not found: %w", err)
	}

	args := []string{"--mode", "rpc", "--no-session", "--no-tools", "--no-context-files"}
	if strings.TrimSpace(opts.Model) != "" {
		args = append(args, "--model", opts.Model)
	}
	if strings.TrimSpace(opts.SystemPrompt) != "" {
		args = append(args, "--system-prompt", opts.SystemPrompt)
	}

	text, err := runPrompt(ctx, append(args, "--no-extensions"), opts.Message)
	if errors.Is(err, errPiEndedEarly) && ctx.Err() == nil {
		return runPrompt(ctx, args, opts.Message)
	}
	return text, err
}

func runPrompt(ctx context.Context, args []string, message string) (reply string, err error) {
	cmd := exec.CommandContext(ctx, "pi", args...)
	cmd.Dir = detachedPiDir()
	// A process that an extension started may keep stderr open after pi is gone.
	cmd.WaitDelay = time.Second
	stdin, err := cmd.StdinPipe()
	if err != nil {
		return "", err
	}
	stdout, err := cmd.StdoutPipe()
	if err != nil {
		return "", err
	}
	var stderrBuf strings.Builder
	cmd.Stderr = &stderrBuf

	if err := cmd.Start(); err != nil {
		return "", err
	}
	// Keep stdin open for the lifetime of the call: closing it early makes pi
	// shut down before the turn runs.
	defer func() {
		_ = stdin.Close()
		_ = cmd.Process.Kill()
		_ = cmd.Wait()
		if errors.Is(err, errPiEndedEarly) {
			err = fmt.Errorf("%w (stderr: %q)", err, stderrBuf.String())
		}
	}()

	reqID := fmt.Sprintf("prompt-%d", time.Now().UnixNano())
	promptCmd := map[string]any{
		"id":                reqID,
		"type":              "prompt",
		"message":           message,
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
	accepted := false
	var text string
	replyErr := errors.New("pi settled without an answer")
	for scanner.Scan() {
		line := scanner.Text()
		var event struct {
			Type    string `json:"type"`
			ID      string `json:"id"`
			Success bool   `json:"success"`
			Error   string `json:"error"`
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
				return "", fmt.Errorf("pi refused the prompt: %s", event.Error)
			}
			if event.Data.Disposition == "handled" {
				return "", errors.New("an extension took the prompt")
			}
			accepted = true
		case "agent_end":
			text, replyErr = assistantTextFromAgentEnd(line)
		case "agent_settled":
			return text, replyErr
		}
	}
	if err := scanner.Err(); err != nil {
		return "", err
	}
	if !accepted {
		return "", errPiEndedEarly
	}
	return "", errors.New("pi exited before the model had answered")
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
