// Stands in for registry.npmjs.org, github.com and api.github.com on this throwaway computer.
import https from "node:https"; import fs from "node:fs"; import { createHash } from "node:crypto";
const T = "/tmp/kbw-trial", W = T + "/www", NAME = "@ygncode/pi-web", order = ["64", "901", "902", "903"].map((n) => "0.0.1-beta." + n);
const say = (l) => fs.appendFileSync(T + "/registry.log", l + "\n"), tarball = (v) => `${W}/v${v}/${fs.readdirSync(`${W}/v${v}`).find((f) => f.endsWith(".tgz"))}`;
function packument() { const latest = fs.readFileSync(T + "/latest", "utf8").trim(), versions = {}, time = {};
  for (const v of order.slice(0, order.indexOf(latest) + 1)) { const data = fs.readFileSync(tarball(v)), sum = (a, e) => createHash(a).update(data).digest(e);
    versions[v] = { ...JSON.parse(fs.readFileSync(`${W}/v${v}/package.json`)), hasInstallScript: true, dist: { tarball: `https://registry.npmjs.org/${NAME}/-/pi-web-${v}.tgz`, integrity: "sha512-" + sum("sha512", "base64"), shasum: sum("sha1", "hex") } }; time[v] = new Date(Date.now() - 13 * 3600_000).toISOString(); }
  return { name: NAME, "dist-tags": { latest, beta: latest }, versions, time }; }
https.createServer({ key: fs.readFileSync(T + "/leaf.key"), cert: fs.readFileSync(T + "/leaf.crt") }, (req, res) => {
  const host = req.headers.host, path = decodeURIComponent(req.url.split("?")[0]); let m;
  const file = (f) => fs.existsSync(f) ? (say(`200 ${host}${path}`), res.writeHead(200, { "content-length": fs.statSync(f).size }), fs.createReadStream(f).pipe(res)) : (say(`404 ${host}${path}`), res.writeHead(404), res.end("{}"));
  if (host === "github.com" && (m = /\/releases\/download\/v([^/]+)\/(pi-web-darwin-[a-z0-9]+)$/.exec(path))) return file(`${W}/v${m[1]}/${m[2]}`);
  if (host === "api.github.com" && (m = /\/releases\/tags\/v(.+)$/.exec(path))) return res.end(JSON.stringify({ tag_name: "v" + m[1], body: "- Trial", html_url: "https://github.com/x" }));
  if (host === "registry.npmjs.org") { if (path === "/" + NAME) { say("200 " + path); res.setHeader("content-type", "application/json"); return res.end(JSON.stringify(packument())); }
    if ((m = /\/-\/pi-web-(.+)\.tgz$/.exec(path))) return file(tarball(m[1])); if ((m = /\/-\/([^/]+\.tgz)$/.exec(path))) return file(`${W}/deps/${m[1]}`); return file(`${W}/deps/${path.slice(1).replace("/", "__")}.json`); }
  say(`404 ${host}${path}`); res.writeHead(404); res.end("{}");
}).listen(443, "127.0.0.1");
