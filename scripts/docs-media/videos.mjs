// The videos: what a person does in each. Waits are part of the story, so that a
// viewer can follow it.
import { setTimeout as sleep } from 'node:timers/promises';
import { HAND_OUT } from './demo/runs.mjs';
import { openSession } from './pictures.mjs';

async function moveTo(page, locator, steps = 24) {
  await locator.waitFor();
  const box = await locator.boundingBox();
  await page.mouse.move(box.x + Math.min(box.width / 2, 120), box.y + box.height / 2, { steps });
  await sleep(steps * 6);
}
async function click(page, locator) {
  await moveTo(page, locator);
  // In a running session the element may have moved meanwhile.
  await moveTo(page, locator, 3);
  await page.mouse.down();
  await sleep(70);
  await page.mouse.up();
}
async function write(page, value, delay = 38) {
  await click(page, page.locator('#pi-chat-message'));
  await page.keyboard.type(value, { delay });
  await sleep(350);
}
const send = (page) => click(page, page.locator('#pi-chat-send'));
const finished = (page) => page.locator('#pi-chat-status', { hasText: 'idle' }).waitFor({ timeout: 60_000 });

export const VIDEOS = {
  run: {
    width: 1280,
    height: 800,
    open: (page, computers) => openSession(page, computers, 'filter'),
    async play(page) {
      await sleep(500);
      await write(page, 'Yes, put short trails first.');
      await send(page);
      await click(page, page.locator('#messages .activity[data-live] button.activity-line'));
      await page.locator('#messages').getByText('Short trails now come first').waitFor({ timeout: 30_000 });
      await finished(page);
      await sleep(400);
      await click(page, page.locator('.steps-panel .step', { hasText: 'Edited' }).locator('button.step-toggle'));
      await sleep(2200);
    },
  },
  phone: {
    width: 390,
    height: 844,
    isPhone: true,
    open: (page, computers) => openSession(page, computers, 'assistant'),
    async play(page) {
      await sleep(500);
      await click(page, page.locator('#tree-toggle'));
      await sleep(500);
      await click(page, page.locator('#sidebar').getByText('trail-map', { exact: true }));
      await sleep(400);
      await click(page, page.locator('#sidebar').getByText('Trail length filter'));
      await page.locator('#messages').getByText('The trail list has a length filter now').waitFor();
      await sleep(900);
      await write(page, 'Yes, put short trails first.');
      await send(page);
      await page.locator('#messages').getByText('Short trails now come first').waitFor({ timeout: 30_000 });
      await finished(page);
      await sleep(300);
      await click(page, page.locator('#messages button.activity-line').last());
      await sleep(2200);
    },
  },
  review: {
    width: 1280,
    height: 800,
    open: (page, computers) => openSession(page, computers, 'filter'),
    async play(page) {
      await sleep(400);
      await click(page, page.locator('#command-menu-btn'));
      await sleep(300);
      await click(page, page.locator('#command-menu-popover [data-action="diff"]'));
      await sleep(600);
      await click(page, page.getByRole('dialog').getByText('trails.ts', { exact: true }).first());
      const file = page.locator('.diff-codeview diffs-container').first();
      const line = file.getByText('trail.lengthKm >').last();
      await line.waitFor();
      await sleep(900);
      await moveTo(page, line);
      await click(page, file.locator('button[data-utility-button]').first());
      await sleep(300);
      await click(page, file.locator('textarea').first());
      await page.keyboard.type('A limit of 0 is ignored here. Compare with undefined.', { delay: 32 });
      await sleep(250);
      await click(page, file.getByRole('button', { name: 'Save' }));
      await sleep(700);
      await click(page, page.locator('.diff-submit'));
      await sleep(900);
      await send(page);
      await page.locator('#messages').getByText('You are right').waitFor({ timeout: 30_000 });
      await finished(page);
      await sleep(2000);
    },
  },
  sessions: {
    width: 1280,
    height: 800,
    async open(page, computers) {
      const id = await computers.newSession('/home/alex/code/trail-map', 'Release 2.4');
      await page.goto(`/session?id=${encodeURIComponent(id)}`);
      await page.locator('#pi-chat-composer[data-chat-available="true"]').waitFor();
      await page.locator('#pi-chat-model-label', { hasText: /\w/ }).waitFor();
    },
    async play(page) {
      const chat = page.locator('#messages');
      await sleep(300);
      await write(page, HAND_OUT.prompt, 14);
      await send(page);
      await page.locator('#sidebar').getByText('trail-map-help').waitFor({ timeout: 30_000 });
      await sleep(400);
      await click(page, page.locator('#sidebar').getByText('trail-map-tiles'));
      await click(page, page.locator('#sidebar').getByText('trail-map-help'));
      await chat.getByText('Both jobs are done').waitFor({ timeout: 60_000 });
      await finished(page);
      await sleep(3000);
    },
  },
  machines: {
    width: 1280,
    height: 800,
    withHomelab: true,
    open: (page, computers) => openSession(page, computers, 'filter'),
    async play(page) {
      const homelab = page.locator('[data-machine-group]').nth(1);
      await sleep(600);
      await click(page, homelab.getByText('weather-station'));
      await sleep(400);
      await click(page, homelab.getByText('Rain sensor readings'));
      await page.locator('[data-composer-machine]', { hasText: 'homelab' }).waitFor();
      await page.locator('#pi-chat-composer[data-chat-available="true"]').waitFor();
      await sleep(700);
      await write(page, 'How much rain fell since yesterday?');
      await send(page);
      await page.locator('#messages').getByText('11.6 mm').waitFor({ timeout: 30_000 });
      await finished(page);
      await sleep(2000);
    },
  },
};
