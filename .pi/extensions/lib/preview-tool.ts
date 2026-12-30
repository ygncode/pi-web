import type { ExtensionAPI, ExtensionContext } from "@earendil-works/pi-coding-agent";
import { Type } from "typebox";

// Lets pi show an app that runs on this computer in pi-web's Preview. The tool is
// only offered while the user has Preview turned on, and only to pi-web's own
// `pi --mode rpc` worker, whose chat has the button.

export const PREVIEW_TOOL = "pi_web_show_preview";

export interface PiWebAddress {
  baseUrl: string;
  token: string | null;
}

interface PreviewsReply {
  on?: boolean;
  previews?: { appPort: number; running: boolean }[];
  error?: string;
}

async function callPreviews(
  { baseUrl, token }: PiWebAddress,
  body?: Record<string, unknown>,
  fetchImpl: typeof fetch = fetch,
): Promise<PreviewsReply> {
  const response = await fetchImpl(`${baseUrl}/api/previews`, {
    method: body ? "POST" : "GET",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
      ...(token ? { "X-Pi-Token": token } : {}),
    },
    body: body && JSON.stringify(body),
    signal: AbortSignal.timeout(body ? 30_000 : 3_000),
  });
  const reply = (await response.json()) as PreviewsReply;
  if (!response.ok) throw new Error(reply.error || `HTTP ${response.status}`);
  return reply;
}

export function registerPreviewTool(
  pi: ExtensionAPI,
  findPiWeb: () => Promise<PiWebAddress | null>,
  fetchImpl: typeof fetch = fetch,
): void {
  pi.registerTool({
    name: PREVIEW_TOOL,
    label: "Show Preview",
    defaultActive: false,
    description:
      "Show the user a web app that is running on this computer. It opens in pi-web's " +
      "Preview beside the chat, with a button under your answer, and also works on the " +
      "user's phone, where a localhost address would not. Start the app first. It must " +
      "listen on localhost.",
    promptSnippet: "Show the user a running local web app in pi-web's Preview",
    promptGuidelines: [
      `Use ${PREVIEW_TOOL} when the user asks to see a web app, or once after you started or visibly changed one, instead of giving a localhost address.`,
      `Never use ${PREVIEW_TOOL} for databases, admin pages or other things the user did not ask to see.`,
    ],
    parameters: Type.Object({
      port: Type.Integer({ minimum: 1, maximum: 65535, description: "Port the app listens on." }),
      title: Type.Optional(Type.String({ description: "Short name of the app, e.g. 'Trail app'." })),
      path: Type.Optional(Type.String({ description: "Page to show, e.g. '/trails'. Default '/'." })),
    }),
    async execute(_id, params, _signal, _onUpdate, ctx) {
      const piWeb = await findPiWeb();
      if (!piWeb) throw new Error("pi-web is not running");
      const path = params.path?.startsWith("/") ? params.path : "/";
      const reply = await callPreviews(
        piWeb,
        {
          action: "open",
          appPort: params.port,
          title: params.title ?? "",
          sessionId: ctx.sessionManager.getSessionFile()?.split(/[\\/]/).pop() ?? "",
          path,
          show: true,
        },
        fetchImpl,
      );
      const running = reply.previews?.some((p) => p.appPort === params.port && p.running);
      return {
        content: [
          {
            type: "text",
            text: running
              ? `The user can see the app on port ${params.port} in Preview. A button for it is under your answer.`
              : `Preview is open, but nothing answers on port ${params.port}. Start the app; it then shows by itself.`,
          },
        ],
        details: { appPort: params.port, title: params.title ?? "", path },
      };
    },
  });

  // The user can turn Preview on or off at any time.
  pi.on("before_agent_start", async (_event, _ctx: ExtensionContext) => {
    let on = false;
    try {
      const piWeb = await findPiWeb();
      on = Boolean(piWeb && (await callPreviews(piWeb, undefined, fetchImpl)).on);
    } catch {
      // Not reachable, or a pi-web without previews.
    }
    const active = pi.getActiveTools();
    if (on === active.includes(PREVIEW_TOOL)) return;
    pi.setActiveTools(
      on ? [...active, PREVIEW_TOOL] : active.filter((name) => name !== PREVIEW_TOOL),
    );
  });
}
