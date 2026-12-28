// Fills the home folder with invented projects and sessions, then starts pi-web.
// MACHINE says which computer this is; see PROJECTS and SESSIONS.
import { execFileSync, spawn } from 'node:child_process';
import { mkdirSync, readFileSync, utimesSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:https';
import { request } from 'node:http';
import { homedir } from 'node:os';
import { dirname, join } from 'node:path';
import { applyChange } from './apply.mjs';
import { PROJECTS } from './projects.mjs';
import { MODELS, SESSIONS } from './runs.mjs';
import { assistant, entry, header, message, text, toolResult } from './session.mjs';

const machine = process.env.MACHINE;
const port = machine === 'homelab' ? '31416' : '31415';
const code = join(homedir(), 'code');
const sessionsDir = join(homedir(), '.pi/agent/sessions');
const cwdOf = (project) => (project === 'assistant' ? join(homedir(), project) : join(code, project));

function makeProject(name, { branch, files }) {
  const cwd = cwdOf(name);
  for (const [path, content] of Object.entries(files)) {
    mkdirSync(dirname(join(cwd, path)), { recursive: true });
    writeFileSync(join(cwd, path), content);
  }
  if (!branch) return;
  const git = (...args) => execFileSync('git', args, { cwd, stdio: 'pipe' });
  git('init', '-q', '-b', 'main');
  git('config', 'user.name', 'Alex');
  git('config', 'user.email', 'alex@example.com');
  git('remote', 'add', 'origin', `https://github.com/example/${name}.git`);
  git('add', '.');
  git('commit', '-qm', 'Start');
  git('update-ref', 'refs/remotes/origin/main', 'HEAD');
  git('symbolic-ref', 'refs/remotes/origin/HEAD', 'refs/remotes/origin/main');
  if (branch !== 'main') git('checkout', '-qb', branch);
}

function writeSession({ project, name, hoursAgo, model: modelName, runs, applies, key }, index) {
  const cwd = cwdOf(project);
  const model = MODELS[modelName];
  let at = Date.now() - hoursAgo * 3_600_000;
  const start = at;
  const entries = [header(cwd, at)];
  let parentId = null;
  const add = (made) => {
    entries.push(made);
    parentId = made.id;
  };
  add(entry('model_change', null, at, { provider: model.provider, modelId: model.modelId }));
  add(entry('thinking_level_change', parentId, at, { thinkingLevel: 'medium' }));
  add(entry('session_info', parentId, at, { name }));
  for (const { prompt, steps } of runs) {
    add(message(parentId, at, { role: 'user', content: [text(prompt)] }));
    for (const step of steps) {
      at += 3_100;
      const toolCall = step.call?.() ?? step.then;
      add(assistant(parentId, at, [step.thought, step.text, toolCall].filter(Boolean), model));
      if (!toolCall) continue;
      at += step.durationMs ?? 5;
      const result = toolResult(parentId, at, toolCall, step);
      if (step.details) result.message.details = step.details;
      add(result);
      if (applies && step.change) applyChange(cwd, step.change);
    }
  }
  const dir = join(sessionsDir, `--${cwd.slice(1).replaceAll('/', '-')}--`);
  mkdirSync(dir, { recursive: true });
  const id = `${new Date(start).toISOString().replace(/[:.]/g, '-')}_${key || `session-${index}`}.jsonl`;
  writeFileSync(join(dir, id), entries.map((each) => JSON.stringify(each)).join('\n') + '\n');
  utimesSync(join(dir, id), new Date(at), new Date(at));
}

for (const [name, project] of Object.entries(PROJECTS[machine])) makeProject(name, project);
SESSIONS[machine].forEach(writeSession);

// Another pi-web accepts only https addresses on a tailnet, so homelab gets one.
if (machine === 'homelab') {
  createServer({ key: readFileSync('/tls/key.pem'), cert: readFileSync('/tls/cert.pem') }, (req, res) => {
    const { method, url, headers } = req;
    const onward = request({ host: '127.0.0.1', port, method, path: url, headers }, (answer) => {
      res.writeHead(answer.statusCode, answer.headers);
      answer.pipe(res);
    });
    onward.on('error', () => res.destroy());
    res.on('close', () => onward.destroy());
    req.pipe(onward);
  }).listen(31415, '0.0.0.0');
}

const server = spawn('pi-web', ['-host', '0.0.0.0', '-p', port], { cwd: '/tmp', stdio: 'inherit' });
server.on('exit', (exitCode) => process.exit(exitCode ?? 1));
process.on('SIGTERM', () => server.kill('SIGTERM'));
