#!/usr/bin/env node
// Golden-snapshot check and headless Ctrl+Shift+T harness runner.
// No npm dependencies: node: built-ins and ./normalize.mjs only.
// Usage: node scripts/golden/golden.mjs <capture|check|harness>
//        [--root <dir>] [--batch <n>=15] [--budget <virtual-ms>=600000]
//        [--timeout <s>=300] [--edge <path>]
import http from 'node:http';
import path from 'node:path';
import fs from 'node:fs/promises';
import { existsSync } from 'node:fs';
import os from 'node:os';
import { spawn, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { normalize } from './normalize.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.resolve(HERE, '..', '..');
const SNAP = path.join(HERE, 'snapshots');

function die(msg, code = 2) {
  console.error(msg);
  process.exit(code);
}

function parseArgs(argv) {
  const o = { cmd: argv[0], root: REPO, batch: 15, budget: 600000, timeout: 300, edge: '' };
  for (let i = 1; i < argv.length; i++) {
    const k = argv[i];
    const v = argv[i + 1];
    const num = () => {
      const n = Number(v);
      if (v === undefined || !Number.isFinite(n) || n <= 0) die(`Invalid value for ${k}: ${v} (expected a positive number)`, 2);
      return n;
    };
    if ((k === '--root' || k === '--edge') && (v === undefined || v.startsWith('--'))) die(`Missing value for ${k}`, 2);
    if (k === '--root') { o.root = path.resolve(v); i++; }
    else if (k === '--batch') { o.batch = Math.max(1, Math.floor(num())); i++; }
    else if (k === '--budget') { o.budget = num(); i++; }
    else if (k === '--timeout') { o.timeout = num(); i++; }
    else if (k === '--edge') { o.edge = v; i++; }
    else die(`Unknown argument: ${k}`, 2);
  }
  return o;
}

const MIME = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png',
};

function startServer(root) {
  const server = http.createServer(async (req, res) => {
    try {
      let p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
      let base = root;
      if (p.startsWith('/__golden/')) { base = HERE; p = p.slice('/__golden'.length); }
      const file = path.resolve(base, '.' + p);
      if (file !== base && !file.startsWith(base + path.sep)) { res.writeHead(404); res.end(); return; }
      const data = await fs.readFile(file);
      res.writeHead(200, { 'Content-Type': MIME[path.extname(file).toLowerCase()] || 'application/octet-stream', 'Cache-Control': 'no-store' });
      res.end(data);
    } catch {
      res.writeHead(404); res.end();
    }
  });
  return new Promise(resolve => server.listen(0, '127.0.0.1', () => resolve(server)));
}

function findEdge(opt) {
  const cands = [opt, process.env.EDGE_PATH,
    process.env['ProgramFiles(x86)'] && path.join(process.env['ProgramFiles(x86)'], 'Microsoft/Edge/Application/msedge.exe'),
    process.env.ProgramFiles && path.join(process.env.ProgramFiles, 'Microsoft/Edge/Application/msedge.exe'),
    '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge'].filter(Boolean);
  for (const c of cands) if (existsSync(c)) return c;
  const which = spawnSync(process.platform === 'win32' ? 'where' : 'which', ['microsoft-edge'], { encoding: 'utf8' });
  if (which.status === 0 && which.stdout.trim()) return which.stdout.trim().split(/\r?\n/)[0];
  die('Microsoft Edge not found. Pass --edge <path> or set EDGE_PATH.');
}

// Kills only the PID tree this tool spawned, never by process name.
function killTree(pid) {
  try {
    if (process.platform === 'win32') spawnSync('taskkill', ['/PID', String(pid), '/T', '/F'], { stdio: 'ignore' });
    else process.kill(-pid, 'SIGKILL');
  } catch { /* already gone */ }
}

async function rmProfile(dir) {
  const end = Date.now() + 5000;
  for (;;) {
    try { await fs.rm(dir, { recursive: true, force: true }); return; }
    catch { if (Date.now() > end) { console.error('warning: could not delete ' + dir); return; } await new Promise(r => setTimeout(r, 250)); }
  }
}

async function runEdge(edge, url, opts) {
  const profile = await fs.mkdtemp(path.join(os.tmpdir(), 'golden-edge-'));
  const args = ['--headless=new', '--disable-gpu', '--no-first-run', '--no-default-browser-check', '--disable-sync', '--disable-extensions',
    `--user-data-dir=${profile}`, '--window-size=1400,1000', `--virtual-time-budget=${opts.budget}`, '--dump-dom', url];
  const child = spawn(edge, args, { stdio: ['ignore', 'pipe', 'ignore'], detached: process.platform !== 'win32' });
  const chunks = [];
  child.stdout.on('data', d => chunks.push(d));
  let timedOut = false;
  const timer = setTimeout(() => { timedOut = true; killTree(child.pid); }, opts.timeout * 1000);
  await new Promise(resolve => { child.on('close', resolve); child.on('error', resolve); });
  clearTimeout(timer);
  // On Windows a closed PID's tree cannot be walked and the PID may be reused, so the tree is only killed on the
  // timeout path (above) while Edge is still running. On POSIX the process-group kill still sweeps helpers.
  if (process.platform !== 'win32') killTree(child.pid);
  await rmProfile(profile);
  if (timedOut) throw new Error(`Edge timed out after ${opts.timeout}s (${url}). Try a smaller --batch or a larger --timeout.`);
  return Buffer.concat(chunks).toString('utf8');
}

function parseResult(stdout, url) {
  const m = /<pre id="golden-out" data-status="([^"]*)"(?: data-error="([^"]*)")?[^>]*>([^<]*)<\/pre>/.exec(stdout);
  if (!m) throw new Error(`No result element in Edge output for ${url}. Try a larger --budget or a smaller --batch.`);
  if (m[1] !== 'done') throw new Error(`Runner status "${m[1]}" for ${url}: ${m[2] || m[3] || '(no message)'}. Try a larger --budget or a smaller --batch.`);
  return JSON.parse(Buffer.from(m[3].trim(), 'base64').toString('utf8'));
}

async function run(ctx, query) {
  const url = `http://127.0.0.1:${ctx.port}/__golden/runner.html?${query}`;
  return parseResult(await runEdge(ctx.edge, url, ctx.opts), url);
}

async function emptyDir(dir) {
  await fs.mkdir(dir, { recursive: true });
  for (const e of await fs.readdir(dir)) await fs.rm(path.join(dir, e), { recursive: true, force: true });
}

function git(args) {
  return spawnSync('git', args, { cwd: REPO, encoding: 'utf8' });
}

async function capture(ctx) {
  const { cases } = await run(ctx, 'mode=list');
  if (!cases.length) throw new Error('No cases were listed.');
  console.log(`Listed ${cases.length} cases.`);
  const year = new Date().getFullYear();
  // Snapshots are replaced only after every batch succeeds, so a failed run never leaves a half-written tree (FIND-SPRINT-019-3).
  const stage = await fs.mkdtemp(path.join(os.tmpdir(), 'golden-stage-'));
  try {
    let done = 0;
    for (let i = 0; i < cases.length; i += ctx.opts.batch) {
      const batch = cases.slice(i, i + ctx.opts.batch);
      const out = await run(ctx, `mode=capture&cases=${encodeURIComponent(batch.join(','))}`);
      if (out.errors && out.errors.length) throw new Error('Case errors:\n' + out.errors.map(e => `  ${e.id}: ${e.message}`).join('\n'));
      if (out.results.length !== batch.length) throw new Error(`Batch returned ${out.results.length} of ${batch.length} cases.`);
      for (const r of out.results) {
        const dir = path.join(stage, r.id);
        await fs.mkdir(dir, { recursive: true });
        for (const [name, text] of Object.entries(r.files)) {
          await fs.writeFile(path.join(dir, name), Buffer.from(normalize(name, text, { year }), 'utf8'));
        }
        done++;
      }
      console.log(`Captured ${done}/${cases.length}`);
    }
    await emptyDir(SNAP);
    await fs.cp(stage, SNAP, { recursive: true });
  } finally {
    await fs.rm(stage, { recursive: true, force: true });
  }
}

function checkAgainstGit() {
  const st = git(['status', '--porcelain', '--', 'scripts/golden/snapshots']);
  if (st.stdout.trim()) {
    console.log(st.stdout);
    console.log(git(['diff', '--stat', '--', 'scripts/golden/snapshots']).stdout);
    console.log('restore with: git checkout -- scripts/golden/snapshots && git clean -fd scripts/golden/snapshots');
    return 1;
  }
  console.log('Golden check clean.');
  return 0;
}

async function harness(ctx) {
  const r = await run(ctx, 'mode=harness');
  if (!r.settled) {
    console.log(`Harness did not settle within 60s (rows: ${r.total}); async sections may not have rendered.`);
    return 1;
  }
  console.log(`total ${r.total}  pass ${r.pass}  fail ${r.fail}  skip ${r.skip}`);
  for (const l of r.failing || []) console.log('FAIL: ' + l);
  for (const l of r.skipped || []) console.log('SKIPPED: ' + l);
  console.log(`harnessPreloaded ${r.harnessPreloaded}`);
  return r.fail > 0 || r.total === 0 || r.harnessPreloaded === true ? 1 : 0;
}

async function main() {
  const o = parseArgs(process.argv.slice(2));
  if (!['capture', 'check', 'harness'].includes(o.cmd)) die('Usage: node scripts/golden/golden.mjs <capture|check|harness> [--root dir] [--batch n] [--budget ms] [--timeout s] [--edge path]');
  const edge = findEdge(o.edge);
  const server = await startServer(o.root);
  const ctx = { port: server.address().port, edge, opts: o };
  let code = 0;
  try {
    if (o.cmd === 'harness') code = await harness(ctx);
    else {
      await capture(ctx);
      code = o.cmd === 'check' ? checkAgainstGit() : 0;
    }
  } catch (e) {
    console.error(e.message);
    if (o.cmd !== 'harness') {
      const st = git(['status', '--porcelain', '--', 'scripts/golden/snapshots']);
      if (st.stdout && st.stdout.trim()) console.error('restore with: git checkout -- scripts/golden/snapshots && git clean -fd scripts/golden/snapshots');
    }
    code = 2;
  } finally {
    server.close();
  }
  process.exit(code);
}

main();
