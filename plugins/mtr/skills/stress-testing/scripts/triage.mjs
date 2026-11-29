#!/usr/bin/env node
// Stress-testing triage: the only writer of <run-dir>/ledger.json. Rules: ../references/method.md.
//
//   node triage.mjs init     <run-dir> <artifact files...>
//   node triage.mjs triage   <run-dir> <round> --finders <n>   reads round-<n>/find-<lens>-<slice>.jsonl
//   node triage.mjs verdicts <run-dir> <round|final>           reads round-<n>/verdicts.jsonl or final/verdicts.jsonl
//   node triage.mjs fixed    <run-dir> <round> [ids...]        marks fixed, snapshots, writes round-<n>/delta.json
//   node triage.mjs final    <run-dir>                       writes final/fixes.jsonl and final/diff-*.txt for the diff verifier
//   node triage.mjs mark     <run-dir> decision <ids...>
//   node triage.mjs mark     <run-dir> decided <id> --ref <decision reference>
//   node triage.mjs status   <run-dir> --checker pass|fail|none
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';

const CATEGORIES = ['contradiction', 'wrong-result', 'missing-case', 'ambiguity', 'unsupported-claim', 'broken-reference', 'security', 'other'];
const SEVERITIES = ['P0', 'P1', 'P2', 'P3'];
const BLOCKING = ['to-verify', 'confirmed', 'fixed', 'decision'];
const MAX_ROUNDS = 2, ROUND_SIM = 0.5, LEDGER_SIM = 0.8, DELTA_PAD = 5, REGION_LINES = 30, VERIFY_CAP = 30, BATCH = 5;

const die = (msg) => { console.error(`error: ${msg}`); process.exit(1); };
const [cmd, dir, ...rest] = process.argv.slice(2);
if (!cmd || !dir) die('usage: see header of triage.mjs');
const flag = (name) => { const i = rest.indexOf(name); return i >= 0 ? rest[i + 1] : undefined; };
const positional = () => rest.filter((x, i) => !x.startsWith('--') && !(i > 0 && rest[i - 1].startsWith('--')));
const ledgerPath = path.join(dir, 'ledger.json');
const load = () => { if (!fs.existsSync(ledgerPath)) die(`no ledger at ${ledgerPath}; run init first`); return JSON.parse(fs.readFileSync(ledgerPath, 'utf8')); };
const save = (l) => { const tmp = ledgerPath + '.tmp'; fs.writeFileSync(tmp, JSON.stringify(l, null, 2)); fs.renameSync(tmp, ledgerPath); };
const norm = (s) => String(s).replace(/\s+/g, ' ').trim();
const tokens = (s) => new Set(String(s).toLowerCase().match(/[\p{L}\p{N}]+/gu) || []);
const jaccard = (a, b) => { const A = tokens(a), B = tokens(b); if (!A.size || !B.size) return 0; let i = 0; for (const t of A) if (B.has(t)) i++; return i / (A.size + B.size - i); };
const fpOf = (f) => crypto.createHash('sha1').update(`${f.file}|${f.category}|${norm(f.quote).toLowerCase()}`).digest('hex').slice(0, 12);
const overlaps = (a, b, pad = 0) => a[1] >= b[0] - pad && a[0] <= b[1] + pad;
// Same round: same text at the same place. Across rounds: same fingerprint or near-identical quote. Prefer under-merging:
// a missed duplicate costs one verification, a false merge loses a defect.
const sameInRound = (a, b) => a.fp === b.fp || (a.file === b.file && jaccard(a.quote, b.quote) >= ROUND_SIM && overlaps([a.line, a.lineEnd], [b.line, b.lineEnd]));
const sameAsLedger = (e, g) => e.fp === g.fp || (e.file === g.file && jaccard(e.quote, g.quote) >= LEDGER_SIM);
const rank = (s) => SEVERITIES.indexOf(s);
const note = (e, round, text) => e.history.push({ round, text });
const hash = (file) => crypto.createHash('sha1').update(fs.readFileSync(file)).digest('hex');

// All places a whitespace-normalised quote occurs; each is [startLine, endLine], 1-based.
function locateAll(text, quote) {
  let out = '', lines = [], line = 1, ws = false;
  for (let k = 0; k < text.length; k++) {   // UTF-16 code units, matching String#indexOf
    const ch = text[k];
    if (/\s/.test(ch)) { if (!ws && out) { out += ' '; lines.push(line); } ws = true; }
    else { out += ch; lines.push(line); ws = false; }
    if (ch === '\n') line++;
  }
  const q = norm(quote), found = [];
  if (!q) return found;
  for (let i = out.indexOf(q); i >= 0; i = out.indexOf(q, i + 1)) found.push([lines[i], lines[i + q.length - 1]]);
  return found;
}

function snapshot(l, tag) {
  const snapDir = path.join(dir, 'snapshots', tag);
  fs.mkdirSync(snapDir, { recursive: true });
  l.artifacts.forEach((a, k) => fs.copyFileSync(a, path.join(snapDir, `${k}-${path.basename(a)}`)));
  l.hashes = Object.fromEntries(l.artifacts.map((a) => [a, hash(a)]));
  return snapDir;
}

function diffRanges(oldFile, newFile) {
  let out = '';
  try { out = execFileSync('git', ['diff', '--no-color', '--no-ext-diff', '--no-index', '-U0', oldFile, newFile], { encoding: 'utf8' }); }
  catch (e) { if (e.status === 1) out = e.stdout; else throw e; }
  const ranges = [];
  for (const m of out.matchAll(/^@@ -\d+(?:,\d+)? \+(\d+)(?:,(\d+))? @@/gm)) {
    const start = +m[1], count = m[2] === undefined ? 1 : +m[2];
    ranges.push(count === 0 ? [start, start] : [start, start + count - 1]);
  }
  return ranges;
}

function resolveFile(l, f) {
  const exact = l.artifacts.find((a) => a === path.resolve(f));
  if (exact) return exact;
  const suffix = l.artifacts.filter((a) => a.endsWith('/' + f));
  return suffix.length === 1 ? suffix[0] : null;   // ambiguous names are invalid, never guessed
}

if (cmd === 'init') {
  if (!rest.length) die('init needs artifact files');
  if (fs.existsSync(ledgerPath)) die(`${ledgerPath} exists; use a fresh run dir`);
  const artifacts = rest.map((a) => path.resolve(a));
  artifacts.forEach((a) => { if (!fs.existsSync(a)) die(`missing artifact ${a}`); });
  if (new Set(artifacts).size !== artifacts.length) die('duplicate artifact path');
  fs.mkdirSync(dir, { recursive: true });
  const l = { artifacts, round: 0, findings: [], rounds: {}, snapshots: {} };
  l.snapshots['0'] = snapshot(l, 'r0');
  save(l);
  console.log(`initialised ${dir} with ${artifacts.length} artifact(s)`);
}

else if (cmd === 'triage') {
  const round = +positional()[0], expected = +flag('--finders');
  const l = load();
  if (!(round >= 1 && round <= MAX_ROUNDS)) die(`round must be 1..${MAX_ROUNDS}; the cap is part of the method`);
  if (l.rounds[round]) die(`round ${round} was already triaged; re-running would double-count`);
  if (round !== l.round + 1) die(`next round is ${l.round + 1}`);
  if (round > 1 && !fs.existsSync(path.join(dir, `round-${round - 1}`, 'delta.json'))) die(`round ${round - 1} recorded no fix; nothing changed, so there is no round ${round}`);
  if (!(expected >= 1)) die('--finders <n> is required: the number of finder files the lead launched');
  const rdir = path.join(dir, `round-${round}`);
  const files = fs.existsSync(rdir) ? fs.readdirSync(rdir).filter((f) => /^find-.+\.jsonl$/.test(f)) : [];
  if (files.length !== expected) die(`expected ${expected} finder files in ${rdir}, found ${files.length}; a missing file is a crashed finder, not an empty result`);
  const texts = Object.fromEntries(l.artifacts.map((a) => [a, fs.readFileSync(a, 'utf8')]));
  const delta = round > 1 ? JSON.parse(fs.readFileSync(path.join(dir, `round-${round - 1}`, 'delta.json'), 'utf8')) : null;
  const stats = { raw: 0, invalid: 0, unanchored: 0, capped: 0, merged: 0, suppressed: 0, duplicate: 0, regression: 0, outsideDelta: 0, outsideDeltaBlocking: 0, backlog: 0, routed: 0, confirmed: 0 };
  const slices = new Set(files.map((f) => f.replace(/\.jsonl$/, '').split('-').pop()));
  l.slices = Math.max(l.slices || 1, slices.size);

  // Rules 1-4: validate, anchor, cap, merge within the round.
  const batch = [];
  const unusable = [];
  for (const f of files) {
    const lens = f.replace(/^find-/, '').replace(/\.jsonl$/, '');
    const before = { raw: stats.raw, dropped: stats.invalid + stats.unanchored };
    for (const raw of fs.readFileSync(path.join(rdir, f), 'utf8').split('\n')) {
      if (!raw.trim()) continue;
      stats.raw++;
      let x; try { x = JSON.parse(raw); } catch { stats.invalid++; continue; }
      const file = x && typeof x.file === 'string' && resolveFile(l, x.file);
      const qlen = typeof x?.quote === 'string' ? norm(x.quote).length : 0;
      if (!file || qlen < 20 || qlen > 300 || typeof x.claim !== 'string' || !x.claim.trim() || !CATEGORIES.includes(x.category) || !SEVERITIES.includes(x.severity)) { stats.invalid++; continue; }
      const locs = locateAll(texts[file], x.quote);
      if (!locs.length) { stats.unanchored++; continue; }
      const g = { file, quote: norm(x.quote), anchor: x.anchor || '', category: x.category, severity: x.severity, claim: x.claim, failure_scenario: x.failure_scenario || '', evidence: x.evidence || '', lens, locs, line: locs[0][0], lineEnd: locs[0][1], hits: 1 };
      if (rank(g.severity) <= 1 && !norm(g.failure_scenario)) { g.severity = 'P2'; stats.capped++; }
      g.fp = fpOf(g);
      const twin = batch.find((b) => sameInRound(b, g));
      if (twin) { twin.hits++; stats.merged++; if (rank(g.severity) < rank(twin.severity)) Object.assign(twin, { severity: g.severity, claim: g.claim, failure_scenario: g.failure_scenario }); continue; }
      batch.push(g);
    }
    if (stats.raw > before.raw && stats.invalid + stats.unanchored - before.dropped === stats.raw - before.raw) unusable.push(f);
  }
  if (unusable.length) die(`every line of ${unusable.join(', ')} is invalid or unanchored; rerun that finder (nothing was recorded)`);

  // Rules 5-7: match the ledger, apply the delta, route.
  for (const g of batch) {
    const old = l.findings.find((e) => e.round < round && sameAsLedger(e, g));   // this round's entries were merged by rule 4
    const blocking = rank(g.severity) <= 1;
    if (old) {
      if (['refuted', 'decided'].includes(old.status) || (old.status === 'backlog' && !blocking)) { stats.suppressed++; continue; }
      if (['fixed', 'fix-checked'].includes(old.status)) {
        if (!blocking) { stats.suppressed++; continue; }
        update(old, g, round, 'to-verify', `regression: reopened after fix (${g.lens})`); stats.regression++; continue;
      }
      if (old.status !== 'backlog') { old.hits += g.hits; note(old, round, `duplicate from ${g.lens}`); stats.duplicate++; continue; }
      // a backlog entry re-reported as P0/P1 is routed below as the old entry
    }
    if (delta && g.severity !== 'P0') {
      const inDelta = g.locs.find((loc) => (delta[g.file] || []).some((r) => overlaps(loc, r, DELTA_PAD)));
      if (inDelta) { g.line = inDelta[0]; g.lineEnd = inDelta[1]; }
      else { put(l, old, g, round, 'backlog', 'outside delta'); stats.outsideDelta++; if (blocking) stats.outsideDeltaBlocking++; stats.backlog++; continue; }
    }
    if (blocking) { put(l, old, g, round, 'to-verify', 'routed'); stats.routed++; }
    else { put(l, old, g, round, 'backlog', 'P2/P3'); stats.backlog++; }
  }

  l.round = round;
  l.rounds[round] = stats;
  save(l);
  const queue = l.findings.filter((e) => e.status === 'to-verify').sort((a, b) => a.file.localeCompare(b.file) || rank(a.severity) - rank(b.severity) || a.line - b.line);
  const batches = [];
  for (let i = 0; i < Math.min(queue.length, VERIFY_CAP); i += BATCH) batches.push(queue.slice(i, Math.min(i + BATCH, VERIFY_CAP)).map((e) => ({ id: e.id, file: path.basename(e.file), anchor: e.anchor, quote: e.quote, category: e.category, severity: e.severity, claim: e.claim, failure_scenario: e.failure_scenario, evidence: e.evidence })));
  batches.forEach((b, k) => fs.writeFileSync(path.join(rdir, `verify-${k + 1}.jsonl`), b.map((x) => JSON.stringify(x)).join('\n') + '\n'));
  console.log(JSON.stringify(stats));
  console.log(`to-verify: ${queue.length} in ${batches.length} verifier batch file(s) ${path.join(rdir, 'verify-<k>.jsonl')}`);
  if (queue.length > VERIFY_CAP) console.log(`STOP: ${queue.length} P0/P1 exceed the cap of ${VERIFY_CAP}; the artifact is not ready for review. Split or redesign it.`);
}

else if (cmd === 'verdicts') {
  const tag = rest[0]; if (!tag) die('verdicts needs <round|final>');
  const final = tag === 'final';
  const l = load();
  const vpath = path.join(dir, final ? 'final' : `round-${tag}`, 'verdicts.jsonl');
  const round = final ? 'final' : +tag;
  const lines = fs.readFileSync(vpath, 'utf8').split('\n').filter((r) => r.trim());
  const parsed = lines.map((raw) => { try { return JSON.parse(raw); } catch { die(`bad verdict line: ${raw.slice(0, 80)}`); } });
  const allowed = final ? ['holds', 'fails'] : ['confirmed', 'refuted'];
  const want = final ? 'fixed' : 'to-verify';
  const seen = new Set();
  for (const v of parsed) {   // validate everything before changing anything
    if (seen.has(v.id)) die(`duplicate verdict for ${v.id}`); seen.add(v.id);
    const e = l.findings.find((x) => x.id === v.id);
    if (!e) die(`unknown id ${v.id}`);
    if (!allowed.includes(v.verdict)) die(`bad verdict for ${v.id}: ${v.verdict} (allowed: ${allowed.join('|')})`);
    if (e.status !== want) die(`${v.id} is ${e.status}, expected ${want}`);
  }
  for (const v of parsed) {
    const e = l.findings.find((x) => x.id === v.id);
    if (final) { e.status = v.verdict === 'holds' ? 'fix-checked' : rank(e.severity) <= 1 ? 'confirmed' : 'backlog'; note(e, round, `diff verifier: fix ${v.verdict}: ${v.reason || ''}`); }
    else if (v.verdict === 'refuted') { e.status = 'refuted'; note(e, round, `refuted: ${v.reason || ''}`); }
    else {
      if (SEVERITIES.includes(v.severity) && rank(v.severity) > rank(e.severity)) { note(e, round, `severity lowered ${e.severity} -> ${v.severity}`); e.severity = v.severity; }
      e.status = rank(e.severity) <= 1 ? 'confirmed' : 'backlog';
      if (e.status === 'confirmed') { (e.confirmedRounds ||= []).push(round); if (l.rounds[round]) l.rounds[round].confirmed++; }
      note(e, round, `confirmed: ${v.reason || ''}`);
    }
  }
  save(l);
  console.log(`recorded ${parsed.length} verdict(s)`);
}

else if (cmd === 'fixed') {
  const round = +rest[0], ids = rest.slice(1);
  const l = load();
  if (round !== l.round) die(`fixes belong to the current round ${l.round}`);
  for (const id of ids) {
    const e = l.findings.find((x) => x.id === id);
    if (!e) die(`unknown id ${id}`);
    if (!['confirmed', 'backlog'].includes(e.status)) die(`${id} is ${e.status}; only confirmed or backlog findings are fixed`);
  }
  for (const id of ids) { const e = l.findings.find((x) => x.id === id); e.status = 'fixed'; e.fixedRound = round; note(e, round, 'fixed by lead'); }
  const prevTag = Object.keys(l.snapshots).map(Number).filter((k) => k < round).sort((a, b) => b - a)[0];
  const prev = l.snapshots[String(prevTag)];
  const delta = {};
  l.artifacts.forEach((a, k) => { const r = diffRanges(path.join(prev, `${k}-${path.basename(a)}`), a); if (r.length) delta[a] = r; });
  if (l.artifacts.every((a) => hash(a) === l.hashes[a])) die('the artifact did not change since the last snapshot; nothing was fixed');
  l.snapshots[String(round)] = snapshot(l, `r${round}`);
  fs.mkdirSync(path.join(dir, `round-${round}`), { recursive: true });
  fs.writeFileSync(path.join(dir, `round-${round}`, 'delta.json'), JSON.stringify(delta, null, 2));
  save(l);
  console.log(`marked ${ids.length} fixed; delta: ${JSON.stringify(Object.fromEntries(Object.entries(delta).map(([f, r]) => [path.basename(f), r])))}`);
}

else if (cmd === 'final') {
  const l = load();
  const fixes = l.findings.filter((e) => e.status === 'fixed');
  if (!fixes.length) die('no fixed entries; there is nothing for the diff verifier');
  if (l.round < 2 && fixes.some((e) => e.fixedRound === 1)) die('round 1 recorded fixes; run round 2 before the diff check');
  const fdir = path.join(dir, 'final');
  fs.mkdirSync(fdir, { recursive: true });
  fs.writeFileSync(path.join(fdir, 'fixes.jsonl'), fixes.map((e) => JSON.stringify({ id: e.id, file: path.basename(e.file), severity: e.severity, claim: e.claim, failure_scenario: e.failure_scenario })).join('\n') + '\n');
  const diffs = [];
  l.artifacts.forEach((a, k) => {
    let out = '';
    try { out = execFileSync('git', ['diff', '--no-color', '--no-ext-diff', '--no-index', path.join(l.snapshots['0'], `${k}-${path.basename(a)}`), a], { encoding: 'utf8' }); }
    catch (e) { if (e.status === 1) out = e.stdout; else throw e; }
    if (out) { const p = path.join(fdir, `diff-${k}-${path.basename(a)}.txt`); fs.writeFileSync(p, out); diffs.push(p); }
  });
  console.log(`fixes: ${fixes.length} -> ${path.join(fdir, 'fixes.jsonl')}`);
  for (const p of diffs) console.log(`diff: ${p}`);
}

else if (cmd === 'mark') {
  const [status, ...args] = positional();
  const ref = flag('--ref');
  const l = load();
  if (status === 'decision' && args.length) {
    for (const id of args) { const e = l.findings.find((x) => x.id === id); if (!e) die(`unknown id ${id}`); if (e.status !== 'confirmed') die(`${id} is ${e.status}; only confirmed findings need a decision`); }
    for (const id of args) { const e = l.findings.find((x) => x.id === id); e.status = 'decision'; note(e, l.round, 'needs owner decision'); }
  } else if (status === 'decided' && args.length === 1 && ref && ref.trim()) {
    const e = l.findings.find((x) => x.id === args[0]);
    if (!e) die(`unknown id ${args[0]}`);
    if (e.status !== 'decision') die(`${args[0]} is ${e.status}; only decision entries can be decided`);
    e.status = 'decided'; e.decisionRef = ref; note(e, l.round, `decided: ${ref}`);
  } else die('usage: mark decision <ids...> | mark decided <id> --ref <decision reference>');
  save(l);
  console.log(`marked ${status}`);
}

else if (cmd === 'status') {
  const checker = flag('--checker');
  if (!['pass', 'fail', 'none'].includes(checker)) die('--checker pass|fail|none is required');
  const l = load();
  if (!Object.keys(l.rounds).length) die('no round has been triaged; there is no verdict yet');
  const blockers = l.findings.filter((e) => BLOCKING.includes(e.status));
  const changed = l.artifacts.filter((a) => hash(a) !== l.hashes[a]);
  const first = l.findings.filter((e) => (e.confirmedRounds || []).includes(1));
  const later = l.findings.filter((e) => (e.confirmedRounds || []).some((r) => r >= 2));
  const redesign = later.filter((b) => first.some((a) => a.file === b.file && ((a.anchor && a.anchor === b.anchor) || Math.abs(a.line - b.line) <= REGION_LINES)));
  const status = redesign.length ? 'REDESIGN' : checker === 'fail' || blockers.length || changed.length ? 'FAIL' : 'PASS';
  console.log(`STATUS: ${status}`);
  if (checker === 'fail') console.log('- checker failed');
  for (const a of changed) console.log(`- ${path.basename(a)} changed after the last snapshot; edits outside \`fixed\` are unreviewed`);
  for (const b of blockers) console.log(`- ${b.id} [${b.status}] ${b.severity} ${path.basename(b.file)}:${b.line} ${b.claim}`);
  for (const r of redesign) console.log(`- redesign region: ${path.basename(r.file)}:${r.line} (${r.anchor || 'no anchor'}) confirmed P0/P1 in rounds 1 and 2`);
  console.log('Notes:');
  for (const [r, s] of Object.entries(l.rounds)) console.log(`- round ${r}: raw ${s.raw}, routed ${s.routed}, confirmed ${s.confirmed} (invalid ${s.invalid}, unanchored ${s.unanchored}, merged ${s.merged}, suppressed ${s.suppressed}, outside delta ${s.outsideDelta}, of which reported P0/P1 ${s.outsideDeltaBlocking || 0})`);
  const backlog = l.findings.filter((e) => e.status === 'backlog');
  console.log(`- open backlog: ${backlog.length} (${backlog.filter((e) => e.severity === 'P2').length} P2, ${backlog.filter((e) => e.severity === 'P3').length} P3, ${backlog.filter((e) => rank(e.severity) <= 1).length} reported P0/P1 outside the delta)`);
  if (checker === 'none') console.log('- no deterministic checker ran');
  if ((l.slices || 1) > 1 && checker === 'none') console.log('- artifact was sliced and no checker ran: consistency across slices was not checked');
  console.log('- domain correctness is unproven unless approved golden cases pass');
}

else die(`unknown command ${cmd}`);

function update(e, g, round, status, why) {
  Object.assign(e, { status, severity: g.severity, quote: g.quote, claim: g.claim, failure_scenario: g.failure_scenario, line: g.line, lineEnd: g.lineEnd, fp: g.fp });
  e.hits += g.hits; note(e, round, why);
}
function put(l, old, g, round, status, why) {
  if (old) return update(old, g, round, status, `re-routed: ${why}`);
  const { locs, ...rest } = g;
  const e = { id: `F${l.findings.length + 1}`, ...rest, round, status, history: [] };
  note(e, round, why);
  l.findings.push(e);
}
