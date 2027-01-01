// Every picture: which screen, how to get there, and which part of it to keep.
const DESKTOP = { width: 1280, height: 800 };
const PHONE = { width: 390, height: 844, isPhone: true };

const openSession = async (page, computers, key) => {
  await page.goto(`/session?id=${encodeURIComponent(computers.session(key))}`);
  await page.locator('#messages').waitFor();
  await page.locator('#pi-chat-composer[data-chat-available="true"]').waitFor();
  await page.locator('#pi-chat-model-label', { hasText: /\w/ }).waitFor();
};
async function openSteps(page) {
  await page.locator('#messages button.activity-line').last().click();
  await page.mouse.move(0, 0);
}

/** The area around elements, with some room, for pictures of a part of the screen. */
async function around(page, selectors, room = 12) {
  const boxes = await Promise.all(selectors.map((selector) => page.locator(selector).first().boundingBox()));
  const { width, height } = page.viewportSize();
  const left = Math.max(0, Math.min(...boxes.map(({ x }) => x)) - room);
  const top = Math.max(0, Math.min(...boxes.map(({ y }) => y)) - room);
  const right = Math.min(width, Math.max(...boxes.map((box) => box.x + box.width)) + room);
  const bottom = Math.min(height, Math.max(...boxes.map((box) => box.y + box.height)) + room);
  return { x: left, y: top, width: right - left, height: bottom - top };
}

export const PICTURES = {
  session: {
    ...DESKTOP,
    async show(page, computers) {
      await openSession(page, computers, 'filter');
      await openSteps(page);
    },
  },
  ipad: {
    width: 1080,
    height: 810,
    async show(page, computers) {
      await openSession(page, computers, 'question');
    },
  },
  phone: {
    ...PHONE,
    async show(page, computers) {
      await openSession(page, computers, 'filter');
    },
  },
  'phone-steps': {
    ...PHONE,
    async show(page, computers) {
      await openSession(page, computers, 'filter');
      await openSteps(page);
    },
  },
  'phone-projects': {
    ...PHONE,
    async show(page, computers) {
      await openSession(page, computers, 'filter');
      await page.locator('#tree-toggle').click();
    },
  },
  steps: {
    ...DESKTOP,
    async show(page, computers) {
      await openSession(page, computers, 'filter');
      await openSteps(page);
      const failed = page.locator('.step[data-status="failed"]');
      await failed.locator('button.step-toggle').click();
      await failed.evaluate((element) => element.scrollIntoView({ block: 'center' }));
      return around(page, ['#right-sidebar'], 0);
    },
  },
  question: {
    width: 1000,
    height: 760,
    async show(page, computers) {
      await openSession(page, computers, 'question');
      return around(page, ['.ask-question-card'], 24);
    },
  },
  commands: {
    width: 1100,
    height: 760,
    async show(page, computers) {
      await openSession(page, computers, 'filter');
      await page.locator('#pi-chat-message').fill('/');
      await page.locator('#pi-chat-slash-list .slash-item').nth(3).waitFor();
      return around(page, ['#pi-chat-slash-popup', '#pi-chat-composer']);
    },
  },
  mentions: {
    width: 1100,
    height: 760,
    async show(page, computers) {
      await openSession(page, computers, 'filter');
      await page.locator('#pi-chat-message').pressSequentially('Why does @tra');
      await page.locator('#pi-chat-mention-list .slash-item').first().waitFor();
      return around(page, ['#pi-chat-mention-popup', '#pi-chat-composer']);
    },
  },
  models: {
    width: 1100,
    height: 760,
    async show(page, computers) {
      await openSession(page, computers, 'filter');
      await page.locator('#pi-chat-model-label').click();
      await page.locator('#pi-chat-model-list').getByText('GPT-5.5').waitFor();
      return around(page, ['#pi-chat-model-popup', '#pi-chat-composer']);
    },
  },
  context: {
    width: 1100,
    height: 760,
    async show(page, computers) {
      await openSession(page, computers, 'filter');
      await page.locator('#pi-chat-context-usage').click();
      return around(page, ['#pi-chat-context-popover', '#pi-chat-composer']);
    },
  },
  artifacts: {
    ...DESKTOP,
    steps: true,
    async show(page, computers) {
      await openSession(page, computers, 'artifacts');
      await page.locator('#right-tab-artifacts').click();
      await page.locator('#right-pane-artifacts [role="tab"]', { hasText: 'elevation' }).click();
      await page.frameLocator('#right-pane-artifacts iframe').getByRole('heading', { name: 'Ridge Loop' }).waitFor();
    },
  },
  outline: {
    ...DESKTOP,
    tab: 'outline',
    async show(page, computers) {
      await openSession(page, computers, 'filter');
      await page.locator('#tree-container .tree-node').first().waitFor();
      return around(page, ['#sidebar'], 0);
    },
  },
  diff: {
    ...DESKTOP,
    async show(page, computers) {
      await computers.api(`/api/diff/reviews?session=${encodeURIComponent(computers.session('filter'))}`, {
        file: 'src/trails.ts', side: 'new', startLine: 13, endLine: 13,
        body: 'A limit of 0 is ignored here. Compare with undefined.',
      });
      await page.goto(`/session?id=${encodeURIComponent(computers.session('filter'))}&diff=open`);
      await page.getByRole('dialog').getByText('trails.ts', { exact: true }).first().click();
      await page.locator('.diff-codeview diffs-container').getByText('Compare with undefined').waitFor();
    },
  },
  schedules: {
    width: 1080,
    height: 720,
    timezoneId: 'Europe/Berlin',
    async show(page) {
      await page.goto('/schedules');
      await page.locator('[data-testid="schedule-card"]').nth(2).waitFor();
    },
  },
  'settings-appearance': {
    width: 1080,
    height: 760,
    async show(page) {
      await page.goto('/settings');
      await page.getByText('Interface font', { exact: true }).first().waitFor();
    },
  },
  cat: {
    ...DESKTOP,
    async show(page, computers) {
      await openSession(page, computers, 'filter');
      await page.waitForFunction(() => window.__piCatGatekeeper);
      await page.evaluate(() => {
        localStorage.setItem('pi-web:v1:cat:enabled', 'true');
        window.__piCatGatekeeper.skipToBreak();
      });
      await page.waitForFunction(() => document.querySelector('.cat-video')?.currentTime > 1);
    },
  },
  // Last, because it leaves its session running.
  queue: {
    width: 1100,
    height: 760,
    async show(page, computers) {
      await openSession(page, computers, 'artifacts');
      const box = page.locator('#pi-chat-message');
      const send = async (text) => {
        await box.fill(text);
        await box.press('Enter');
      };
      await send('Add the length filter to this page too');
      await page.locator('#pi-chat-composer .running, #pi-chat-status.running').first().waitFor();
      await send('Then run the tests again');
      await send('And write a commit message');
      await page.locator('[id^="pi-queue-item-"]').nth(1).waitFor();
      return around(page, ['#pi-chat-composer']);
    },
  },
};

/** These need a second machine, which changes the sidebar of every other picture. */
export const MACHINE_PICTURES = {
  machines: {
    ...DESKTOP,
    async show(page, computers) {
      await openSession(page, computers, 'filter');
      await page.locator('[data-machine-group]').nth(1).getByText('weather-station').click();
      await page.locator('[data-machine-switcher]').filter({ visible: true }).click();
      await page.locator('[data-machine-option]').nth(1).waitFor();
    },
  },
  'phone-machines': {
    ...PHONE,
    async show(page, computers) {
      await openSession(page, computers, 'filter');
      await page.locator('#tree-toggle').click();
      await page.locator('[data-machine-group]').nth(1).getByText('weather-station').click();
    },
  },
};

export { openSession };
