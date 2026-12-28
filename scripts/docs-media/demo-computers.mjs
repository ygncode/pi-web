// Two throwaway containers: "studio", which the browser opens, and "homelab",
// which studio can add as a second machine. Nothing of this computer is in them
// except the pi-web binary, and nothing outside this computer can reach them.
import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { setTimeout as sleep } from 'node:timers/promises';

const IMAGE = 'pi-web-docs-media';
const NETWORK = 'pi-web-docs-media';
const HOMELAB_HOST = 'homelab.example.ts.net';
const HOMELAB_TOKEN = 'docs-homelab-token';
export const TOKEN = 'docs-studio-token';

const PI_WEB_CTL = join(import.meta.dirname, '../../.pi/skills/pi-web/scripts/pi_web.py');

const docker = (...args) => execFileSync('docker', args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();
const remove = (name) => docker('rm', '-f', name);

export function prepareComputers() {
  docker('build', '-q', '-t', IMAGE, import.meta.dirname);
  try {
    docker('network', 'create', NETWORK);
  } catch (error) {
    if (!String(error.stderr).includes('already exists')) throw error;
  }
  const tls = mkdtempSync(join(tmpdir(), 'pi-web-docs-tls-'));
  execFileSync(
    'openssl',
    ['req', '-x509', '-newkey', 'rsa:2048', '-nodes', '-days', '2', '-subj', `/CN=${HOMELAB_HOST}`,
      '-addext', `subjectAltName=DNS:${HOMELAB_HOST}`, '-keyout', join(tls, 'key.pem'), '-out', join(tls, 'cert.pem')],
    { stdio: 'ignore' },
  );
  execFileSync('chmod', ['-R', 'a+rX', tls]);
  return {
    tls,
    dispose: () => {
      rmSync(tls, { recursive: true, force: true });
      docker('network', 'rm', NETWORK);
    },
  };
}

function start(machine, binary, tls, token, more) {
  const name = `pi-web-docs-${machine}`;
  remove(name);
  docker(
    'run', '-d', '--name', name, '--hostname', machine, '--network', NETWORK,
    '-v', `${binary}:/usr/local/bin/pi-web:ro`, '-v', `${tls}:/tls:ro`,
    '-v', `${PI_WEB_CTL}:/usr/local/bin/pi-web-ctl:ro`,
    '-e', `MACHINE=${machine}`, '-e', `PI_WEB_TOKEN=${token}`, ...more, IMAGE,
  );
  return name;
}

export async function startComputers(binary, tls) {
  const homelab = start('homelab', binary, tls, HOMELAB_TOKEN, ['--network-alias', HOMELAB_HOST]);
  const studio = start('studio', binary, tls, TOKEN, ['-p', '127.0.0.1::31415', '-e', 'SSL_CERT_FILE=/tls/cert.pem']);
  const baseURL = `http://${docker('port', studio, '31415/tcp').split('\n')[0]}`;

  async function api(path, body) {
    const response = await fetch(baseURL + path, {
      method: body ? 'POST' : 'GET',
      headers: { Authorization: `Bearer ${TOKEN}`, 'Content-Type': 'application/json' },
      body: body && JSON.stringify(body),
    });
    const answer = await response.text();
    if (!response.ok) throw new Error(`${path}: ${response.status} ${answer}`);
    return JSON.parse(answer);
  }

  for (let attempt = 0; ; attempt++) {
    try {
      await api('/api/version');
      break;
    } catch (error) {
      if (attempt === 60) throw new Error(`studio did not start: ${error}\n${docker('logs', studio)}`);
      await sleep(250);
    }
  }
  const { sessions } = await api('/api/sessions?limit=50');
  return {
    baseURL,
    api,
    session: (key) => sessions.find(({ ID }) => ID.endsWith(`_${key}.jsonl`)).ID,
    async newSession(path, name) {
      const { id } = await api('/api/new-session', { path });
      await api(`/api/rename-session?id=${encodeURIComponent(id)}`, { name });
      return id;
    },
    addHomelab: () => api('/api/machines', { name: 'homelab', url: `https://${HOMELAB_HOST}:31415`, token: HOMELAB_TOKEN }),
    stop: () => [studio, homelab].forEach(remove),
  };
}
