import type { Page } from "@playwright/test";

/** Answers the open rename dialog. Its field is selected, so typing replaces the name. */
export async function answerRename(page: Page, name: string): Promise<void> {
  const dialog = page.getByRole("dialog", { name: "Rename session" });
  await dialog.getByRole("textbox").fill(name);
  await dialog.getByRole("button", { name: "Rename", exact: true }).click();
}
