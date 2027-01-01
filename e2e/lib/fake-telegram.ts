import { createServer, type Server } from "node:http";
import type { AddressInfo } from "node:net";

/** Made up, and known only to the fake. */
export const FAKE_TOKEN = "123456789:AAtest_token-for_the_fake_server_only0";

export interface FakeTelegram {
  /** For PI_WEB_TELEGRAM_API. */
  url: string;
  sent: string[];
  write: (from: number, text: string) => void;
  close: () => void;
}

/** Stands in for api.telegram.org, for the few methods pi-web uses. */
export async function startFakeTelegram(): Promise<FakeTelegram> {
  const sent: string[] = [];
  let updates: { update_id: number; message: object }[] = [];
  let nextId = 1;
  let wake = () => {};
  const server: Server = createServer(async (request, response) => {
    let body = "";
    for await (const chunk of request) body += chunk;
    const params = body ? JSON.parse(body) : {};
    const [, , method] = request.url!.split("/");
    const answer = (result: unknown) => response.end(JSON.stringify({ ok: true, result }));
    if (!request.url!.startsWith(`/bot${FAKE_TOKEN}/`)) {
      response.statusCode = 401;
      response.end(JSON.stringify({ ok: false, description: "Unauthorized" }));
    } else if (method === "getMe") {
      answer({ id: 123456789, is_bot: true, first_name: "My pi", username: "my_pi_bot" });
    } else if (method === "getWebhookInfo") {
      answer({ url: "" });
    } else if (method === "sendMessage") {
      sent.push(`${params.chat_id}: ${params.text}`);
      answer({});
    } else if (method === "getUpdates") {
      updates = updates.filter((update) => update.update_id >= params.offset);
      if (!updates.length && params.timeout) {
        await new Promise<void>((resolve) => {
          const timer = setTimeout(resolve, params.timeout * 1000);
          wake = () => {
            clearTimeout(timer);
            resolve();
          };
          request.socket.once("close", wake);
        });
      }
      answer(updates);
    } else {
      answer(true);
    }
  });
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  return {
    url: `http://127.0.0.1:${(server.address() as AddressInfo).port}`,
    sent,
    write: (from, text) => {
      updates.push({
        update_id: nextId++,
        message: {
          message_id: nextId,
          date: Math.floor(Date.now() / 1000),
          from: { id: from, is_bot: false, first_name: "Ann", username: "ann" },
          chat: { id: from, type: "private" },
          text,
        },
      });
      wake();
    },
    close: () => {
      server.closeAllConnections();
      server.close();
    },
  };
}
