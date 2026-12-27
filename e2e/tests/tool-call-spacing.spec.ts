import { turnActivityViewOff } from "../lib/activity";
import { test, expect } from "../lib/test";
import { uniqueSessionName, writeSession } from "../lib/sessions";

// Every tool call renders a hidden "Tool: … ..." placeholder right before its
// .tool-execution block, so CSS gap rules written as `.assistant-text +
// .tool-execution` never matched: assistant text sat flush against the next
// tool block. Both the text→tool and tool→tool gaps must be present.
test("assistant text and consecutive tool calls keep their spacing", async ({
  page,
  sessionsDir,
}, testInfo) => {
  test.skip(testInfo.project.name !== "Desktop Chrome", "layout is viewport-agnostic; run once");

  const now = new Date().toISOString();
  const call = (id: string, command: string) => ({
    type: "toolCall",
    id,
    name: "bash",
    arguments: { command },
  });
  const result = (id: string, parentId: string, toolCallId: string) => ({
    type: "message",
    id,
    parentId,
    timestamp: now,
    message: {
      role: "toolResult",
      toolCallId,
      toolName: "bash",
      content: [{ type: "text", text: "ok" }],
      timestamp: Date.now(),
    },
  });
  const entries = [
    { type: "session", version: 3, id: "019e0000-0000-7000-8000-0000000bb001", timestamp: now, cwd: "/home/user/demo-project" },
    { type: "message", id: "u1", parentId: null, timestamp: now, message: { role: "user", content: [{ type: "text", text: "go" }], timestamp: Date.now() } },
    {
      type: "message",
      id: "a1",
      parentId: "u1",
      timestamp: now,
      message: {
        role: "assistant",
        content: [
          { type: "text", text: "Merged. Next, checking the server." },
          call("t1", "dig +short example.com"),
          call("t2", "ls ~/.ssh"),
        ],
        timestamp: Date.now(),
      },
    },
    result("r1", "a1", "t1"),
    result("r2", "r1", "t2"),
  ];
  const id = writeSession(sessionsDir, uniqueSessionName(testInfo, "spacing"), entries);
  await turnActivityViewOff(page);
  await page.goto(`/session?id=${encodeURIComponent(id)}`);

  const tools = page.locator("#messages .tool-execution");
  await expect(tools).toHaveCount(2);
  const gaps = await page.evaluate(() => {
    const text = document.querySelector("#messages .assistant-text")!;
    const [first, second] = Array.from(document.querySelectorAll("#messages .tool-execution"));
    return {
      textToTool: first.getBoundingClientRect().top - text.getBoundingClientRect().bottom,
      toolToTool: second.getBoundingClientRect().top - first.getBoundingClientRect().bottom,
    };
  });
  expect(gaps.textToTool).toBeGreaterThan(4);
  expect(gaps.toolToTool).toBeGreaterThan(4);
});
