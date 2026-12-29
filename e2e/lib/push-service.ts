import { spawnSync } from "node:child_process";
import { createDecipheriv, createECDH, hkdfSync, randomBytes } from "node:crypto";
import { mkdirSync, readFileSync, rmSync } from "node:fs";
import { createServer, type Server } from "node:https";
import type { AddressInfo } from "node:net";
import { join } from "node:path";
import { TMP_DIR } from "./paths";

/**
 * Stands in for the push service of a browser, with one subscribed device. Start
 * the pi-web that sends to it with `env`, which makes it trust the certificate.
 * Go reads that variable on Linux only.
 */
export class PushService {
  readonly received: Record<string, string>[] = [];
  readonly env: Record<string, string>;
  private readonly key = createECDH("prime256v1");
  private readonly auth = randomBytes(16);

  private constructor(
    private readonly server: Server,
    private readonly dir: string,
  ) {
    this.key.generateKeys();
    this.env = { SSL_CERT_FILE: join(dir, "cert.pem") };
  }

  static async start(name: string): Promise<PushService> {
    const dir = join(TMP_DIR, name);
    mkdirSync(dir, { recursive: true });
    const [key, cert] = [join(dir, "key.pem"), join(dir, "cert.pem")];
    const made = spawnSync("openssl", [
      ..."req -x509 -newkey rsa:2048 -nodes -days 2 -subj /CN=push -addext".split(" "),
      "subjectAltName=IP:127.0.0.1", "-keyout", key, "-out", cert,
    ], { encoding: "utf8" });
    if (made.status !== 0) throw new Error(`openssl: ${made.stderr || made.error}`);
    const server = createServer({ key: readFileSync(key), cert: readFileSync(cert) });
    await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
    const service = new PushService(server, dir);
    server.on("request", (req, res) => {
      const chunks: Buffer[] = [];
      req.on("data", (chunk) => chunks.push(chunk));
      req.on("end", () => {
        service.received.push(service.decrypt(Buffer.concat(chunks)));
        res.writeHead(201).end();
      });
    });
    return service;
  }

  /** What a browser sends to /api/push/subscribe. */
  get subscription() {
    return {
      endpoint: `https://127.0.0.1:${(this.server.address() as AddressInfo).port}/device`,
      keys: {
        p256dh: this.key.getPublicKey("base64url"),
        auth: this.auth.toString("base64url"),
      },
    };
  }

  close(): void {
    this.server.closeAllConnections();
    this.server.close();
    rmSync(this.dir, { recursive: true, force: true });
  }

  /** RFC 8291, as the browser does it. */
  private decrypt(body: Buffer): Record<string, string> {
    const [salt, sender, sealed] = [body.subarray(0, 16), body.subarray(21, 86), body.subarray(86)];
    const info = Buffer.concat([Buffer.from("WebPush: info\0"), this.key.getPublicKey(), sender]);
    const input = Buffer.from(hkdfSync("sha256", this.key.computeSecret(sender), this.auth, info, 32));
    const derive = (what: string, size: number) =>
      Buffer.from(hkdfSync("sha256", input, salt, `Content-Encoding: ${what}\0`, size));
    const decipher = createDecipheriv("aes-128-gcm", derive("aes128gcm", 16), derive("nonce", 12));
    decipher.setAuthTag(sealed.subarray(-16));
    const plain = Buffer.concat([decipher.update(sealed.subarray(0, -16)), decipher.final()]);
    return JSON.parse(plain.subarray(0, plain.lastIndexOf(2)).toString());
  }
}
