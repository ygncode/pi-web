import { describe, expect, it, vi } from 'vitest';
import { render } from '@testing-library/svelte';
import userEvent from '@testing-library/user-event';
import SessionDisplayDefaultsSettings from './SessionDisplayDefaultsSettings.svelte';

const ACTIVITY = 'pi-web:v1:toggle:activity';
const THINKING = 'pi-web:v1:toggle:thinking';
const TOOLS = 'pi-web:v1:toggle:tools';
const TOOL_OUTPUTS = 'pi-web:v1:toggle:tool-outputs';
const TOUCH_FOCUS = 'pi-web:v1:touch-focus:enabled';

function mount(settings) {
  const onSave = vi.fn();
  const { container } = render(SessionDisplayDefaultsSettings, { props: { settings, onSave } });
  const input = (key) => container.querySelector(`[data-setting="${key}"]`);
  return { container, input, onSave };
}

describe('SessionDisplayDefaultsSettings', () => {
  it('starts with the activity view on, and the three settings it replaces disabled', () => {
    const { container, input } = mount({});
    expect(container.querySelector('input')).toBe(input(ACTIVITY));
    expect(input(ACTIVITY)).toBeChecked();
    for (const key of [THINKING, TOOLS, TOOL_OUTPUTS]) {
      expect(input(key)).toBeDisabled();
      expect(input(key)).toHaveAccessibleDescription(/have no effect/);
    }
    // They keep showing what is stored.
    expect(input(THINKING)).toBeChecked();
    expect(input(TOOL_OUTPUTS)).not.toBeChecked();
  });

  it('enables the three settings while the activity view is off', () => {
    const { container, input } = mount({ [ACTIVITY]: 'false' });
    expect(input(ACTIVITY)).not.toBeChecked();
    for (const key of [THINKING, TOOLS, TOOL_OUTPUTS]) expect(input(key)).toBeEnabled();
    expect(container.querySelector('#activity-view-note')).toBeNull();
  });

  it('keeps tool outputs disabled while tool calls are hidden', () => {
    const { input } = mount({ [ACTIVITY]: 'false', [TOOLS]: 'false' });
    expect(input(TOOLS)).toBeEnabled();
    expect(input(TOOL_OUTPUTS)).toBeDisabled();
  });

  it('saves the activity view', async () => {
    const { input, onSave } = mount({});
    await userEvent.click(input(ACTIVITY));
    expect(onSave).toHaveBeenCalledWith(ACTIVITY, 'false');
  });

  it('has the focus on touch screens off by default, and saves it', async () => {
    const { input, onSave } = mount({});
    expect(input(TOUCH_FOCUS)).not.toBeChecked();
    await userEvent.click(input(TOUCH_FOCUS));
    expect(onSave).toHaveBeenCalledWith(TOUCH_FOCUS, 'true');
  });
});
