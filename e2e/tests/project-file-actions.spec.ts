import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { collapseScratchpad, expect, test } from "../lib/test";
import { buildSession, uniqueSessionName, writeSession } from "../lib/sessions";

test("creates, renames and deletes files and folders without replacing any", async ({
  page,
  sessionsDir,
}, info) => {
  const cwd = mkdtempSync(join(tmpdir(), "pi-web-file-actions-"));
  try {
    writeFileSync(join(cwd, "keep.txt"), "keep me\n");
    mkdirSync(join(cwd, "full"));
    writeFileSync(join(cwd, "full", "inside.txt"), "inside\n");
    const name = uniqueSessionName(info, "project-file-actions");
    writeSession(sessionsDir, name, buildSession({ cwd }).entries);
    await collapseScratchpad(page);
    await page.goto(`/session?id=${encodeURIComponent(name)}`);
    await page.locator("#toggle-right-sidebar-btn").click();
    await page.getByRole("tab", { name: "Files", exact: true }).click();
    const pane = page.getByRole("tabpanel", { name: "Files", exact: true });
    const sheet = page.getByRole("dialog", { name: "Manage" });
    const button = (label: string) => sheet.getByRole("button", { name: label, exact: true });
    const manage = async (action: string) => {
      await pane.getByRole("button", { name: "Manage", exact: true }).click();
      await button(action).click();
    };
    const back = pane.getByRole("button", { name: "Back", exact: true });

    await manage("New folder");
    await sheet.getByLabel("New folder").fill("notes");
    await button("New folder").click();
    await expect(pane.getByText("Created notes", { exact: true })).toBeVisible();
    await expect(pane.getByRole("heading", { name: "notes", exact: true })).toBeVisible();

    await manage("New file");
    await sheet.getByLabel("New file").fill("draft.txt");
    await button("New file").click();
    await expect(pane.getByRole("heading", { name: "notes/draft.txt" })).toBeVisible();
    expect(readFileSync(join(cwd, "notes", "draft.txt"), "utf8")).toBe("");

    await manage("Rename");
    await expect(sheet.getByLabel("Rename")).toHaveValue("draft.txt");
    await sheet.getByLabel("Rename").fill("plan.txt");
    await button("Rename").click();
    await expect(pane.getByRole("heading", { name: "notes/plan.txt" })).toBeVisible();
    expect(existsSync(join(cwd, "notes", "draft.txt"))).toBe(false);

    await manage("Delete");
    await expect(sheet.getByText("notes/plan.txt", { exact: true })).toBeVisible();
    await expect(button("Delete file")).toBeInViewport({ ratio: 1 });
    // Polled, because the desktop window grows to its size while it opens.
    await expect.poll(async () => (await button("Delete file").boundingBox())?.height).toBeGreaterThanOrEqual(44);
    await button("Cancel").click();
    expect(existsSync(join(cwd, "notes", "plan.txt"))).toBe(true);
    await button("Delete").click();
    await button("Delete file").click();
    await expect(pane.getByText("Deleted notes/plan.txt", { exact: true })).toBeVisible();
    expect(existsSync(join(cwd, "notes", "plan.txt"))).toBe(false);

    await back.click();
    await pane.getByRole("button", { name: "keep.txt", exact: true }).click();
    await manage("Rename");
    await sheet.getByLabel("Rename").fill("full");
    await button("Rename").click();
    await expect(sheet.getByRole("alert")).toContainText("already has that name");
    await sheet.getByRole("button", { name: "Close", exact: true }).click();
    await expect(sheet).toBeHidden();
    await back.click();

    await pane.getByRole("button", { name: "full", exact: true }).click();
    await manage("Delete");
    await button("Delete folder").click();
    await expect(sheet.getByRole("alert")).toContainText("not empty");
    expect(readFileSync(join(cwd, "full", "inside.txt"), "utf8")).toBe("inside\n");
    expect(readFileSync(join(cwd, "keep.txt"), "utf8")).toBe("keep me\n");
  } finally {
    rmSync(cwd, { recursive: true, force: true });
  }
});
