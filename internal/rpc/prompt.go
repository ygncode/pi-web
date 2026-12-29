package rpc

import (
	"bufio"
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"os"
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
	// Isolated runs from a temporary cwd with only built-in providers and
	// models.json. It waits for the RPC turn to settle after acknowledgment.
	Isolated bool
}

// OneShotPrompt spawns an ephemeral, tool-less `pi --mode rpc`, sends a single
// prompt, accumulates the assistant's reply text, and tears the subprocess
// down. It is the structured-RPC analogue of OneShot for sessionless
// completions (e.g. generating a session title) and never writes to the
// sessions directory.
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
	piPath, err := exec.LookPath("pi")
	if err != nil {
		return "", fmt.Errorf("pi executable not found: %w", err)
	}

	args := []string{"--mode", "rpc", "--no-session", "--no-tools", "--no-context-files", "--no-extensions"}
	var cwd string
	if opts.Isolated {
		cwd, err = os.MkdirTemp("", "pi-web-explain-")
		if err != nil {
			return "", err
		}
		defer os.RemoveAll(cwd)
		args = append(args, "--no-skills", "--no-prompt-templates", "--thinking", "off")
		// Older Pi has no built-in MCP support and rejects --no-mcp.
		// --version exits before loading models or extensions (unlike --help).
		probe := exec.CommandContext(ctx, piPath, "--version")
		probe.Dir = cwd
		if out, err := probe.Output(); err == nil {
			var major, minor, patch int
			version := strings.TrimPrefix(strings.TrimSpace(string(out)), "v")
			if n, _ := fmt.Sscanf(version, "%d.%d.%d", &major, &minor, &patch); n == 3 &&
				(major > 1 || major == 1 && (minor > 0 || patch >= 4)) {
				args = append(args, "--no-mcp")
			}
		}
	}
	if strings.TrimSpace(opts.Model) != "" {
		args = append(args, "--model", opts.Model)
	}
	if strings.TrimSpace(opts.SystemPrompt) != "" {
		args = append(args, "--system-prompt", opts.SystemPrompt)
	}

	cmd := exec.CommandContext(ctx, piPath, args...)
	cmd.Dir = cwd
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
	// shut down before the turn runs. We close it in the teardown below.
	defer func() {
		_ = stdin.Close()
		if cmd.Process != nil {
			_ = cmd.Process.Kill()
		}
		_ = cmd.Wait()
	}()

	reqID := fmt.Sprintf("title-%d", time.Now().UnixNano())
	promptCmd := map[string]any{
		"id":                reqID,
		"type":              "prompt",
		"message":           opts.Message,
		"streamingBehavior": "steer",
	}
	if err := WriteCommand(stdin, promptCmd); err != nil {
		return "", err
	}

	type result struct {
		text string
		err  error
	}
	resCh := make(chan result, 1)
	go func() {
		scanner := bufio.NewScanner(stdout)
		scanner.Buffer(make([]byte, 0, 64*1024), 16*1024*1024)
		var text string
		var replyErr error
		for scanner.Scan() {
			line := strings.TrimSpace(scanner.Text())
			if line == "" || line[0] != '{' {
				continue
			}
			var probe struct {
				Type      string `json:"type"`
				ID        string `json:"id"`
				OK        *bool  `json:"success"`
				WillRetry *bool  `json:"willRetry"`
				Aborted   bool   `json:"aborted"`
				Data      struct {
					Disposition string `json:"disposition"`
				} `json:"data"`
			}
			if err := json.Unmarshal([]byte(line), &probe); err != nil {
				continue
			}
			switch probe.Type {
			case "agent_end":
				text, replyErr = assistantTextFromAgentEnd(line)
				// Older pi versions did not send willRetry or agent_settled.
				if opts.Isolated && probe.WillRetry == nil {
					resCh <- result{text: text, err: replyErr}
					return
				}
			case "agent_settled":
				if opts.Isolated {
					if probe.Aborted {
						replyErr = errors.New("pi aborted the prompt")
					}
					resCh <- result{text: text, err: replyErr}
					return
				}
			case "response":
				if probe.ID != reqID {
					continue
				}
				if opts.Isolated {
					// Modern pi acknowledges the prompt before it settles.
					if (probe.OK == nil || *probe.OK) && probe.Data.Disposition != "handled" {
						continue
					}
					resCh <- result{err: errors.New("pi did not start the prompt")}
					return
				}
				resCh <- result{text: text}
				return
			}
		}
		if err := scanner.Err(); err != nil {
			resCh <- result{err: err}
			return
		}
		resCh <- result{err: errors.New("pi closed stdout without finishing the prompt")}
	}()

	select {
	case r := <-resCh:
		if err := ctx.Err(); err != nil {
			return "", err
		}
		if r.err != nil {
			return "", r.err
		}
		return strings.TrimSpace(r.text), nil
	case <-ctx.Done():
		return "", ctx.Err()
	}
}

// assistantTextFromAgentEnd pulls the final assistant text out of an agent_end
// event line: messages[last assistant].content[] joined over type=="text".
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
