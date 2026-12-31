import { afterEach, expect, it, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/svelte';
import MachineOptionsSettings from './MachineOptionsSettings.svelte';

const KEY = 'pi-web:v1:files:edit';

afterEach(() => {
  cleanup();
  document.querySelector('meta[name="pi-web-service"]')?.remove();
});

const show = (value) =>
  render(MachineOptionsSettings, { settings: { [KEY]: value }, storage: null, onSave: vi.fn() });

it.each([
  ['true', 'On'],
  ['false', 'Off'],
])('only shows the Files switch on the website: %s', (value, text) => {
  const service = document.createElement('meta');
  service.name = 'pi-web-service';
  service.content = '1';
  document.head.append(service);
  show(value);
  expect(document.querySelector('[data-files-edit-state]').textContent).toBe(text);
  expect(document.querySelector(`[data-setting="${KEY}"]`)).toBeNull();
  expect(screen.getByText(/This website cannot change it/)).toBeTruthy();
});

it('can be changed at home', () => {
  show('false');
  expect(document.querySelector(`[data-setting="${KEY}"]`).checked).toBe(false);
  expect(document.querySelector('[data-files-edit-state]')).toBeNull();
});
