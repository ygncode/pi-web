import { describe, expect, it } from 'vitest';
import { setupCatGatekeeper } from './cat-gatekeeper.js';
import { saveCatSettings } from './cat-settings.js';

function makeStorage(initial = {}) {
  const map = new Map(Object.entries(initial));
  return {
    getItem: (k) => (map.has(k) ? map.get(k) : null),
    setItem: (k, v) => map.set(k, String(v)),
    removeItem: (k) => map.delete(k),
  };
}

// Records the overlay calls the controller makes (the real overlay lives in
// <CatGatekeeper.svelte>; the controller is pure timer/phase logic).
function makeView() {
  const v = {
    visible: false,
    variant: null,
    timerText: null,
    message: null,
    snooze: null,
    showBreak(text) {
      v.visible = true;
      v.variant = 'break';
      v.timerText = text;
      v.message = null;
      v.snooze = false;
    },
    setBreakTimer(text) {
      v.timerText = text;
    },
    showSleep({ locked, showSnooze, message }) {
      v.visible = true;
      v.variant = locked ? 'locked' : 'sleep';
      v.message = message;
      v.snooze = showSnooze;
    },
    hide() {
      v.visible = false;
    },
  };
  return v;
}

// Build a harness with a controllable clock and active state.
function harness({ hour = 10, minute = 0, settings } = {}) {
  const storage = makeStorage();
  if (settings) saveCatSettings(settings, { storage });

  const base = new Date(2026, 4, 31, hour, minute, 0).getTime();
  const clock = { ms: 0 };
  const nowFn = () => base + clock.ms;

  const focusState = { active: true };
  const view = makeView();

  const controller = setupCatGatekeeper({
    windowImpl: {},
    storage,
    nowFn,
    isActive: () => focusState.active,
    view,
    setIntervalImpl: () => 0,
    clearIntervalImpl: () => {},
  });

  const advance = (ms) => {
    clock.ms += ms;
  };
  const tick = (ms = 1000) => {
    advance(ms);
    controller.tick();
  };

  return { storage, controller, focusState, advance, tick, view };
}

describe('cat gatekeeper timer', () => {
  it('decrements focus only while active', () => {
    const h = harness({ settings: { focusMin: 25, breakMin: 5 } });
    h.controller.start();

    h.focusState.active = false;
    const before = h.controller.getState().focusRemainingMs;
    h.tick(2000);
    expect(h.controller.getState().focusRemainingMs).toBe(before);

    h.focusState.active = true;
    h.tick(2000);
    expect(h.controller.getState().focusRemainingMs).toBe(before - 2000);
  });

  it('enters break when focus runs out and shows the countdown overlay', () => {
    const h = harness({ settings: { focusMin: 1, breakMin: 5 } });
    h.controller.start();

    // Drain 60s of focus in 2s clamped steps.
    for (let i = 0; i < 35; i++) h.tick(2000);

    expect(h.controller.getState().phase).toBe('break');
    expect(h.view.variant).toBe('break');
    expect(h.view.timerText).toMatch(/^0[45]:/);
  });

  it('ends the break and resets focus after the break elapses', () => {
    const h = harness({ settings: { focusMin: 1, breakMin: 1 } });
    h.controller.start();
    h.controller.skipToBreak();
    expect(h.controller.getState().phase).toBe('break');

    h.tick(61_000); // longer than the 1-minute break
    expect(h.controller.getState().phase).toBe('focus');
    expect(h.controller.getState().focusRemainingMs).toBe(60_000);
    expect(h.view.visible).toBe(false);
  });

  it('skipToBreak jumps straight to a break', () => {
    const h = harness({ settings: { focusMin: 25, breakMin: 5 } });
    h.controller.start();
    h.controller.skipToBreak();
    expect(h.controller.getState().phase).toBe('break');
  });

  it('does nothing when disabled', () => {
    const h = harness({ settings: { enabled: false, focusMin: 1 } });
    h.controller.start();
    for (let i = 0; i < 35; i++) h.tick(2000);
    expect(h.controller.getState().phase).toBe('focus');
    expect(h.view.visible).toBe(false);
  });

  it('persists remaining focus to storage', () => {
    const h = harness({ settings: { focusMin: 25 } });
    h.controller.start();
    h.tick(2000);
    const saved = Number(h.storage.getItem('pi-web:v1:cat:focus-remaining-ms'));
    expect(saved).toBeGreaterThan(0);
    expect(saved).toBeLessThanOrEqual(25 * 60000);
  });
});

describe('cat gatekeeper bedtime', () => {
  it('shows the sleepy cat at bedtime and locks after the reminder', () => {
    const h = harness({ hour: 23, minute: 0, settings: { bedtime: '23:00', sleepMin: 2 } });
    h.controller.start(); // immediate tick greets at/after bedtime

    expect(h.controller.getState().phase).toBe('sleep');
    expect(h.view.variant).toBe('sleep');
    expect(h.view.message).toBe('Time to sleep!');

    h.tick(2 * 60000 + 1000);
    expect(h.controller.getState().phase).toBe('sleep-locked');
    expect(h.view.message).toMatch(/Locked for the night/);
  });

  it('does not trigger bedtime outside the sleep window', () => {
    const h = harness({ hour: 10, minute: 0, settings: { bedtime: '23:00' } });
    h.controller.start();
    expect(h.controller.getState().phase).toBe('focus');
  });

  it('snoozes the soft warning once, then brings the cat back and locks', () => {
    const h = harness({
      hour: 23,
      minute: 0,
      settings: { bedtime: '23:00', wakeup: '07:00', sleepMin: 2 },
    });
    h.controller.start();
    expect(h.controller.getState().phase).toBe('sleep');
    expect(h.view.snooze).toBe(true);

    // Snooze: overlay dismisses and we wait out the 5-minute snooze.
    h.controller.snooze();
    expect(h.controller.getState().phase).toBe('snooze');
    expect(h.controller.getState().snoozeUsed).toBe(true);
    expect(h.view.visible).toBe(false);

    // After the snooze window, the sleepy cat returns (still bedtime).
    h.tick(5 * 60000 + 1000);
    expect(h.controller.getState().phase).toBe('sleep');
    // Snooze already used: the button is now hidden.
    expect(h.view.snooze).toBe(false);

    // A second snooze attempt is ignored.
    h.controller.snooze();
    expect(h.controller.getState().phase).toBe('sleep');

    // The reminder then locks as usual.
    h.tick(2 * 60000 + 1000);
    expect(h.controller.getState().phase).toBe('sleep-locked');
  });

  it('does not snooze once locked', () => {
    const h = harness({ hour: 23, minute: 0, settings: { bedtime: '23:00', sleepMin: 1 } });
    h.controller.start();
    h.tick(60_000 + 1000);
    expect(h.controller.getState().phase).toBe('sleep-locked');
    h.controller.snooze();
    expect(h.controller.getState().phase).toBe('sleep-locked');
  });

  const night = { bedtime: '23:00', wakeup: '07:00', sleepMin: 2, focusMin: 25 };
  const HOUR = 3600_000;

  it('leaves at the wake-up time and comes back the next night', () => {
    const h = harness({ hour: 23, settings: night });
    h.controller.start();
    h.tick(3 * 60_000);
    expect(h.view.variant).toBe('locked');

    h.tick(8 * HOUR - 4 * 60_000); // 06:59
    expect(h.view.visible).toBe(true);
    h.focusState.active = false; // the page can wake up in the background
    h.tick(60_000); // 07:00
    expect(h.view.visible).toBe(false);
    expect(h.controller.getState()).toMatchObject({
      phase: 'focus',
      focusRemainingMs: 25 * 60_000,
    });

    h.focusState.active = true;
    h.tick(16 * HOUR); // 23:00 again
    expect(h.view.variant).toBe('sleep');
    expect(h.view.visible).toBe(true);
    expect(h.view.snooze).toBe(true);
  });

  it('leaves at the wake-up time during the reminder and after a snooze', () => {
    const h = harness({ hour: 6, minute: 58, settings: night });
    h.controller.start();
    expect(h.controller.getState().phase).toBe('sleep');
    h.controller.snooze();
    h.tick(3 * 60_000); // 07:01, still snoozed
    expect(h.controller.getState()).toMatchObject({ phase: 'focus', snoozeUsed: false });

    const reminder = harness({ hour: 6, minute: 59, settings: night });
    reminder.controller.start();
    reminder.tick(60_000);
    expect(reminder.view.visible).toBe(false);
  });

  it('comes back when it is switched off and on again at night', () => {
    const h = harness({ hour: 23, settings: night });
    h.controller.start();
    saveCatSettings({ enabled: false }, { storage: h.storage });
    h.tick();
    expect(h.view.visible).toBe(false);
    saveCatSettings({ enabled: true }, { storage: h.storage });
    h.tick();
    expect(h.view.visible).toBe(true);
  });
});
