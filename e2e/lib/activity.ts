import { expect, type Locator, type Page } from "@playwright/test";
import { isMobileLayout } from "./test";
import { buildSession } from "./sessions";

let seq = 0;
const unique = (prefix: string) => `${prefix}-${Date.now().toString(36)}-${seq++}`;

export interface Call {
  type: "toolCall";
  id: string;
  name: string;
  arguments: Record<string, unknown>;
}

export const thought = (thinking: string) => ({ type: "thinking", thinking });
export const text = (value: string) => ({ type: "text", text: value });
export const call = (name: string, args: Record<string, unknown> = {}): Call => ({
  type: "toolCall",
  id: unique("call"),
  name,
  arguments: args,
});
export const bash = (command: string) => call("bash", { command });

/** A session with invented messages, built one entry after another. */
export function activitySession(cwd?: string) {
  const { entries, lastId } = buildSession({ cwd });
  const all: unknown[] = entries;
  let parentId = lastId;
  const add = (message: Record<string, unknown>) => {
    const id = unique("act");
    all.push({
      type: "message",
      id,
      parentId,
      timestamp: new Date().toISOString(),
      message: { timestamp: Date.now(), ...message },
    });
    parentId = id;
    return id;
  };
  return {
    entries: all,
    lastId: () => parentId,
    user: (value: string) => add({ role: "user", content: [text(value)] }),
    assistant: (content: unknown[], message: Record<string, unknown> = {}) =>
      add({ role: "assistant", content, ...message }),
    result: (
      { id, name }: Call,
      output: string | unknown[] = "ok",
      message: Record<string, unknown> = {},
    ) =>
      add({
        role: "toolResult",
        toolCallId: id,
        toolName: name,
        content: typeof output === "string" ? [text(output)] : output,
        isError: false,
        ...message,
      }),
  };
}

export const lines = (page: Page) => page.locator("#messages button.activity-line");
export const summaries = (page: Page) => page.locator("#messages .activity-summary");
export const panel = (page: Page) => page.locator(".steps-panel[data-run-id]");
export const steps = (page: Page) => panel(page).locator(".step");
export const toggle = (step: Locator) => step.locator("button.step-toggle");

/** Opens the Steps panel with a click on a line, and checks it shows that run where the layout wants it. */
export async function openSteps(page: Page, line = lines(page).first()): Promise<void> {
  await line.click();
  await expectOpen(page, line);
}

export async function expectOpen(page: Page, line: Locator): Promise<void> {
  await expect(line).toHaveAttribute("aria-expanded", "true");
  const runId = await line.getAttribute("data-run-id");
  await expect(panel(page)).toBeVisible();
  await expect(panel(page)).toHaveAttribute("data-run-id", runId!);
  const container = (await isMobileLayout(page)) ? ".steps-sheet-panel" : "#right-pane-steps";
  await expect(page.locator(container).locator(".steps-panel")).toBeVisible();
}

export async function expectClosed(page: Page): Promise<void> {
  await expect(page.locator('.activity-line[aria-expanded="true"]')).toHaveCount(0);
  await expect(page.locator(".steps-panel:visible")).toHaveCount(0);
}

/** For specs about the view with every thought and tool call in the chat. Call before `goto`. */
export async function turnActivityViewOff(page: Page): Promise<void> {
  await page.addInitScript(() => {
    // Settings are hydrated from the server, but a choice made in the session wins.
    const id = new URLSearchParams(location.search).get("id");
    if (!id) return;
    const key = "pi.sessionDetail.toggleState";
    const saved = JSON.parse(localStorage.getItem(key) || "{}");
    localStorage.setItem(key, JSON.stringify({ ...saved, [id]: { ...saved[id], activityView: false } }));
  });
}
