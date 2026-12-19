import { describe, expect, it, afterEach } from 'vitest';
import { render, cleanup } from '@testing-library/svelte';
import ToolCall from './ToolCall.svelte';
import { applyToggleStateToNode, loadToggleState } from '../../session/ui/toggle-state.js';

afterEach(cleanup);

function model({ entries = [], renderedTools = null } = {}) {
  return { entries, renderedTools };
}

describe('ToolCall', () => {
  it('renders a custom tool as escaped JSON when no pre-rendered HTML exists', () => {
    const call = { id: 'call-1', name: 'custom_tool', arguments: { value: '<x>' } };
    const { container } = render(ToolCall, { props: { call, model: model() } });
    expect(container.querySelector('.tool-name')?.textContent).toBe('custom_tool');
    // textContent decodes entities, so the raw chars appear (proving they were escaped in HTML).
    expect(container.querySelector('pre')?.textContent).toContain('"value": "<x>"');
  });

  it('renders pre-rendered custom-tool HTML', () => {
    const call = { id: 'call-1', name: 'custom_tool', arguments: {} };
    const { container } = render(ToolCall, {
      props: {
        call,
        model: model({ renderedTools: { 'call-1': { callHtml: '<span>custom rendered</span>' } } }),
      },
    });
    expect(container.textContent).toContain('custom rendered');
  });

  it('renders a bash command', () => {
    const call = { id: 'b', name: 'bash', arguments: { command: 'ls -la' } };
    const { container } = render(ToolCall, { props: { call, model: model() } });
    expect(container.querySelector('.tool-command')?.textContent).toContain('ls -la');
  });

  it('renders an ask_user_question card with clickable options', () => {
    const call = {
      id: 'q',
      name: 'ask_user_question',
      arguments: {
        questions: [{ question: 'Pick one', options: [{ label: 'A' }, { label: 'B' }] }],
      },
    };
    const { container } = render(ToolCall, { props: { call, model: model() } });
    expect(container.querySelector('.ask-question-card')).not.toBeNull();
    const opts = container.querySelectorAll('.ask-question-option-action');
    expect(opts.length).toBe(2);
    expect(opts[0].dataset.answer).toBe('A');
  });

  it('renders ask_question question_text payloads', () => {
    const call = {
      id: 'q',
      name: 'ask_question',
      arguments: {
        questions: [
          {
            id: 'action',
            label: 'Action',
            question_text: 'What should I do?',
            options: [{ value: 'keep', label: 'Keep current' }],
            allowOther: false,
          },
        ],
      },
    };
    const { container } = render(ToolCall, { props: { call, model: model() } });
    expect(container.querySelector('.ask-question-text')?.textContent).toContain(
      'What should I do?',
    );
    expect(container.querySelector('.ask-question-header')?.textContent).toBe('Action');
    expect(container.querySelector('.ask-question-option-action')?.dataset.answer).toBe(
      'Keep current',
    );
  });

  it('renders completed ask_question array answers', () => {
    const call = {
      id: 'q',
      name: 'ask_question',
      arguments: {
        questions: [
          {
            id: 'action',
            question_text: 'What should I do?',
            options: [{ value: 'keep', label: 'Keep current' }],
          },
        ],
      },
    };
    const entries = [
      {
        type: 'message',
        id: 'result',
        message: {
          role: 'toolResult',
          toolCallId: 'q',
          content: [],
          details: { answers: [{ id: 'action', value: 'keep', label: 'Keep current' }] },
        },
      },
    ];
    const { container } = render(ToolCall, { props: { call, model: model({ entries }) } });
    expect(container.querySelector('.ask-question-option.selected')?.textContent).toContain(
      'Keep current',
    );
    expect(container.querySelector('.ask-question-answer')?.textContent).toContain('Keep current');
  });

  it('marks multi-select questions as needing submit', () => {
    const call = {
      id: 'q',
      name: 'pi_web_ask_user_question',
      arguments: {
        questions: [{ question: 'Pick many', multiSelect: true, options: [{ label: 'A' }] }],
      },
    };
    const { container } = render(ToolCall, { props: { call, model: model() } });
    expect(container.querySelector('.ask-question-card')?.dataset.needsSubmit).toBe('true');
    expect(container.querySelector('.ask-question-block')?.dataset.multiSelect).toBe('true');
  });

  describe('with tool calls hidden (#129)', () => {
    const askCall = {
      id: 'q',
      name: 'pi_web_ask_user_question',
      arguments: { questions: [{ question: 'Pick one', options: [{ label: 'A' }] }] },
    };
    const isShown = (el) => el && el.style.display !== 'none';

    it.each(['ask_user_question', 'pi_web_ask_user_question', 'ask_question'])(
      'keeps the %s card visible without a collapsed placeholder',
      (name) => {
        const { container } = render(ToolCall, {
          props: { call: { ...askCall, name }, model: model() },
        });
        applyToggleStateToNode(container, { toolsVisible: false });

        expect(isShown(container.querySelector('.tool-execution.ask-question-tool'))).toBe(true);
        expect(container.querySelector('.tool-call-collapsed')).toBeNull();
        expect(container.querySelector('.ask-question-option-action')?.disabled).toBe(false);
      },
    );

    it('keeps the card visible when tools are hidden by the configured default', () => {
      const storage = new Map([['pi-web:v1:toggle:tools', 'false']]);
      const state = loadToggleState({
        sessionId: 's1',
        storage: { getItem: (key) => storage.get(key) ?? null },
      });
      expect(state.toolsVisible).toBe(false);

      const { container } = render(ToolCall, { props: { call: askCall, model: model() } });
      applyToggleStateToNode(container, state);

      expect(isShown(container.querySelector('.ask-question-tool'))).toBe(true);
    });

    it('still hides ordinary tool calls behind their placeholder', () => {
      const call = { id: 'b', name: 'bash', arguments: { command: 'ls' } };
      const { container } = render(ToolCall, { props: { call, model: model() } });
      applyToggleStateToNode(container, { toolsVisible: false });

      expect(container.querySelector('.tool-execution').style.display).toBe('none');
      expect(container.querySelector('.tool-execution').classList).not.toContain(
        'ask-question-tool',
      );
      expect(container.querySelector('.tool-call-collapsed').style.display).toBe('block');
    });
  });
});
