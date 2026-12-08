// Team data (the key-value store: Upstash Redis, or Supabase via supabase/setup.sql).
// GET  /api/store?op=list | site&id= | notifs
// POST /api/store { op: create | scanState | saveScan | patchSite | patchFinding | comment | deleteComment | deleteSite | readNotifs, ... }
//
// Keys:  site:<id> (scan results + meta)   index (hash id → summary)   fstate:<id> (hash findingId → {status, assignee})
//        fnum:<id> (hash findingId → #)   seq:<id>   cmt:<id> (hash commentId → comment)   act:<id> (list)
//        notif:<email> (list)   notifseen:<email>
//        fadd:<id> (hash findingId → {a: first found, x: 1 when only "by" that date is known, b: back after a rescan};
//                   field _bf: older items filled in from the saved scan reports)
import { metered, redis, P, readBody, requireUser, jparse, packJSON, unpackJSON, newId, now, listUsers, sendEmail, emailShell, esc, appUrl, globalLog, notifyUser, wantsEmail, plainMentions, normEmail, buildId, can, denyUnless } from './_lib.js';
import { enqueue } from './_queue.js';
import { biRecord, biHistory, biShape, retiredFrom, isCurrentValue, markOutdated, BI_FIELDS } from './_bi.js';
import { createBackup } from './_backup.js';
import { readDocx } from './_docx.js';
import { cleanRichHtml, richToText } from './_rich.js';
import { crossCheck, rememberFalseAlarm, forgetFalseAlarm } from './_crosscheck.js';
import '../public/engine.js';
const isPolish = (f) => globalThis.DudaAudit.isPolish(f);
const DOCS = (id) => P + 'docs:' + id;            // an audit's copy documents (list, packed)
const DOCF = (doc, i) => P + 'docf:' + doc + ':' + i;  // one document's file, in pieces
const isLength = (f) => globalThis.DudaAudit.isLength(f);

const FSTATUS = ['open', 'clarification', 'done', 'hold', 'false'];
// One token that means "whoever can answer this", expanded to the current admins when it is used.
const GROUP_ADMINS = '*admins';
const FLABEL = { open: 'Open', clarification: 'For clarification', done: 'Done', hold: 'On hold', false: 'False alarm' };
const SITE_STATUSES = ['Not started', 'In progress', 'Complete with query', 'Complete', 'On hold'];

/** What the browser says about each item on the live website, kept short and to the three answers. */
function cleanLive(v, me) {
  v = v && typeof v === 'object' ? v : {};
  const out = {}; Object.entries(v.res || {}).slice(0, 5000).forEach(([k, x]) => { if (x === 't' || x === 'o' || x === 'u') out[String(k).slice(0, 60)] = x; });
  return { at: now(), by: me.email, domain: String(v.domain || '').slice(0, 200), publishedAt: String(v.publishedAt || '').slice(0, 40), pages: Number(v.pages) || 0, res: out };
}
/** The first copy of each item ID (also fixes records saved with copies). */
function uniqById(list) {
  const seen = new Set(); const out = [];
  (list || []).forEach((f) => { if (!f) return; const k = f.id || ''; if (k && seen.has(k)) return; if (k) seen.add(k); out.push(f); });
  return out;
}
async function loadSite(id) {
  const [raw, fstate, fnum, cmts, faddRaw] = await redis(['GET', P + 'site:' + id], ['HGETALL', P + 'fstate:' + id], ['HGETALL', P + 'fnum:' + id], ['HGETALL', P + 'cmt:' + id], ['HGETALL', P + 'fadd:' + id]);
  const site = unpackJSON(raw);
  if (!site) return null;
  // One item per ID. An "AI check resumed" save once sent the auto audit's and hand-written items
  // back with the scan's, and each resume doubled them (#1 showing 1,024 times); copies are dropped here.
  { const n0 = (site.findings || []).length; site.findings = uniqById(site.findings);
    if (site.findings.length !== n0) { try { await redis(['SET', P + 'site:' + id, packJSON(site)]); } catch (e) { /* tidied on the next save */ } } }
  const st = pairs(fstate, true); const nums = pairs(fnum); const comments = Object.values(pairs(cmts, true));
  // When each item was found (and came back): items from before this was recorded are filled in once
  // from the scan reports the audit keeps.
  let adds = pairs(faddRaw, true);
  if (!(faddRaw || []).includes('_bf')) { try { adds = Object.assign(await backfillAdded(id, site, nums, adds), adds); } catch (e) { /* tried again on the next open */ } }
  // Exceptions (manufacturer pages and values): open items they cover read as Exempt. Worked out
  // fresh on every load, so adding or removing an exception changes the items at once.
  const [gx, sx] = await redis(['GET', P + 'exsets'], ['GET', P + 'exsite:' + site.siteId]);
  const gex = jparse(gx) || {};
  const rules = [].concat(jparse(sx) || [], gex.sets || []);
  site._exv = gex.v || 0;
  const cCount = {};
  comments.forEach((c) => { if (c.target && c.target !== 'site' && !c.deleted) cCount[c.target] = (cCount[c.target] || 0) + 1; });
  (site.findings || []).forEach((f) => {
    const s = st[f.id] || {};
    f.status = s.status || (f.done ? 'done' : 'open');
    if (f.status === 'open' && rules.length) {
      const r = globalThis.DudaAudit.exemptRuleFor(f, rules);
      if (r) { f.status = 'exempt'; f.exempt = { id: r.id, kind: r.kind || 'site', name: r.name || (r.scope === 'all' ? 'the whole website' : (r.pages || []).join(', ')), by: r.byName || '', note: r.note || '' }; }
    }
    f.assignee = s.assignee !== undefined ? s.assignee : (f.assignee || '');
    f.statusBy = s.updatedBy || ''; f.statusAt = s.updatedAt || '';
    // When the STATUS itself last changed (an assignee change alone does not move it). Saved with the
    // status it belongs to, so an automatic close that copies the old record falls back to its own time.
    if (s.stFor && s.stFor === f.status) { f.stAt = s.stAt || ''; f.stBy = s.stBy || ''; }
    else if (s.status) { f.stAt = s.updatedAt || ''; f.stBy = s.updatedBy || ''; }
    if (s.auto) f.auto = { why: s.auto, at: s.autoAt || '', ref: s.autoRef || '', note: s.autoNote || '' };
    // The last quick recheck of this one item ({at, by, r: 'gone' | 'still'}). Any later status change
    // writes a fresh state without it, so it never outlives the decision it was about.
    if (s.rc) f.recheck = s.rc;
    f.num = nums[f.id] ? Number(nums[f.id]) : f.num || null;
    f.comments = cCount[f.id] || 0;
    // When it was found: exact, or (x) "by" the oldest scan kept that already had it. A hand-written or
    // auto audit item carries its own time. Back: the last time a rescan found it again after it was closed.
    const ad = adds[f.id] || {};
    const first = ad.a || (f.manual ? (f.autoLive && f.autoLive.first) || f.at || '' : '');
    if (first) { f.addAt = first; if (ad.x && ad.a) f.addX = 1; }
    if (ad.b) f.backAt = ad.b;
    delete f.done;
  });
  return { site, comments };
}
/**
 * When the items of an audit were first found, for items from before that was recorded (update 242):
 * the first saved scan report that has the item's number. When that is the oldest report still kept
 * and older scans existed (or the history is full), the item may be older: marked x ("found by").
 * Written once (field _bf), so it never runs again; items found later are written by the scan itself.
 */
async function backfillAdded(id, site, nums, have) {
  const scans = (Array.isArray(site.scans) ? site.scans : []).filter((x) => x && x.auto !== false && x.at).sort((a, c) => String(a.at).localeCompare(String(c.at)));
  const reps = scans.filter((x) => x.rep);
  const out = {}; const write = ['_bf', now()];
  if (reps.length) {
    const raws = await redis(...reps.map((x) => ['GET', P + 'scanrep:' + id + ':' + x.rep]));
    // Older scans than the oldest report we can read (or a full history): its items may be older.
    let k0 = raws.findIndex((r) => !!r);
    const olderGone = k0 < 0 || scans.indexOf(reps[k0]) > 0 || scans.length >= 40;
    const firstByNum = {};
    raws.forEach((raw, k) => {
      const r = raw ? unpackJSON(raw) : null; if (!r) return;
      (r.items || []).forEach((it) => { const n = Number(it.n) || 0; if (n && !firstByNum[n]) firstByNum[n] = { a: r.at || reps[k].at, ...(k === k0 && olderGone ? { x: 1 } : {}) }; });
    });
    (site.findings || []).forEach((f) => {
      if (!f || f.manual || (have[f.id] && have[f.id].a)) return;
      const hit = firstByNum[Number(nums[f.id]) || 0]; if (!hit) return;
      out[f.id] = Object.assign({}, have[f.id] || {}, hit);
      write.push(f.id, JSON.stringify(out[f.id]));
    });
  }
  await redis(['HSET', P + 'fadd:' + id, ...write]);
  return out;
}
function pairs(arr, json) {
  const o = {};
  for (let i = 0; arr && i < arr.length; i += 2) o[arr[i]] = json ? jparse(arr[i + 1], {}) : arr[i + 1];
  return o;
}
function summary(site, comments) {
  // Severity, closed and total count the MUST-FIX items only: fonts and duplicate photos (design
  // polish) are counted apart (pt total, pc closed, po open), so "17/17" means the work that matters
  // is done even with 120 font items still open.
  // Lengths (titles, descriptions, alt text) likewise: lt total, lc closed, lo open.
  const c = { critical: 0, outdated: 0, warning: 0, info: 0, clarification: 0, hold: 0, closed: 0, total: 0, comments: 0, aiPending: 0, aiPendingBlocks: 0, pt: 0, pc: 0, po: 0, lt: 0, lc: 0, lo: 0, exempt: 0 };
  (site.findings || []).forEach((f) => {
    const side = isPolish(f) ? 'p' : isLength(f) ? 'l' : '';
    if (side) {
      c[side + 't']++;
      if (f.status === 'done' || f.status === 'false' || f.status === 'exempt') c[side + 'c']++;
      else if (f.status !== 'hold') c[side + 'o']++;
      if (f.status === 'clarification') c.clarification++;
      return;
    }
    c.total++;
    if (/^AI_PENDING/.test(f.code) && f.status !== 'done' && f.status !== 'false') { c.aiPending++; c.aiPendingBlocks += ((f.aiPending && f.aiPending.items) || []).length; }
    if (f.status === 'exempt') c.exempt++;
    if (f.status === 'done' || f.status === 'false' || f.status === 'exempt') c.closed++;
    else if (f.status === 'hold') c.hold++;
    else { c[f.severity]++; if (f.status === 'clarification') c.clarification++; }
  });
  c.comments = (comments || []).filter((x) => !x.deleted).length;
  // Who did what, for "my comments / my false alarms / fixed by me" filters (emails, deduplicated).
  const uniq = (a) => [...new Set(a.filter(Boolean).map((e) => String(e).toLowerCase()))].slice(0, 30);
  const cmBy = uniq((comments || []).filter((x) => !x.deleted).map((x) => x.by));
  const faBy = uniq((site.findings || []).filter((f) => f.status === 'false').map((f) => f.statusBy));
  const doneBy = uniq((site.findings || []).filter((f) => f.status === 'done').map((f) => f.statusBy));
  return {
    id: site.id, siteId: site.siteId, host: site.host, editorUrl: site.editorUrl, businessName: site.businessName || '',
    assignee: site.assignee || '', status: site.status || 'Not started', scan: slimScan(site.scan), addedBy: site.addedBy || '', addedByName: site.addedByName || '',
    createdAt: site.createdAt, updatedAt: site.updatedAt, counts: c, exv: site._exv || 0, sv: 4, cmBy, faBy, doneBy,
    // Audited by an auto audit (the SEO websites' audit after each publish), not only by hand: the Audits filter.
    ...((site.scans || []).some((x) => x && x.seoAuto) ? { auto: 'seo' } : {}),
    // Everyone this website has passed through, so the list can be narrowed to a person's own work
    // without reading every full record.
    people: site.people || [site.addedBy, site.assignee].filter(Boolean),
    watch: (site.watchers || []).map((w) => ({ e: w.email, h: w.how })),
    ...(site.completedAt ? { completedBy: site.completedBy, completedByName: site.completedByName, completedAt: site.completedAt } : {}),
    ...(site.verify ? { verify: { at: site.verify.at, ok: site.verify.ok, still: site.verify.still } } : {}),
    // When the auto audit last read the live website for this audit, and what it found then.
    ...(site.autoLive ? { autoLive: { at: site.autoLive.at, pub: site.autoLive.pub, n: site.autoLive.n, c: site.autoLive.c } } : {}),
    // A website outside the agency's Duda account, read from its URL; private: only its owner sees it.
    ...(site.outside ? { outside: true, domain: site.domain || '', url: site.url || '', bizOk: !!(site.biz && site.biz.confirmedAt) } : {}),
    ...(site.priv ? { priv: site.priv } : {}),
  };
}
// The website list loads every summary at once, so keep each one small (no scan log, no AI details)
function slimScan(sc) {
  sc = sc || {};
  const o = {};
  ['state', 'cv', 'startedAt', 'finishedAt', 'pages', 'error', 'by', 'startedBy', 'startedByName', 'durationMs', 'updAt', 'updMs'].forEach((k) => { if (sc[k] !== undefined && sc[k] !== '') o[k] = sc[k]; });
  if (sc.counts) o.counts = sc.counts;
  if (sc.ai && sc.ai.paused) o.ai = { paused: { retryAt: sc.ai.paused.retryAt } };
  if (o.error) o.error = String(o.error).slice(0, 200);
  return o;
}
// ---------------------------------------------------------------------------
// OUTSIDE WEBSITES and PRIVATE AUDITS
// A website outside the agency's Duda account is audited from its URL (its published pages). One added
// by an account on PRIVATE_AUDITS_FOR is PRIVATE: only that account sees it, anywhere (not even the
// admins), and nothing from it counts in any team number. Its summary lives in `pindex` (never in
// `index`), so every list, board, report and number built from `index` leaves it out by construction.
// ---------------------------------------------------------------------------
const PRIVATE_FOR = () => String(process.env.PRIVATE_AUDITS_FOR || 'regencia.reymark28@gmail.com').split(/[\s,;]+/).map(normEmail).filter(Boolean);
export const isPrivate = (site) => !!(site && site.priv);
const ownsPrivate = (me, site) => !!(me && site && site.priv && normEmail(me.email) === normEmail(site.priv));
/** The ids of private audits, and their owners: to leave them out of team activity lists. */
async function privateIds() { const [raw] = await redis(['HGETALL', P + 'pindex']); const o = {}; Object.entries(pairs(raw, true)).forEach(([id, x]) => { o[id] = (x && x.priv) || ''; }); return o; }
/** Is this website one of theirs? True for everyone who may see every website. */
async function canSeeSite(me, site) {
  // A private audit: its owner only, whatever the role.
  if (isPrivate(site)) return ownsPrivate(me, site);
  if (await can(me, 'site.viewall')) return true;
  const mine = normEmail(me.email);
  return [].concat(site.people || [], site.assignee || '', site.addedBy || '', (site.watchers || []).map((w) => w.email)).some((e) => e && normEmail(e) === mine);
}
/** Somebody who only peeked at a website: they may read it (and comment), not change it. */
export function peekOnly(email, x) {
  const mine = normEmail(email);
  if ([].concat(x.people || [], x.assignee || '', x.addedBy || '').some((e) => e && normEmail(e) === mine)) return false;
  return (x.watch || x.watchers || []).some((w) => normEmail(w.e || w.email) === mine && (w.h || w.how) === 'peek');
}
/**
 * Bring people into a website because they were given part of it: an audit item assigned to them,
 * or a mention in a comment. They can then open it and it is on their Audits list. Logged.
 */
async function bringIn(siteKey, me, emails, why) {
  const want = [...new Set(emails.filter(Boolean).map(normEmail))].filter((e) => e !== normEmail(me.email) || why === 'assigned');
  if (!want.length) return;
  const [raw] = await redis(['GET', P + 'site:' + siteKey]);
  const site = unpackJSON(raw); if (!site) return;
  if (isPrivate(site)) return; // nobody else is ever brought into a private audit
  const users = await listUsers();
  const has = (e) => [].concat(site.people || [], site.assignee || '', site.addedBy || '').some((x) => x && normEmail(x) === e);
  const fresh = want.map((e) => users.find((u) => normEmail(u.email) === e && u.role !== 'client' && u.status === 'active')).filter((u) => u && !has(normEmail(u.email)));
  if (!fresh.length) return;
  site.people = [...new Set([...(site.people || []), ...fresh.map((u) => u.email)])];
  site.watchers = (site.watchers || []).filter((w) => !fresh.some((u) => u.email === w.email)).concat(fresh.map((u) => ({ email: u.email, name: u.name, how: why, at: now(), by: me.email, byName: me.name })));
  await redis(['SET', P + 'site:' + siteKey, packJSON(site)]);
  for (const u of fresh) await log(siteKey, me, 'watch', `brought ${u.name} into this website (${why === 'assigned' ? 'an audit item was assigned to them' : 'mentioned in a comment'})`);
}

export async function saveIndex(id) {
  const l = await loadSite(id);
  // Version counters let open browsers ask "anything new?" with one tiny read instead of reloading everything.
  // A private audit's summary goes to `pindex` only (and never stays in `index`).
  if (l) {
    const sum = JSON.stringify(summary(l.site, l.comments));
    await redis(isPrivate(l.site) ? ['HSET', P + 'pindex', id, sum] : ['HSET', P + 'index', id, sum], isPrivate(l.site) ? ['HDEL', P + 'index', id] : ['HDEL', P + 'pindex', id], ['INCR', P + 'ver:index'], ['INCR', P + 'ver:s:' + id]);
  }
  return l ? summary(l.site, l.comments) : null;
}
// Scan claims: queued items hold for 15 min (refreshed every 5 min while the queue waits), a running scan for 3 min
// (refreshed every minute). If a tab closes or crashes, its claim simply runs out and anyone can rescan.
const QUEUE_TTL = 15 * 60000, SCAN_TTL = 3 * 60000;
function liveClaim(raw) { const c = typeof raw === 'string' ? jparse(raw) : raw; return c && c.until > Date.now() ? c : null; }
async function freshClaims(raw) {
  const all = pairs(raw, true), out = {}, old = [], dead = [];
  Object.entries(all).forEach(([id, c]) => {
    if (liveClaim(c)) out[id] = c;
    // A scan taken from the shared line whose tab stopped sending news (closed, crashed, asleep): it goes
    // back to the front of the line so another open tab starts it again.
    else if (c && c.item && c.state === 'scanning') dead.push([id, c]);
    else old.push(id);
  });
  if (old.length) { try { await redis(['HDEL', P + 'scanclaims', ...old]); } catch (e) { /* tidy-up only */ } }
  if (dead.length) { try { await putBack(dead, 'stopped'); } catch (e) { /* next read tries again */ } }
  return out;
}

// ---------------------------------------------------------------------------------------------
// THE SCAN LINE: one line for the whole team, kept here. Every open tab of the app takes the next
// website from the top (lineNext) and scans it; nothing waits inside one browser any more, so
// closing a tab loses nothing. Items: dsa:line (id → what to scan, who added it and why, its first
// place "o"); places people dragged: dsa:lineord (id → { o, mv }), kept apart so a drag can never
// bring back a website another tab has just taken. dsa:scanworkers: the tabs able to scan now.
// ---------------------------------------------------------------------------------------------
const LINE = P + 'line', LORD = P + 'lineord', WORKERS = P + 'scanworkers';
const SCAN_MAX = () => Math.max(1, Math.min(30, Number(process.env.SCAN_MAX) || 6));
const PRI = (k) => (k === 'manual' || k === 'pages' ? 0 : 1);
const LKIND = /^(manual|bulk|seo|pages|update)$/;
function sortLine(rawLine, rawOrd) {
  const items = pairs(rawLine, true), ord = pairs(rawOrd, true);
  return Object.entries(items).filter(([, x]) => x && typeof x === 'object' && x.k)
    .map(([id, x]) => { const o = ord[id]; const it = Object.assign({}, x, { id, o: o && typeof o.o === 'number' ? o.o : Number(x.o) || 0 }); if (o && o.mv) it.mv = o.mv; return it; })
    .sort((a, b) => a.o - b.o || String(a.at).localeCompare(String(b.at)));
}
/** Websites whose scan stopped part-way go back to the front of the line (once each). */
async function putBack(list, why, dropLock) {
  if (!list.length) return [];
  // One put-back per stopped scan, even when several reads notice it at the same moment.
  const keys = await redis(...list.map(([id, c]) => ['SET', P + 'lineback:' + id + ':' + (c.until || 0), '1', 'NX', 'EX', 900]));
  const go = list.filter((x, i) => keys[i] === 'OK'); if (!go.length) return [];
  const [rl, ro] = await redis(['HGETALL', LINE], ['HGETALL', LORD]);
  const line = sortLine(rl, ro); let o = (line.length ? line[0].o : 0) - go.length - 1;
  const cmds = [];
  go.forEach(([id, c]) => {
    const it = Object.assign({}, c.item, { o: o++, back: { n: c.byName || '', by: c.by || '', at: now(), why } });
    delete it.id; delete it.pos; delete it.mv;
    if (dropLock) cmds.push(['DEL', P + 'scanlock:' + id]);
    cmds.push(['HDEL', LORD, id], ['HSETNX', LINE, id, JSON.stringify(it)], ['HDEL', P + 'scanclaims', id]);
  });
  await redis(...cmds);
  return go.map(([id]) => id);
}
/** A tab opened before the shared line kept its own line of websites. They move into the team's line
 *  (once per website and tab), so nobody has to find that tab to change their order. When one of
 *  them comes up, the line takes it over from that tab; that tab then skips it. */
async function adoptOld(list) {
  const marks = await redis(...list.map(([id, c]) => ['SET', P + 'adopted:' + id + ':' + c.cid, '1', 'NX', 'EX', 6 * 3600]));
  const go = list.filter((x, i) => marks[i] === 'OK').sort((a, b) => (a[1].pos || 1e9) - (b[1].pos || 1e9));
  if (!go.length) return;
  const [rl, ro] = await redis(['HGETALL', LINE], ['HGETALL', LORD]);
  const line = sortLine(rl, ro); let end = line.length ? line[line.length - 1].o : 0;
  const names = await redis(...go.map(([id]) => ['HGET', P + 'index', id]));
  await redis(...go.map(([id, c], i) => ['HSETNX', LINE, id, JSON.stringify({ k: LKIND.test(c.k || '') ? c.k : 'bulk',
    why: c.why || `Moved into the team's line from ${c.byName || 'a member'}\u2019s tab, which was opened before an update`, name: (jparse(names[i]) || {}).businessName || '', by: c.by || '', byName: c.byName || '', at: c.qat || c.at || now(), o: ++end, old: c.cid })]));
}
/** Everything the scan line screen needs, in one read. */
async function lineState() {
  const [cl] = await redis(['HGETALL', P + 'scanclaims']);
  const claims = await freshClaims(cl); // may put stopped scans back first
  const oldQ = Object.entries(claims).filter(([, c]) => c && c.state === 'queued');
  if (oldQ.length) { try { await adoptOld(oldQ); } catch (e) { /* next read */ } }
  const [rl, ro, ap, wk] = await redis(['HGETALL', LINE], ['HGETALL', LORD], ['GET', P + 'autopause'], ['HGETALL', WORKERS]);
  const workers = [], gone = [];
  Object.entries(pairs(wk, true)).forEach(([cid, w]) => { if (w && w.at > Date.now() - 3 * 60000) workers.push(Object.assign({ cid }, w)); else gone.push(cid); });
  if (gone.length) { try { await redis(['HDEL', WORKERS, ...gone]); } catch (e) { /* tidy-up only */ } }
  return { line: sortLine(rl, ro).map((x, i) => Object.assign(x, { pos: i + 1 })), claims, autoPause: jparse(ap) || null, workers, cap: SCAN_MAX() };
}
/**
 * Scan claims and the scan line without anybody else's private audits: to everybody but its owner a
 * private audit waiting or scanning is simply not there (it still takes its place in the team's scan
 * capacity, so another scan may wait for a free slot, as it would for any scan).
 */
const hiddenFrom = (me, priv) => (id) => id in priv && normEmail(priv[id]) !== normEmail(me.email);
function redactClaims(claims, me, priv) {
  const hidden = hiddenFrom(me, priv); const out = {};
  Object.entries(claims || {}).forEach(([id, c]) => { if (!hidden(id)) out[id] = c; });
  return out;
}
function redactLine(st, me, priv) {
  const hidden = hiddenFrom(me, priv);
  return Object.assign({}, st, { line: (st.line || []).filter((x) => x && !hidden(x.id)).map((x, i) => Object.assign({}, x, { pos: i + 1 })), claims: redactClaims(st.claims, me, priv) });
}
async function log(siteId, me, type, text, extra = {}) {
  const e = { id: newId(6), at: now(), by: me.email, byName: me.name, type, text, ...extra };
  await redis(['LPUSH', P + 'act:' + siteId, JSON.stringify(e)], ['LTRIM', P + 'act:' + siteId, 0, 299],
    // Same entry in the member's own list, so "what did this person work on" is one read instead of one per website
    ['LPUSH', P + 'uact:' + me.email, JSON.stringify(Object.assign({ siteKey: siteId, siteName: extra.siteName || '' }, e))], ['LTRIM', P + 'uact:' + me.email, 0, 299]);
}
const notify = (email, n) => notifyUser(email, n);

// ---------------------------------------------------------------------------
// FALSE ALARMS — a bug report against a check, not a cleanup list.
//
// Somebody marks an audit item False alarm because the check got it wrong. That is the most useful
// signal the app produces about itself, and it used to land in an admin-only list the reporter
// never saw again. So: the admins triage it through the statuses below, every move is told to the
// person who raised it with the reason in plain words, and the whole exchange is written onto the
// audit item itself, where anybody looking at it will actually read it.
// ---------------------------------------------------------------------------
const FA_STATUS = ['new', 'checking', 'adjusted', 'true', 'wont', 'notfa'];
const FA_LABEL = { new: 'New', checking: 'Checking', adjusted: 'Audit Adjusted', true: 'True False Alarm', wont: "Won't change", notfa: 'Not a false alarm' };
// The first version of this list was new / ongoing / done / skip. Records written then are read
// through this, so nothing in the queue has to be migrated or thrown away.
const FA_OLD = { ongoing: 'checking', done: 'adjusted', skip: 'wont' };
const faStatus = (s) => { const v = FA_OLD[s] || s; return FA_STATUS.includes(v) ? v : 'new'; };

/** Write a line onto the audit item's own comment thread, from a person, without notifying anyone. */
async function itemComment(siteId, actor, findingId, findingNum, text) {
  if (!siteId || !findingId) return null;
  const c = { id: newId(8), siteId, target: findingId, findingNum: findingNum || null, by: actor.email, byName: actor.name,
    text: String(text || '').slice(0, 3000), images: [], mentions: [], replyTo: null, createdAt: now(), fromFalseAlarm: true };
  await redis(['HSET', P + 'cmt:' + siteId, c.id, JSON.stringify(c)]);
  return c;
}

/**
 * Tell the people who care that a false alarm moved, and put it on the audit item.
 * Going down: the admins triaged it → the reporter hears. Going up: the reporter answered → the
 * admins hear. Either way the audit item carries the text, so it is not buried in a queue.
 */
/** Put the audit item back to Open after a false alarm turns out to have been a real finding. */
async function faReopen(me, rec, note) {
  const l = await loadSite(rec.siteId); if (!l) return;
  const f = (l.site.findings || []).find((x) => x.id === rec.findingId);
  if (!f || f.status !== 'false') return;
  await redis(['HSET', P + 'fstate:' + rec.siteId, f.id, JSON.stringify({ status: 'open', assignee: f.assignee, updatedAt: now(), updatedBy: me.email })]);
  await log(rec.siteId, me, 'item-status', `reopened #${f.num} — not a false alarm after all${note ? ` (${note.slice(0, 120)})` : ''}`, { findingId: f.id, findingNum: f.num, siteName: l.site.businessName || l.site.siteId });
  await saveIndex(rec.siteId);
}

async function faTell(req, me, rec, ev) {
  const users = await listUsers();
  const reporter = normEmail(rec.markedBy || '');
  const byMe = normEmail(me.email);
  const label = FA_LABEL[rec.status] || rec.status;
  const line = ev.kind === 'status'
    ? `**False alarm → ${label}**${ev.note ? ` — ${ev.note}` : ''}`
    : `**On the false alarm report** — ${ev.note}`;
  try {
    await itemComment(rec.siteId, me, rec.findingId, rec.num, line);
    await log(rec.siteId, me, ev.kind === 'status' ? 'fa-status' : 'fa-note',
      ev.kind === 'status' ? `set the false alarm on #${rec.num} to "${label}"${ev.note ? ` (${String(ev.note).slice(0, 120)})` : ''}` : `wrote on the false alarm report for #${rec.num}`,
      { findingId: rec.findingId, findingNum: rec.num, siteName: rec.siteName || rec.siteRef || '' });
    await saveIndex(rec.siteId);
  } catch (e) { /* the notice matters more than the copy */ }

  // Everyone in the conversation except whoever just spoke.
  const tell = new Set();
  if (reporter && reporter !== byMe) tell.add(reporter);
  (rec.comments || []).forEach((c) => { const e = normEmail(c.by); if (e && e !== byMe) tell.add(e); });
  if (reporter === byMe) users.filter((u) => u.role === 'admin' && u.status === 'active' && normEmail(u.email) !== byMe).forEach((u) => tell.add(normEmail(u.email)));
  const siteName = rec.siteName || rec.siteRef || '';
  const link = `${appUrl(req)}/#/site/${rec.siteId}/item/${rec.num || ''}`;
  for (const email of tell) {
    await notify(email, { by: me.email, byName: me.name, siteId: rec.siteId, siteName, findingNum: rec.num || null,
      kind: ev.kind === 'status' ? 'fa-status' : 'fa-note', faStatus: rec.status, faLabel: label,
      text: ev.kind === 'status' ? `${label}${ev.note ? ' · ' + ev.note : ''} · ${String(rec.message || '').slice(0, 120)}` : String(ev.note || '').slice(0, 200) });
  }
  // The verdict on your own report is worth an email; a passing note is not — and not at all if
  // this person has switched false alarm emails off in Your account.
  if (ev.kind === 'status' && reporter && reporter !== byMe && await wantsEmail(reporter, 'fa-status')) {
    await sendEmail(reporter, `Your false alarm report is now "${label}" — ${siteName} #${rec.num || ''}`,
      emailShell(`Your report: ${esc(label)}`, `<p style="color:#5d6572">${esc(siteName)} · item #${esc(String(rec.num || ''))}</p>
        <blockquote style="border-left:3px solid #2563eb;margin:0;padding:8px 12px;background:#f1f3f6">${esc(String(rec.message || ''))}</blockquote>
        ${ev.note ? `<p><b>${esc(me.name)}:</b> ${esc(ev.note)}</p>` : ''}
        <p><a href="${link}" style="display:inline-block;background:#2563eb;color:#fff;padding:9px 14px;border-radius:8px;text-decoration:none">Open in Duda Site Auditor</a></p>`)).catch(() => {});
  }
}
/** The record of removed audits is a keepsake, not a backup: keep the newest 400 and let the rest go. */
async function trimRemoved() {
  try {
    const [all] = await redis(['HGETALL', P + 'removed']);
    const rows = Object.entries(pairs(all, true));
    if (rows.length <= 400) return;
    const drop = rows.sort((a, c) => String(c[1].removedAt || '').localeCompare(String(a[1].removedAt || ''))).slice(400).map((x) => x[0]);
    if (drop.length) await redis(['HDEL', P + 'removed', ...drop]);
  } catch (e) { /* tidy-up only */ }
}
/** Small per-person counters, so admins can see who closed what (and spot odd patterns). */
async function bump(email, field, by = 1) {
  if (!email || !field) return;
  try { await redis(['HINCRBY', P + 'stat:' + email, field, by]); } catch (e) { /* counters are best-effort */ }
}

async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  const me = await requireUser(req, res);
  if (!me) return;
  try {
    if (req.method === 'GET') {
      const op = req.query.op || 'list';
      if (op === 'list') {
        // Scan claims (who has a website queued or scanning) ride along with every poll; the list is tiny
        if (req.query.since) { const [v, cl] = await redis(['GET', P + 'ver:index'], ['HGETALL', P + 'scanclaims']); if (String(v || 0) === String(req.query.since)) return res.status(200).json({ unchanged: true, ver: String(v || 0), claims: redactClaims(await freshClaims(cl), me, await privateIds()), build: buildId() }); }
        const [idx, v, cl, fx, jc, exr] = await redis(['HGETALL', P + 'index'], ['GET', P + 'ver:index'], ['HGETALL', P + 'scanclaims'], ['HGETALL', P + 'fixedchecks'], ['HGETALL', P + 'jag:cards'], ['GET', P + 'exsets']);
        const exv = (jparse(exr) || {}).v || 0;
        // Checks that were corrected after somebody reported them: a website scanned before one of
        // these is carrying items the corrected check would no longer raise, and says so on its page.
        // Narrowed here, not in the page: somebody who may only see their own websites is never
        // sent the others, whatever the browser asks for.
        let sites = Object.values(pairs(idx, true));
        // Summaries written before must-fix and design polish were counted apart are brought up to
        // date a few at a time (each is one website read), so the list is right within a load or two.
        // …and so are those counted before the exception sets last changed.
        const old = sites.filter((x) => x && x.id && (!x.counts || x.counts.lt === undefined || (x.exv || 0) !== exv || x.sv !== 4)).slice(0, 40);
        if (old.length) {
          const fresh = await Promise.all(old.map((x) => saveIndex(x.id).catch(() => null)));
          const byId = new Map(fresh.filter(Boolean).map((x) => [x.id, x]));
          sites = sites.map((x) => byId.get(x.id) || x);
        }
        // A website on the Jaguars board (waiting, being fixed or under review) is worked from Tasks, so
        // the Audits list leaves it out; it comes back here once it is complete.
        const board = {};
        Object.values(pairs(jc, true)).forEach((c) => { if (c && c.auditId && ['queued', 'progress', 'review'].includes(c.state)) board[c.auditId] = { state: c.state, by: c.by || '', byName: c.byName || '' }; });
        sites = sites.map((x) => (x && board[x.id] ? Object.assign({}, x, { board: board[x.id] }) : x));
        const seeAll = await can(me, 'site.viewall');
        if (!seeAll) {
          const mine = normEmail(me.email);
          sites = sites.filter((x) => [].concat(x.people || [], x.assignee || [], x.addedBy || [], (x.watch || []).map((w) => w.e)).some((e) => normEmail(e) === mine));
        }
        // This person's own private audits (nobody else's, whatever their role).
        const [pidx] = await redis(['HGETALL', P + 'pindex']);
        const myPriv = Object.values(pairs(pidx, true)).filter((x) => x && x.id && normEmail(x.priv) === normEmail(me.email));
        sites = sites.filter((x) => !x.priv).concat(myPriv);
        return res.status(200).json({ mode: 'kv', sites, scoped: !seeAll, ver: String(v || 0), claims: redactClaims(await freshClaims(cl), me, await privateIds()), fixedChecks: pairs(fx, true), build: buildId() });
      }
      // Who is scanning or waiting where, and whether auto audits are paused: polled while scans are on.
      if (op === 'claims') {
        const [cl, ap] = await redis(['HGETALL', P + 'scanclaims'], ['GET', P + 'autopause']);
        return res.status(200).json({ claims: redactClaims(await freshClaims(cl), me, await privateIds()), autoPause: jparse(ap) || null });
      }
      // The team's scan line: what is waiting (in order), what is scanning where, and which tabs can scan.
      // Somebody else's private audit is not in it at all.
      if (op === 'line') return res.status(200).json(redactLine(await lineState(), me, await privateIds()));
      // Requests from other people to change this tab's scan line (move to the front, remove): read once.
      if (op === 'lineask') {
        const cid = String(req.query.cid || '').slice(0, 40); if (!cid) return res.status(200).json({ asks: [] });
        const [raw] = await redis(['HGETALL', P + 'lineask:' + cid]);
        const asks = Object.entries(pairs(raw, true)).map(([id, a]) => Object.assign({ id }, a));
        if (asks.length) await redis(['DEL', P + 'lineask:' + cid]);
        return res.status(200).json({ asks });
      }
      // Saved filters ("views"): the person's own, and the ones shared with the team.
      if (op === 'views') {
        const [raw] = await redis(['HGETALL', P + 'views']);
        const mine = normEmail(me.email);
        const views = Object.values(pairs(raw, true)).filter((v) => v && v.id && (v.shared || normEmail(v.owner) === mine)).sort((a, b) => String(a.at).localeCompare(String(b.at)));
        return res.status(200).json({ views });
      }
      // Copy documents (vs Docs): the list, and a document itself to download.
      if (op === 'docs' || op === 'docFile') {
        const [raw] = await redis(['GET', P + 'site:' + req.query.id]);
        const site = unpackJSON(raw);
        if (!site || !(await canSeeSite(me, site))) return res.status(404).json({ error: 'Not found' });
        const [lr] = await redis(['GET', DOCS(req.query.id)]);
        const list = unpackJSON(lr) || [];
        if (op === 'docs') return res.status(200).json({ docs: list });
        const d = list.find((x) => x.id === req.query.doc);
        if (!d) return res.status(404).json({ error: 'That document is not on this audit any more.' });
        const parts = await redis(...Array.from({ length: d.chunks }, (_, i) => ['GET', DOCF(d.id, i)]));
        if (parts.some((x) => !x)) return res.status(404).json({ error: 'The file could not be read back.' });
        const buf = Buffer.concat(parts.map((x) => Buffer.from(x, 'base64')));
        res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document');
        res.setHeader('Content-Disposition', `attachment; filename="${String(d.name).replace(/[^\w .()&-]+/g, '_')}"`);
        return res.status(200).end(buf);
      }
      // One scan's report (see saveScan): every item that scan found.
      if (op === 'scanReport') {
        const l = await loadSite(req.query.id);
        if (!l || !(await canSeeSite(me, l.site))) return res.status(404).json({ error: 'Not found' });
        if (!/^[\w-]{4,20}$/.test(String(req.query.rep || ''))) return res.status(400).json({ error: 'Unknown report' });
        const [raw] = await redis(['GET', P + 'scanrep:' + req.query.id + ':' + req.query.rep]);
        const rep = unpackJSON(raw);
        if (!rep) return res.status(404).json({ error: 'This scan\'s details are no longer kept.' });
        return res.status(200).json(rep);
      }
      if (op === 'site') {
        if (req.query.since) { const [v, cr] = await redis(['GET', P + 'ver:s:' + req.query.id], ['HGET', P + 'scanclaims', req.query.id]); if (String(v || 0) === String(req.query.since)) return res.status(200).json({ unchanged: true, ver: String(v || 0), claim: liveClaim(cr) }); }
        const l = await loadSite(req.query.id);
        if (!l) return res.status(404).json({ error: 'Not found' });
        // A website somebody has never worked on is not theirs to open by guessing the address.
        if (!(await canSeeSite(me, l.site))) return res.status(404).json({ error: 'Not found' });
        // Proof pictures taken of its items (only what they are; the pictures load on their own).
        const [proofs] = await redis(['HGETALL', P + 'proofs:' + req.query.id]);
        const pm = pairs(proofs, true); const old = Date.now() - 180 * 86400000;
        (l.site.findings || []).forEach((f) => { const x = pm[f.id]; if (x && x.at && Date.parse(x.at) > old) f.proof = x; });
        const [act] = await redis(['LRANGE', P + 'act:' + req.query.id, 0, 299]);
        l.site.comments = l.comments.sort((a, b) => a.createdAt.localeCompare(b.createdAt));
        l.site.activity = (act || []).map((x) => jparse(x)).filter(Boolean);
        const [sv] = await redis(['GET', P + 'ver:s:' + req.query.id]);
        l.site.ver = String(sv || 0);
        const [cr] = await redis(['HGET', P + 'scanclaims', req.query.id]);
        l.site.claim = liveClaim(cr);
        // Business Info as of every scan that saw it change, and the values it used to carry.
        const hist = await biHistory(l.site.siteId);
        l.site.biHistory = hist;
        l.site.retired = retiredFrom(hist, biShape(l.site.truth));
        // The reverse of an approval going official: one made for a value that has SINCE stopped
        // being official is now approving last year's details. Say so rather than quietly obeying it.
        const retiredOf = { phone: 'phones', email: 'emails', name: 'names' };
        // What the team already knows about the values these items flag.
        try {
          const cc = await crossCheck(l.site.findings, l.site.siteId);
          (l.site.findings || []).forEach((f) => { const k = cc.byFinding[f.id]; if (k && (k.comments.length || k.falseAlarms.length)) f.known = k; });
          // How many comments were searched, so "not mentioned in any comment" can say out of how many.
          l.site.ccSearched = cc.searched || 0;
        } catch (e) { /* context is a bonus */ }
        // A false alarm reported on THIS item: its status and the admins' verdict ride along, so
        // whoever raised it can follow it from the item itself rather than going hunting.
        try {
          const keys = (l.site.findings || []).map((f) => req.query.id + ':' + f.id);
          if (keys.length) {
            const [recs] = await redis(['HMGET', P + 'fa', ...keys]);
            (l.site.findings || []).forEach((f, k) => {
              const r = jparse((recs || [])[k]); if (!r) return;
              f.report = { key: r.key, status: faStatus(r.status), reason: r.reason || '', by: r.markedBy || '', byName: r.markedByName || '', at: r.markedAt || '',
                active: r.active !== false, verdict: r.verdict || null, notes: (r.comments || []).length, history: (r.history || []).slice(-6) };
            });
          }
        } catch (e) { /* likewise */ }
        (l.site.allow || []).forEach((a) => {
          const list = l.site.retired[retiredOf[a.type]] || [];
          const norm = (v) => (a.type === 'phone' ? String(v).replace(/\D/g, '').slice(-10) : String(v).trim().toLowerCase());
          const hit = list.find((r) => norm(r.value) === norm(a.value));
          if (hit) a.stale = hit.since;
        });
        return res.status(200).json(l.site);
      }
      if (op === 'stats') {
        // Who closed what: counters per person (admins see everyone, members see their own)
        const all = await listUsers();
        const who = (await can(me, 'members.manage')) ? all.filter((u) => u.status !== 'rejected') : all.filter((u) => u.email === me.email);
        const rows = await redis(...who.map((u) => ['HGETALL', P + 'stat:' + u.email]));
        const [idx] = await redis(['HGETALL', P + 'index']);
        const sites = Object.values(pairs(idx, true));
        return res.status(200).json({ rows: who.map((u, k) => {
          const c = pairs(rows[k]);
          const mine = sites.filter((s) => s.assignee === u.email);
          return { email: u.email, name: u.name, status: u.status,
            assigned: mine.length, complete: mine.filter((s) => s.status === 'Complete').length,
            sitesComplete: Number(c.sitesComplete) || 0, itemsDone: Number(c.itemsDone) || 0, itemsFalse: Number(c.itemsFalse) || 0,
            itemsHold: Number(c.itemsHold) || 0, itemsClarify: Number(c.itemsClarify) || 0, itemsReopen: Number(c.itemsReopen) || 0 };
        }) });
      }
      if (op === 'removed') {
        // Audits that were taken off the list: what it was, who removed it, when and why.
        const [all] = await redis(['HGETALL', P + 'removed']);
        let rows = Object.values(pairs(all, true)).filter((x) => !x.priv || normEmail(x.priv) === normEmail(me.email));
        if (!(await can(me, 'activity.view'))) rows = rows.filter((x) => x.removedBy === me.email || x.addedBy === me.email || x.assignee === me.email);
        rows.sort((a, c) => String(c.removedAt || '').localeCompare(String(a.removedAt || '')));
        return res.status(200).json({ rows: rows.slice(0, 400) });
      }
      if (op === 'gactivity') {
        if (await denyUnless(res, me, 'activity.view', 'Your role does not allow seeing the activity log.')) return;
        const [list] = await redis(['LRANGE', P + 'gact', 0, 999]);
        const priv = await privateIds();
        return res.status(200).json({ items: (list || []).map((x) => jparse(x)).filter((e) => e && !(e.siteId && e.siteId in priv)) });
      }
      if (op === 'userActivity') {
        // Everything one member did (newest first), plus the websites they touched most recently
        const email = String(req.query.email || '').toLowerCase().trim();
        if (!email) return res.status(400).json({ error: 'email required' });
        const [idx, g, own, rem] = await redis(['HGETALL', P + 'index'], ['LRANGE', P + 'gact', 0, 999], ['LRANGE', P + 'uact:' + email, 0, 299], ['HGETALL', P + 'removed']);
        const sites = Object.values(pairs(idx, true));
        const byId = new Map(sites.map((x) => [x.id, x]));
        // A website that is no longer on the Audits list still has a name: take it from the removed record.
        const gone = new Map(Object.entries(pairs(rem, true)).map(([id, x]) => [id, x]));
        const items = []; const seenIds = new Set();
        // A private audit is nobody's business but its owner's: left out of everyone's activity (theirs included, it is no team work).
        const priv = await privateIds();
        (own || []).forEach((raw) => {
          const e = jparse(raw); if (!e || (e.siteKey && e.siteKey in priv)) return; seenIds.add(e.id);
          const x = byId.get(e.siteKey); const r = x ? null : gone.get(e.siteKey);
          items.push(Object.assign(e, { siteName: x ? x.businessName || x.siteId : (r ? r.businessName || r.siteId : e.siteName || 'No longer on the Audits list'),
            siteStatus: x ? x.status : '', removedSite: x ? false : true, removedInfo: r || null }));
        });
        if ((own || []).length < 300) {
          // Older history (from before per-member lists existed): look through the 40 most recently updated websites only
          const recentSites = sites.sort((a, c) => String(c.updatedAt || '').localeCompare(String(a.updatedAt || ''))).slice(0, 40);
          const lists = recentSites.length ? await redis(...recentSites.map((x) => ['LRANGE', P + 'act:' + x.id, 0, 299])) : [];
          recentSites.forEach((x, k) => (lists[k] || []).forEach((raw) => {
            const e = jparse(raw); if (!e || e.by !== email || seenIds.has(e.id)) return;
            seenIds.add(e.id); items.push(Object.assign(e, { siteKey: x.id, siteName: x.businessName || x.siteId, siteStatus: x.status }));
          }));
        }
        (g || []).forEach((raw) => { const e = jparse(raw); if (e && e.by === email && e.type === 'site-delete') items.push(Object.assign(e, { global: true, siteKey: '', siteName: e.siteRef || e.name || '' })); });
        items.sort((a, c) => String(c.at).localeCompare(String(a.at)));
        const recent = []; const seenSites = new Set();
        items.forEach((e) => { if (e.siteKey && !e.global && !seenSites.has(e.siteKey) && recent.length < 5) { seenSites.add(e.siteKey); recent.push({ siteKey: e.siteKey, siteName: e.siteName, siteStatus: e.siteStatus, at: e.at, text: e.text, findingNum: e.findingNum || null, type: e.type, removedSite: !!e.removedSite, removedInfo: e.removedInfo || null }); } });
        const counts = { items: items.filter((e) => e.type === 'item-status').length, comments: items.filter((e) => /comment|reply/.test(e.type) && e.type !== 'comment-delete').length, scans: items.filter((e) => e.type === 'scan-start').length, sites: seenSites.size };
        const lastItem = items.find((e) => e.findingNum && !e.global && /^item-|comment|reply/.test(e.type) && e.type !== 'comment-delete') || null;
        return res.status(200).json({ items: items.slice(0, 150), recent, counts, lastItem });
      }
      if (op === 'falseAlarms') {
        // Admins triage everything; everybody else follows the reports they raised themselves.
        const [all] = await redis(['HGETALL', P + 'fa']);
        let items = Object.values(pairs(all, true)).sort((a, c) => String(c.markedAt || c.createdAt).localeCompare(String(a.markedAt || a.createdAt)));
        items.forEach((i) => { i.status = faStatus(i.status); });
        const seeAll = await can(me, 'fa.seeall');
        if (!seeAll) items = items.filter((i) => normEmail(i.markedBy || '') === normEmail(me.email));
        return res.status(200).json({ items, mine: !seeAll });
      }
      if (op === 'notifs') {
        const [list, seen] = await redis(['LRANGE', P + 'notif:' + me.email, 0, 49], ['GET', P + 'notifseen:' + me.email]);
        const items = (list || []).map((x) => jparse(x)).filter(Boolean);
        return res.status(200).json({ items, unread: items.filter((n) => !seen || n.at > seen).length });
      }
      return res.status(400).json({ error: 'Unknown op' });
    }

    const b = readBody(req);
    // Somebody only watching a website (they peeked at it from the Jaguars board) can read it and
    // talk on it, but not change it.
    if (!['create', 'comment', 'readNotifs'].includes(b.op) && !(await can(me, 'site.viewall'))) {
      const keys = [b.id, b.siteId].filter((k) => typeof k === 'string' && k);
      if (keys.length) {
        const [got] = await redis(['HMGET', P + 'index', ...keys]);
        if ((got || []).some((raw) => { const x = jparse(raw); return x && peekOnly(me.email, x); })) return res.status(403).json({ error: 'You are only watching this website (read-only).' });
      }
    }
    // A private audit: nothing about it can be read or changed by anybody but its owner.
    {
      const keys = [b.id, b.siteId].filter((k) => typeof k === 'string' && k);
      if (keys.length) {
        const [got] = await redis(['HMGET', P + 'pindex', ...keys]);
        if ((got || []).some((raw) => { const x = jparse(raw); return x && x.priv && normEmail(x.priv) !== normEmail(me.email); })) return res.status(404).json({ error: 'Not found' });
      }
    }
    switch (b.op) {
      // A website OUTSIDE the agency's Duda account, from its address: read as visitors see it.
      case 'createOutside': {
        if (await denyUnless(res, me, 'site.add', 'Your role does not allow adding websites.')) return;
        let u;
        try { u = new URL(/^https?:\/\//i.test(String(b.url || '').trim()) ? String(b.url).trim() : 'https://' + String(b.url || '').trim()); } catch (e) { return res.status(400).json({ error: 'That is not a website address.' }); }
        const domain = u.hostname.toLowerCase();
        if (!/^[a-z0-9-]+(\.[a-z0-9-]+)+$/.test(domain) || /^(localhost|\d+\.\d+\.\d+\.\d+)$/.test(domain)) return res.status(400).json({ error: 'That is not a website address.' });
        if (/(^|\.)(multiscreensite\.com|responsivesiteeditor\.com|dudaone\.com|duda\.co)$/.test(domain)) return res.status(400).json({ error: 'That is a Duda editor address: paste the site ID or editor link instead.' });
        const base = domain.replace(/^www\./, '');
        const priv = PRIVATE_FOR().includes(normEmail(me.email)) ? me.email : '';
        // The same website twice: in the team list, or (private) in this person's own.
        const [idx, pidx] = await redis(['HGETALL', P + 'index'], ['HGETALL', P + 'pindex']);
        const mineP = Object.values(pairs(pidx, true)).filter((x) => x && normEmail(x.priv) === normEmail(me.email));
        const dup = Object.values(pairs(idx, true)).concat(mineP).find((x) => x && x.outside && String(x.domain || '').replace(/^www\./, '') === base);
        if (dup) return res.status(409).json({ error: 'Already in the list', id: dup.id });
        const id = newId(8);
        const site = { id, siteId: 'ext-' + newId(10).toLowerCase().replace(/[^a-z0-9]/g, 'x'), outside: true, domain, url: `https://${domain}/`, host: domain, editorUrl: '',
          businessName: '', assignee: priv ? me.email : b.assignee || '', status: 'Not started', addedBy: me.email, addedByName: me.name, createdAt: now(), updatedAt: now(),
          findings: [], scan: { state: 'idle' }, people: [...new Set([me.email, priv ? '' : b.assignee].filter(Boolean))], ...(priv ? { priv: me.email } : {}) };
        // Its pages are read on this domain only (the page reader refuses any other for this website).
        await redis(['SET', P + 'site:' + id, packJSON(site)], ['SET', P + 'livedom:' + site.siteId, domain]);
        await log(id, me, 'site', `added this website (outside our Duda: ${domain})${priv ? ' · private' : ''}`);
        if (!priv) await globalLog(me, 'site-add', `added the outside website ${domain}`, { siteId: id, siteRef: domain });
        return res.status(200).json(await saveIndex(id));
      }
      // The business details of an outside website: what the scan detected (kept as the details until a
      // person confirms them), and the details a person checked, edited or added (then kept as they are).
      case 'bizSave': {
        const [raw] = await redis(['GET', P + 'site:' + b.id]);
        const site = unpackJSON(raw); if (!site || !site.outside) return res.status(404).json({ error: 'Not found' });
        const clip = (v, n) => String(v || '').trim().slice(0, n);
        const tidy = (x) => {
          x = x || {};
          const phones = [...new Set([].concat(x.phones || []).map((p) => String(p).replace(/\D/g, '').replace(/^1(?=\d{10}$)/, '')).filter((p) => p.length === 10))].slice(0, 6);
          const emails = [...new Set([].concat(x.emails || []).map((e) => clip(e, 120).toLowerCase()).filter((e) => /^[^@\s]+@[^@\s]+\.[a-z]{2,}$/.test(e)))].slice(0, 6);
          const a = x.address || {};
          const address = a && (a.street || a.city || a.zip) ? { street: clip(a.street, 160), city: clip(a.city, 80), region: clip(a.region, 40), zip: clip(a.zip, 12) } : null;
          const socials = {}; Object.entries(x.socials || {}).forEach(([n, l]) => { const k = clip(n, 30).toLowerCase(); const v = [].concat(l || []).map((u) => clip(u, 300)).filter((u) => /^https?:\/\//i.test(u)).slice(0, 4); if (k && v.length) socials[k] = v; });
          return { name: clip(x.name, 160), phones, emails, address, socials };
        };
        if (b.detected) {
          const d = b.detected;
          site.bizDetected = Object.assign(tidy(d.merged), { at: now(), from: d.merged && d.merged.from ? d.merged.from : {}, conflicts: [].concat(d.merged && d.merged.conflicts || []).slice(0, 20).map((c) => ({ field: clip(c.field, 40), footer: clip(c.footer, 300), schema: clip(c.schema, 300) })),
            sources: Object.fromEntries(['footer', 'schema', 'page'].map((k) => [k, d[k] ? tidy(d[k]) : null])), pages: [].concat(d.pages || []).slice(0, 4).map((x) => clip(x, 200)) });
          // Not confirmed by a person yet: the detected details are the details.
          if (!(site.biz && site.biz.confirmedAt)) site.biz = Object.assign(tidy(d.merged), { detected: true });
        }
        if (b.biz) {
          site.biz = Object.assign(tidy(b.biz), { confirmedBy: me.email, confirmedByName: me.name, confirmedAt: now() });
          if (site.biz.name) site.businessName = site.biz.name;
          await log(b.id, me, 'biz', 'checked and saved the business details' + (b.note ? ' · ' + clip(b.note, 200) : ''));
        }
        site.updatedAt = now();
        await redis(['SET', P + 'site:' + b.id, packJSON(site)]);
        return res.status(200).json({ biz: site.biz, bizDetected: site.bizDetected || null, summary: await saveIndex(b.id) });
      }
      case 'create': {
        if (await denyUnless(res, me, 'site.add', 'Your role does not allow adding websites.')) return;
        if (!b.siteId || !/^[A-Za-z0-9_-]{4,}$/.test(b.siteId)) return res.status(400).json({ error: 'Bad site id' });
        const [idx] = await redis(['HGETALL', P + 'index']);
        const dup = Object.values(pairs(idx, true)).find((s) => s.siteId === b.siteId);
        if (dup) return res.status(409).json({ error: 'Already in the list', id: dup.id });
        const site = { id: newId(8), siteId: b.siteId, host: b.host, editorUrl: b.editorUrl, businessName: '', assignee: b.assignee || '', status: 'Not started', addedBy: me.email, addedByName: me.name, createdAt: now(), updatedAt: now(), findings: [], scan: { state: 'queued' } };
        // Everyone this website has passed through. A dev who had it first keeps seeing it after it
        // moves to QA and then to the project manager — that is the whole point of the list.
        site.people = [...new Set([me.email, b.assignee].filter(Boolean))];
        await redis(['SET', P + 'site:' + site.id, packJSON(site)]);
        await log(site.id, me, 'site', 'added this website');
        await globalLog(me, 'site-add', `added the website ${b.siteId}`, { siteId: site.id, siteRef: b.siteId, editorUrl: b.editorUrl });
        // A website sent for audit should arrive with its enquiries already there. If it is live,
        // its history is queued now; if it is not published yet, the PUBLISH webhook queues it the
        // day it goes live, so by the time anyone onboards the customer the data is waiting.
        enqueue([b.siteId], 'audit').catch(() => {});
        // Already read by the auto audit? What it found on the live website arrives as audit items,
        // dated, so QA starts from it instead of finding it again.
        try {
          const w = await import('./_watch.js');
          const [cw] = await redis(['GET', w.WKEY(b.siteId)]);
          const r = jparse(cw);
          if (r && (r.issues || []).length) await w.syncAudit(site.id, r);
        } catch (e) { /* the audit is made either way */ }
        return res.status(200).json(await saveIndex(site.id));
      }
      case 'scanState': {
        const [raw] = await redis(['GET', P + 'site:' + b.id]);
        const site = unpackJSON(raw); if (!site) return res.status(404).json({ error: 'Not found' });
        const wasScanned = !!(site.scan && site.scan.finishedAt);
        // Before every scan somebody starts (first scan and rescans; not the automatic ones), a backup of
        // the website in Duda, so the website as it was can be restored from Site History. One made in
        // the last 30 minutes is enough (Duda keeps only 50 per website). A failed backup is reported,
        // never a reason not to scan. Older tabs that do not say `backup` keep the old rule: first scan only.
        let backup = null;
        const recent = (site.backups || []).some((x) => x.ok && Date.now() - Date.parse(x.at) < 30 * 60000);
        const wanted = b.backup === undefined ? !wasScanned && !(site.backups || []).some((x) => x.auto) : !!b.backup;
        // An outside website is not in our Duda account: nothing to back up there.
        if (b.scan && b.scan.state === 'scanning' && wanted && !recent && site.siteId && !site.outside) {
          const taken = new Set((site.backups || []).map((x) => x.name));
          backup = await createBackup(site.siteId, me, b.stamp, taken);
          site.backups = [{ name: backup.name, at: now(), by: me.email, byName: me.name, auto: true, ok: backup.ok, error: backup.error || '' }].concat(site.backups || []).slice(0, 20);
        }
        site.scan = Object.assign({}, site.scan, b.scan || {}); site.updatedAt = now();
        if (b.scan && b.scan.state === 'scanning') { site.scan.startedBy = me.email; site.scan.startedByName = me.name; }
        await redis(['SET', P + 'site:' + b.id, packJSON(site)]);
        if (backup) await log(b.id, me, 'backup', backup.ok ? `backed up the website in Duda before the ${wasScanned ? 'rescan' : 'audit'}: ${backup.name}` : `tried to back up the website in Duda before the ${wasScanned ? 'rescan' : 'audit'}, but it failed — ${backup.error}`);
        if (b.scan && b.scan.state === 'scanning') await log(b.id, me, 'scan-start', b.upd ? 'applied the check updates (only the changed checks, no full rescan)' : wasScanned ? 'clicked Rescan (started a rescan)' : 'started the first scan');
        if (b.scan && b.scan.state === 'failed') await log(b.id, me, 'scan', 'scan failed: ' + String(b.scan.error || '').slice(0, 120));
        return res.status(200).json(Object.assign(await saveIndex(b.id), backup ? { backup } : {}));
      }
      case 'backup': {
        // "Back up in Duda" on an audit: the same backup, made by hand, at any time.
        if (await denyUnless(res, me, 'site.scan', 'Your role does not allow this.')) return;
        const [raw] = await redis(['GET', P + 'site:' + b.id]);
        const site = unpackJSON(raw); if (!site) return res.status(404).json({ error: 'Not found' });
        // Two backups in the same minute would share a name, which Duda refuses: number the second.
        const taken = new Set((site.backups || []).map((x) => x.name));
        const bk = await createBackup(site.siteId, me, b.stamp, taken);
        // Re-read: the backup can take a while, and the audit may have been saved meanwhile.
        const [raw2] = await redis(['GET', P + 'site:' + b.id]);
        const fresh = unpackJSON(raw2) || site;
        fresh.backups = [{ name: bk.name, at: now(), by: me.email, byName: me.name, auto: false, ok: bk.ok, error: bk.error || '' }].concat(fresh.backups || []).slice(0, 20);
        await redis(['SET', P + 'site:' + b.id, packJSON(fresh)]);
        await log(b.id, me, 'backup', bk.ok ? `backed up the website in Duda: ${bk.name}` : `tried to back up the website in Duda, but it failed — ${bk.error}`);
        if (!bk.ok) return res.status(502).json({ error: bk.error, name: bk.name });
        return res.status(200).json({ ok: true, name: bk.name, backups: fresh.backups });
      }
      case 'checksUpToDate': {
        // "Apply check updates" when nothing on this website is touched by them: the audit is up to date as it is.
        if (await denyUnless(res, me, 'site.scan', 'Your role does not allow running scans.')) return;
        const [raw] = await redis(['GET', P + 'site:' + b.id]);
        const site = unpackJSON(raw); if (!site) return res.status(404).json({ error: 'Not found' });
        site.scan = Object.assign({}, site.scan, { state: 'complete', cv: Math.max(Number((site.scan || {}).cv) || 0, Number(b.cv) || 0), updAt: now(), updBy: me.email });
        site.updatedAt = now();
        await redis(['SET', P + 'site:' + b.id, packJSON(site)]);
        await log(b.id, me, 'scan', 'applied the check updates: nothing on this website needed reading again');
        return res.status(200).json(await saveIndex(b.id));
      }
      case 'saveScan': {
        if (await denyUnless(res, me, 'site.scan', 'Your role does not allow running scans.')) return;
        const [raw, fnum, seqRaw, faddRaw] = await redis(['GET', P + 'site:' + b.id], ['HGETALL', P + 'fnum:' + b.id], ['GET', P + 'seq:' + b.id], ['HGETALL', P + 'fadd:' + b.id]);
        const site = unpackJSON(raw); if (!site) return res.status(404).json({ error: 'Not found' });
        const r = b.result || {};
        const adds = pairs(faddRaw, true); const addW = [];
        // A scan of chosen pages only: what it says about THOSE pages replaces what was known about
        // them; everything else on the website (other pages, and the checks that compare the whole
        // website) is kept exactly as it was.
        const normQ = (x) => '/' + String(x || '/').replace(/^https?:\/\/[^/]+/i, '').replace(/[?#].*$/, '').replace(/^\/+|\/+$/g, '').toLowerCase();
        const partial = Array.isArray(b.partial) && b.partial.length ? new Set(b.partial.map(normQ)) : null;
        const SITE_WIDE = /^(META_TITLE_DUP|META_DESC_DUP|TEXT_OTHER_BUSINESS|FONT_|IMAGE_DUPLICATE|STOCK_EDITORIAL|FAVICON_MISSING|HOMESCREEN_ICON_MISSING|MAILTO_SHARE_NO_TO|LINK_BROKEN_INTERNAL|PAGE_FETCH_ERROR|PAGE_WRONG_CITY)/;
        // robots.txt / sitemap / llms.txt and redirects are read whole on every scan, chosen pages or not.
        const EVERY_SCAN = /^(ROBOTS_|SITEMAP_|LLMS_|REDIRECT_)/;
        const inPartial = (f) => partial && (EVERY_SCAN.test(String(f.code)) || (!SITE_WIDE.test(String(f.code)) && (f.pages && f.pages.length ? f.pages : [f.path || '/']).every((pg) => partial.has(normQ(pg)))));
        // "Apply check updates": only these checks ran. Everything else (other checks, on every page) stays as it was.
        const codes = Array.isArray(b.codes) && b.codes.length ? b.codes.map((c) => String(c).slice(0, 60)).slice(0, 200) : null;
        const codeIn = (f) => !codes || codes.some((x) => (x.endsWith('_') ? String(f.code).startsWith(x) : String(f.code) === x));
        const scanBefore = site.scan ? Object.assign({}, site.scan) : null;
        // How long this scan (or check update) took, start to save, for the scan history and its report.
        const tookMs = Math.max(0, Math.min(Number((r.scan || {}).durationMs) || 0, 86400000));
        if (partial) {
          const old = new Map((site.pages || []).map((pg) => [normQ(pg.path), pg]));
          (r.pages || []).forEach((pg) => old.set(normQ(pg.path), pg));
          r.pages = [...old.values()];
          r.findings = (r.findings || []).filter(inPartial);
          if (r.scan) r.scan.partial = [...partial];
          delete r.fonts; delete r.photos;
        }
        if (codes) {
          r.findings = (r.findings || []).filter(codeIn);
          if (!codes.some((c) => /^FONT_/.test(c))) delete r.fonts;
          if (!codes.some((c) => /^IMAGE_DUPLICATE/.test(c))) delete r.photos;
          // The scan's own record (when, how many pages, how long) stays the full scan's; it notes the update.
          if (r.scan && scanBefore && scanBefore.finishedAt) {
            const keep = Object.assign({}, scanBefore, { state: 'complete', cv: r.scan.cv, updAt: now(), updBy: me.email, updByName: me.name, updMs: tookMs,
              log: [].concat(r.scan.log || []).concat(scanBefore.log || []).slice(0, 40) });
            delete keep.partial; delete keep.error;
            r.scan = keep;
          }
          if (partial && r.scan) delete r.scan.partial;
        }
        // files: what robots.txt, sitemap.xml and llms.txt say; schemaBiz: the business as the home page's schema describes it.
        if (r.files && typeof r.files === 'object' && JSON.stringify(r.files).length > 20000) ['robots', 'llms'].forEach((k) => { if (r.files[k]) delete r.files[k].text; });
        // Every page address the website has had: a page that disappears later and gives 404 needs a redirect.
        site.pastPaths = [...new Set([].concat(site.pastPaths || [], (site.pages || []).map((pg) => pg && pg.path), (r.pages || []).map((pg) => pg && pg.path)).filter((x) => typeof x === 'string' && x.length < 300))].slice(-600);
        ['host', 'editorUrl', 'businessName', 'truth', 'profiles', 'pages', 'scan', 'fonts', 'photos', 'files', 'schemaBiz'].forEach((k) => { if (r[k] !== undefined) site[k] = r[k]; });
        if (site.scan && Array.isArray(site.scan.log)) site.scan.log = site.scan.log.slice(0, 40).map((l) => String(l).slice(0, 300));
        // A rescan replaces what the SCANNER found. An item a person typed in is not the scanner's
        // to withdraw — QA writes those precisely because no scan will ever see them — so they are
        // carried across untouched, statuses and all.
        site.findings = uniqById(site.findings);
        const byHand = (site.findings || []).filter((f) => f && f.manual);
        // Items written by hand and the auto audit's items are the server's to carry: a copy sent back
        // in the scan result is ignored (keeping both doubled them on every save).
        const handIds = new Set(byHand.map((f) => f.id));
        r.findings = uniqById((r.findings || []).filter((f) => f && !f.manual && !handIds.has(f.id)));
        // Everything the website had before this scan, to tell what has gone since.
        const before = (site.findings || []).filter((f) => f && !f.manual);
        site.findings = (r.findings || []).map((f) => { const c = Object.assign({}, f); ['status', 'assignee', 'num', 'comments', 'statusBy', 'statusAt', 'done', 'addAt', 'addX', 'backAt'].forEach((k) => delete c[k]); return c; }).concat(byHand);
        // Stable ID numbers: the same issue keeps its # across rescans; new issues get the next number
        const nums = pairs(fnum); let seq = Number(seqRaw || 0); const add = [];
        const RANK = { critical: 0, outdated: 1, warning: 2, info: 3 };
        site.findings.sort((a, c) => RANK[a.severity] - RANK[c.severity]);
        const [stPrev] = await redis(['HGETALL', P + 'fstate:' + b.id]);
        const prevSt = pairs(stPrev, true);
        const nowIds = new Set(site.findings.map((f) => f.id));

        // ---- the same item at a new address ----
        // An item's ID includes its CSS selector, and selectors count siblings: fix the 2nd of five
        // links and the 3rd, 4th and 5th all get new selectors. Without this they would look like
        // three things fixed plus three new things. Same check, same text found, same page = the
        // same item: it keeps its number, its status and its assignee.
        const loose = (f) => [f.code, f.found || '', f.message, (f.pages && f.pages.length > 1) ? '*' : (f.path || '/')].join('|');
        const vanished = before.filter((f) => !nowIds.has(f.id) && nums[f.id]);
        const movedFrom = {};   // new id -> the old finding it continues
        const taken = new Set();
        site.findings.forEach((f) => {
          if (f.manual || nums[f.id]) return;
          const k = loose(f);
          const old = vanished.find((o) => !taken.has(o.id) && loose(o) === k);
          if (!old) return;
          taken.add(old.id); movedFrom[f.id] = old;
          nums[f.id] = nums[old.id]; add.push(f.id, String(nums[old.id]));
          // The same item at a new address keeps when it was found.
          if (adds[old.id]) addW.push(f.id, JSON.stringify(adds[f.id] = adds[old.id]));
        });
        // A new item: found now.
        const foundAt = now();
        site.findings.forEach((f) => { if (!nums[f.id]) { seq++; nums[f.id] = seq; add.push(f.id, String(seq)); if (!f.manual) addW.push(f.id, JSON.stringify(adds[f.id] = { a: foundAt })); } });

        // ---- items that were there before and are not any more ----
        // Fixing something in the editor and rescanning is the natural way to work, and it should
        // count: the item is closed as Done, kept with its number, and says how it was closed. Before,
        // it simply vanished, so the work left no trace and the counts went down for no visible reason.
        //
        // Only items whose pages were all part of this scan are judged. If a page was not scanned,
        // nothing is known about it, and an item is never closed on a guess.
        const normP = (x) => '/' + String(x || '/').replace(/^https?:\/\/[^/]+/i, '').replace(/[?#].*$/, '').replace(/^\/+|\/+$/g, '').toLowerCase();
        const scanned = new Set((r.pages || []).map((pg) => normP(typeof pg === 'string' ? pg : (pg && (pg.path || pg.url)))));
        const corrected = new Set([].concat(b.corrected || []).map(String));
        const KEEP_GONE_MS = 45 * 86400000;
        const closing = []; let fixedN = 0; let correctedN = 0;
        // 'recheck-gone': closed by a quick recheck of selected items. It is the same claim as a rescan
        // closing it, so if a full scan finds it again it reopens the same way.
        const autoClosed = (st) => st && st.status === 'done' && ['rescan-gone', 'check-corrected', 'recheck-gone', 'retired-page'].includes(st.auto);
        // Checks that could not run this time (the contrast check needs a page browser, which can be
        // busy or switched off): their items stay exactly as they were, never closed as fixed.
        const notChecked = [].concat(b.notChecked || []).filter((x) => x && x.prefix);
        const retiredPages = new Set([].concat(b.retiredPages || []).slice(0, 300).map((x) => normP(String(x || ''))));
        // A scan of chosen pages leaves everything outside them alone.
        if (partial) notChecked.push({ prefix: '', pages: '*', unless: true });
        const keptAsIs = new Set();
        const skipped = (f) => (partial && !inPartial(f)) || !codeIn(f) || notChecked.some((x) => !x.unless && String(f.code).startsWith(x.prefix) && (x.pages === '*' || (f.pages && f.pages.length ? f.pages : [f.path || '/']).some((pg) => [].concat(x.pages || []).includes(pg))));
        before.forEach((f) => {
          if (nowIds.has(f.id) || taken.has(f.id)) return;
          if (!f.gone && skipped(f)) { site.findings.push(f); nowIds.add(f.id); keptAsIs.add(f.id); return; }
          // Already closed by this mechanism on an earlier scan: carried along until it ages out.
          if (f.gone) { if (Date.now() - Date.parse(f.gone.at) < KEEP_GONE_MS) site.findings.push(f); return; }
          const where = (f.pages && f.pages.length ? f.pages : [f.path || '/']).map(normP);
          if (!where.every((x) => scanned.has(x))) return;
          // Every page it was on now redirects: closed as "retired page", not as fixed.
          const why = corrected.has(String(f.code)) ? 'check-corrected' : where.every((x) => retiredPages.has(x)) ? 'retired-page' : 'gone';
          const carried = Object.assign({}, f, { gone: { at: now(), by: me.email, byName: me.name, why } });
          ['status', 'assignee', 'num', 'comments', 'statusBy', 'statusAt', 'done', 'auto'].forEach((k) => delete carried[k]);
          site.findings.push(carried);
          const cur = prevSt[f.id] || {};
          // A decision somebody already made stands. Only items still open are closed.
          if (cur.status === 'done' || cur.status === 'false') return;
          closing.push(f.id, JSON.stringify(Object.assign({}, cur, { status: 'done', updatedBy: me.email, updatedAt: now(),
            auto: why === 'check-corrected' ? 'check-corrected' : why === 'retired-page' ? 'retired-page' : 'rescan-gone', rc: undefined })));
          if (why === 'check-corrected') correctedN++; else fixedN++;
        });
        // The other way round: an item this mechanism closed is back on the website. The fix didn't
        // hold (or was undone), so it opens again — only if nobody has touched it since. An item that
        // merely moved takes its status with it.
        //
        // And an item a PERSON marked Done that this scan still finds was not fixed. Left alone it would
        // sit in Done, counted as progress, until a client noticed. It reopens, and whoever marked it
        // Done is told by name. False alarm is a different claim ("the check is wrong") and is left alone.
        // "AI check pending" items checked by hand are carried back by the browser, not found again.
        let backN = 0; const stillBy = {};
        site.findings.forEach((f) => {
          if (f.gone || f.manual || keptAsIs.has(f.id)) return;
          const from = movedFrom[f.id];
          const cur = from ? prevSt[from.id] : prevSt[f.id];
          if (autoClosed(cur)) {
            closing.push(f.id, JSON.stringify(Object.assign({}, cur, { status: 'open', updatedBy: me.email, updatedAt: now(), auto: 'came-back', rc: undefined })));
            // Back on the website: kept beside when it was first found, whatever its status does next.
            addW.push(f.id, JSON.stringify(adds[f.id] = Object.assign({}, adds[f.id] || (from && adds[from.id]) || {}, { b: foundAt })));
            backN++;
          } else if (cur && cur.status === 'done' && !/^AI_PENDING/.test(String(f.code))) {
            closing.push(f.id, JSON.stringify({ status: 'open', assignee: cur.assignee || '', updatedBy: me.email, updatedAt: now(),
              auto: 'still-there', autoRef: cur.updatedBy || '', autoAt: cur.updatedAt || '' }));
            const who = cur.updatedBy || '';
            (stillBy[who] = stillBy[who] || []).push(Number(nums[f.id]) || 0);
          } else if (from && cur) closing.push(f.id, JSON.stringify(cur));
        });
        const stillN = Object.values(stillBy).reduce((a, x) => a + x.length, 0);
        if (closing.length) await redis(['HSET', P + 'fstate:' + b.id, ...closing]);
        if (stillN) {
          const list = Object.values(stillBy).flat().sort((a, c) => a - c).map((n) => '#' + n);
          await log(b.id, me, 'item-status', `${stillN} item${stillN === 1 ? '' : 's'} marked Done ${stillN === 1 ? 'was' : 'were'} still on the website when it was rescanned — reopened: ${list.slice(0, 20).join(', ')}${list.length > 20 ? '…' : ''}`);
          const where = site.businessName || site.siteId || 'a website';
          for (const [who, ns] of Object.entries(stillBy)) {
            if (!who || who === me.email) continue;
            ns.sort((a, c) => a - c);
            await notifyUser(who, {
              kind: 'challenge', by: me.email, byName: me.name,
              text: `${me.name} rescanned ${where}: ${ns.length === 1 ? '#' + ns[0] + ', which you marked Done, is' : ns.length + ' items you marked Done (' + ns.slice(0, 8).map((n) => '#' + n).join(', ') + (ns.length > 8 ? '…' : '') + ') are'} still on the website — reopened`,
              link: `#/site/${b.id}/findings${ns.length === 1 ? '/' + ns[0] : ''}`,
            }).catch(() => {});
          }
        }
        if (backN) await log(b.id, me, 'item-status', `${backN} item${backN === 1 ? '' : 's'} closed on an earlier rescan ${backN === 1 ? 'is' : 'are'} back on the website — reopened`);
        if (fixedN) await log(b.id, me, 'item-status', `${fixedN} item${fixedN === 1 ? ' was' : 's were'} no longer on the website when it was rescanned — closed as Done`);
        if (correctedN) await log(b.id, me, 'item-status', `${correctedN} item${correctedN === 1 ? '' : 's'} closed: raised by a check that has since been corrected, and no longer raised`);
        if (site.status === 'Not started') site.status = 'In progress';

        // Business Info as of today, against Business Info as of last time. A change here is the
        // thing that turns "some number we don't recognise" into "the old one, still up".
        const bi = await biRecord(site.siteId, site.truth, me);
        const shape = biShape(site.truth);
        // Judged here, not in the browser: the scan ran before this change was recorded, so only
        // the save knows what the website used to publish. Rewriting the finding also lets it keep
        // its number, its comments and whatever status someone already gave it.
        const retired = retiredFrom(await biHistory(site.siteId), shape);
        const stale = markOutdated(site.findings, retired);
        const biNotes = [];
        if (stale) await log(b.id, me, 'bi', `${stale} audit item${stale === 1 ? '' : 's'} marked Outdated — the website is still showing something Business Info no longer carries`);
        if (bi.changes.length) {
          bi.changes.forEach((c) => {
            const label = (BI_FIELDS.find((f) => f.key === c.field) || {}).many || c.field;
            const bits = [];
            if (c.added.length) bits.push(`now ${c.added.join(', ')}`);
            if (c.removed.length) bits.push(`was ${c.removed.join(', ')}`);
            biNotes.push(`${label}: ${bits.join(' · ')}`);
          });
          await log(b.id, me, 'bi', `Business Info changed in Duda — ${biNotes.join(' | ')}`);
        }

        // An approval says "this value is correct for this website even though Business Info
        // disagrees". The moment Business Info agrees, the approval has nothing left to do.
        if ((site.allow || []).length) {
          const kept = [];
          for (const a of site.allow) {
            // Only an approval can become redundant. An exception is the opposite: it exists BECAUSE
            // Duda still carries the value, so "Duda agrees" is never a reason to drop it.
            if (a.mode !== 'deny' && isCurrentValue(shape, a.type, a.value)) {
              site.allowRetired = [...(site.allowRetired || []), Object.assign({}, a, { retiredAt: now(), why: 'official' })].slice(-30);
              await log(b.id, me, 'allow', `approval for ${a.value} retired — it is now the ${a.type === 'name' ? 'business name' : a.type} in Business Info, so there is nothing to approve`);
              continue;
            }
            kept.push(a);
          }
          site.allow = kept;
        }
        site.updatedAt = now();
        const cmds = [['SET', P + 'site:' + b.id, packJSON(site)], ['SET', P + 'seq:' + b.id, String(seq)]];
        if (add.length) cmds.push(['HSET', P + 'fnum:' + b.id, ...add]);
        if (addW.length) cmds.push(['HSET', P + 'fadd:' + b.id, ...addW]);
        await redis(...cmds);
        const c = { critical: 0, outdated: 0, warning: 0, info: 0 };
        site.findings.forEach((f) => { if (!f.gone && c[f.severity] !== undefined) c[f.severity]++; });
        if (site.scan) site.scan.counts = c;
        const activeN = site.findings.filter((f) => !f.gone).length;
        // One line per scan for the website's Dashboard: what was found, so the next scan, or another
        // tool, can be compared with it. Kept small (counts only) and for the last 40 scans.
        {
          const live = site.findings.filter((f) => !f.gone);
          const cats = {}; const groups = { must: 0, polish: 0, length: 0, tech: 0 };
          live.forEach((f) => { const k = f.category || 'Other'; cats[k] = (cats[k] || 0) + 1; const g = globalThis.DudaAudit.groupOf(f); groups[g] = (groups[g] || 0) + 1; });
          const snap = { at: now(), by: me.email, byName: me.name, tool: 'Site Auditor', auto: true, ...(partial ? { partial: [...partial].slice(0, 30) } : {}), ...(codes ? { upd: 1 } : {}), ...(tookMs ? { ms: tookMs } : {}), cv: Number((site.scan && site.scan.cv) || 0),
            pages: (r.pages || []).length, counts: Object.assign({}, c), total: activeN, cats, groups,
            fixed: fixedN, added: Math.max(0, seq - Number(seqRaw || 0)), reopened: backN + stillN };
          const list = Array.isArray(site.scans) ? site.scans : [];
          // Resuming the AI check finishes the same scan: its line is brought up to date, not doubled.
          const last = list.length ? list[list.length - 1] : null;
          const resumed = b.mode === 'aiResume' && last && last.auto;
          if (resumed) Object.assign(last, { counts: snap.counts, total: snap.total, cats, groups });
          else { snap.rep = newId(10); list.push(snap); }
          // The scan's own report: every item it found, kept small, so any scan can be opened again
          // later, downloaded, and compared with another. Its own key, so the audit record stays light.
          const repId = resumed ? last.rep : snap.rep;
          const cmds = [];
          if (repId) {
            const [stNow] = await redis(['HGETALL', P + 'fstate:' + b.id]);
            const stm = pairs(stNow, true);
            const cut = (v, n) => { v = String(v == null ? '' : v); return v.length > n ? v.slice(0, n - 1) + '…' : v; };
            const items = live.map((f) => ({ id: f.id, n: Number(nums[f.id]) || 0, c: f.code, s: f.severity, g: f.category || 'Other', m: cut(f.message, 220),
              p: f.path || '/', pc: (f.pages || []).length || 1, f: cut(f.found, 160), e: cut(f.expected, 120), l: f.location || '', st: (stm[f.id] && stm[f.id].status) || 'open',
              ...(f.contrast ? { k: f.contrast } : {}) })).sort((x, y) => x.n - y.n);
            cmds.push(['SET', P + 'scanrep:' + b.id + ':' + repId, packJSON({ at: resumed ? last.at : snap.at, cv: snap.cv, pages: snap.pages, counts: snap.counts, by: snap.byName, ...(snap.ms ? { ms: snap.ms } : {}), items })]);
          }
          // Reports of scans that dropped off the end of the history go with them.
          list.slice(0, Math.max(0, list.length - 40)).forEach((x) => { if (x.rep) cmds.push(['DEL', P + 'scanrep:' + b.id + ':' + x.rep]); });
          site.scans = list.slice(-40);
          cmds.push(['SET', P + 'site:' + b.id, packJSON(site)]);
          await redis(...cmds);
        }
        if (b.mode === 'aiResume') {
          const a = b.aiLog || {};
          await log(b.id, me, 'ai', `resumed the AI check: ${a.checked || 0} item(s) checked, ${a.flagged || 0} new finding(s)${a.stillPending ? `, ${a.stillPending} still waiting for AI credits` : ''}`);
          await redis(['DEL', P + 'ailock:' + b.id]);
          return res.status(200).json(await saveIndex(b.id));
        }
        // A client has asked about one of these values. That is a question, not ordinary work, so an
        // item nobody has touched is moved out of the default list and marked for clarification —
        // once, and never over the top of a decision somebody already made.
        let asked = 0;
        try {
          const cc = await crossCheck(site.findings, site.siteId);
          const [stRaw] = await redis(['HGETALL', P + 'fstate:' + b.id]);
          const st = pairs(stRaw, true);
          const autos = [];
          site.findings.forEach((f) => {
            // The AI could not tell what a page is meant to offer: a question for the team (once, never over a decision).
            if (f.clarify && !f.gone) {
              const cur0 = st[f.id];
              if (!cur0 || !(cur0.status || cur0.updatedBy)) { autos.push(f.id, JSON.stringify({ status: 'clarification', assignee: (cur0 && cur0.assignee) || '', updatedBy: '', updatedAt: now(), auto: 'ai-unclear' })); asked++; }
              return;
            }
            const k = cc.byFinding[f.id];
            if (!k || !k.comments.some((c) => c.client)) return;
            const cur = st[f.id];
            if (cur && (cur.status || cur.updatedBy)) return;        // somebody has already decided
            const c = k.comments.find((x) => x.client);
            autos.push(f.id, JSON.stringify({ status: 'clarification', assignee: (cur && cur.assignee) || '', updatedBy: '', updatedAt: now(), auto: 'client-comment', autoRef: c.conv, autoAt: c.at }));
            asked++;
          });
          if (autos.length) await redis(['HSET', P + 'fstate:' + b.id, ...autos]);
        } catch (e) { /* the item simply stays Open */ }
        if (asked) await log(b.id, me, 'item-status', `${asked} item${asked === 1 ? '' : 's'} set to For clarification automatically — a client comment mentions the value, or the AI could not tell what a page is meant to offer`);
        const updN = codes ? { closed: correctedN + fixedN, added: Math.max(0, seq - Number(seqRaw || 0)) } : null;
        if (codes) await log(b.id, me, 'scan', `applied the check updates: ${updN.closed} item${updN.closed === 1 ? '' : 's'} closed, ${updN.added} new · ${activeN} findings now (${c.critical || 0} critical)`);
        else await log(b.id, me, 'scan', `completed a scan: ${activeN} findings (${c.critical || 0} critical)${seq > Number(seqRaw || 0) && Number(seqRaw || 0) ? `, ${seq - Number(seqRaw || 0)} new` : ''}`);
        // Tell the person who added the website and whoever it's assigned to (bell, desktop and Slack) that it's ready
        const wasComplete = site.status === 'Complete' || !!site.completedAt;
        // The person who started it is told as well — the whole point is to walk away and be called
        // back. The browser says `bulk` when this is one of many, so a "rescan all" doesn't ring
        // dozens of times for the person who pressed it.
        const mine = b.bulk ? [] : [me.email];
        if (codes) return res.status(200).json(Object.assign(await saveIndex(b.id), { upd: updN }));
        const tell = [...new Set([site.addedBy, site.assignee, wasComplete ? site.completedBy : null, ...mine].filter(Boolean).filter((e) => e !== me.email || !b.bulk))];
        const name = site.businessName || site.siteId;
        for (const email of tell) {
          await notify(email, { by: me.email, byName: me.name, siteId: b.id, siteName: name, kind: wasComplete ? 'rescan-done' : 'scan-done', self: email === me.email,
            text: `${wasComplete ? `This audit was completed${site.completedAt ? ' on ' + new Date(site.completedAt).toDateString() : ''} and has been scanned again. ` : ''}${activeN} audit item${activeN === 1 ? '' : 's'}${fixedN ? ` (${fixedN} fixed since last time)` : ''}, ${c.critical || 0} critical · ${(r.pages || []).length} page${(r.pages || []).length === 1 ? '' : 's'}` });
        }
        return res.status(200).json(await saveIndex(b.id));
      }
      // ---- vs Docs: the copy documents a website was built from ----
      // The .docx is kept (in pieces, so any database can hold it) for downloading again; what it says
      // is read once here (see _docx.js) and kept with it. The check itself runs in the browser.
      case 'docUpload': {
        if (await denyUnless(res, me, 'site.scan', 'Your role does not allow adding documents.')) return;
        const [raw] = await redis(['GET', P + 'site:' + b.id]);
        const site = unpackJSON(raw); if (!site || !(await canSeeSite(me, site))) return res.status(404).json({ error: 'Not found' });
        const name = String(b.name || 'document.docx').slice(0, 140);
        if (!/\.docx$/i.test(name)) return res.status(400).json({ error: 'Only Word documents (.docx) can be read. In Google Docs: File → Download → Microsoft Word.' });
        const buf = Buffer.from(String(b.data || ''), 'base64');
        if (buf.length < 200) return res.status(400).json({ error: 'That file is empty.' });
        if (buf.length > 3.2 * 1024 * 1024) return res.status(400).json({ error: 'That document is over 3 MB. Save a copy without the pictures and add that one.' });
        let parsed; try { parsed = readDocx(buf, name); } catch (e) { return res.status(400).json({ error: e.message || 'That document could not be read.' }); }
        const [lr] = await redis(['GET', DOCS(b.id)]);
        const list = unpackJSON(lr) || [];
        if (list.length >= 12) return res.status(400).json({ error: 'This audit already has 12 documents. Remove one first.' });
        const id = newId(10); const b64 = buf.toString('base64'); const CH = 700000; const chunks = Math.ceil(b64.length / CH);
        const doc = { id, name, size: buf.length, at: now(), by: me.email, byName: me.name, chunks, parsed, results: [] };
        await redis(...Array.from({ length: chunks }, (_, i) => ['SET', DOCF(id, i), b64.slice(i * CH, (i + 1) * CH)]), ['SET', DOCS(b.id), packJSON(list.concat(doc))]);
        await log(b.id, me, 'docs', `added the document "${name}" (${parsed.pages.length} page${parsed.pages.length === 1 ? '' : 's'}) to check the website against`);
        return res.status(200).json({ doc });
      }
      case 'docSave': {
        // What the AI made of the document (page names, client details), or a check's result.
        if (await denyUnless(res, me, 'site.scan', 'Your role does not allow changing documents.')) return;
        const [raw, lr] = await redis(['GET', P + 'site:' + b.id], ['GET', DOCS(b.id)]);
        const site = unpackJSON(raw); if (!site || !(await canSeeSite(me, site))) return res.status(404).json({ error: 'Not found' });
        const list = unpackJSON(lr) || [];
        const d = list.find((x) => x.id === b.doc); if (!d) return res.status(404).json({ error: 'That document is not on this audit any more.' });
        if (b.ai && typeof b.ai === 'object') d.ai = b.ai;
        if (b.result && typeof b.result === 'object') {
          d.results = [Object.assign({}, b.result, { at: now(), by: me.email, byName: me.name })].concat(d.results || []).slice(0, 10);
          // Only the newest check keeps the page copy, block by block (the biggest part); older ones keep their summary.
          d.results.slice(1).forEach((x) => (x.rows || []).concat(x.live || []).forEach((r) => { if (r.copy) r.copy = { same: r.copy.same, changed: r.copy.changed, added: r.copy.added, missing: r.copy.missing, moved: r.copy.moved }; }));
          await log(b.id, me, 'docs', `checked the website against "${d.name}": ${b.result.summary || ''}`);
        }
        await redis(['SET', DOCS(b.id), packJSON(list)]);
        return res.status(200).json({ doc: d });
      }
      case 'lineAdd': {
        // Put websites in the team's scan line. A website already waiting or being scanned is skipped.
        if (await denyUnless(res, me, 'site.scan', 'Your role does not allow running scans.')) return;
        const seen = new Set();
        const items = (Array.isArray(b.items) ? b.items : []).slice(0, 1000).map((x) => (x && typeof x === 'object' ? {
          id: String(x.id || '').slice(0, 40), k: LKIND.test(x.k) ? x.k : 'manual', why: String(x.why || '').slice(0, 160), name: String(x.name || '').slice(0, 120),
          ...(Array.isArray(x.paths) && x.paths.length ? { paths: x.paths.map((q) => String(q).slice(0, 300)).slice(0, 300) } : {}),
          ...(x.files ? { files: 1 } : {}),
          ...(x.seo && typeof x.seo === 'object' ? { seo: { site: String(x.seo.site || '').slice(0, 64), pub: String(x.seo.pub || '').slice(0, 40), name: String(x.seo.name || '').slice(0, 120) } } : {}),
        } : null)).filter((x) => x && x.id && !seen.has(x.id) && seen.add(x.id));
        if (!items.length) return res.status(200).json(Object.assign(redactLine(await lineState(), me, await privateIds()), { ok: [], taken: [], already: [] }));
        const [rl, ro] = await redis(['HGETALL', LINE], ['HGETALL', LORD]);
        const line = sortLine(rl, ro); const waiting = new Set(line.map((x) => x.id));
        const locks = await redis(...items.map((x) => ['GET', P + 'scanlock:' + x.id]));
        const already = items.filter((x) => waiting.has(x.id)).map((x) => x.id);
        const busy = items.filter((x, i) => !waiting.has(x.id) && locks[i]);
        const taken = [];
        if (busy.length) {
          const info = await redis(...busy.map((x) => ['HGET', P + 'scanclaims', x.id]));
          busy.forEach((x, i) => { const c = jparse(info[i]) || {}; taken.push({ id: x.id, byName: c.byName || 'Another member', by: c.by || '', state: c.state || 'scanning' }); });
        }
        const add = items.filter((x) => !waiting.has(x.id) && !busy.includes(x));
        if (add.length) {
          // A Rescan by hand (or chosen pages) goes after the other hand-made ones, ahead of "Rescan all"
          // and SEO auto audits; anything else joins the end.
          let last = -1; line.forEach((x, i) => { if (PRI(x.k) === 0) last = i; });
          if (last < 0) { let i = 0; while (i < line.length && line[i].mv) i++; last = i - 1; }
          const pri = add.filter((x) => PRI(x.k) === 0), rest = add.filter((x) => PRI(x.k) !== 0);
          const from = last >= 0 ? line[last].o : (line.length ? line[0].o - 1 : 0);
          const to = last + 1 < line.length ? line[last + 1].o : from + pri.length + 1;
          pri.forEach((x, i) => { x.o = from + ((to - from) * (i + 1)) / (pri.length + 1); });
          let end = Math.max(line.length ? line[line.length - 1].o : 0, ...pri.map((x) => x.o));
          rest.forEach((x) => { x.o = ++end; });
          const at = now();
          await redis(['HDEL', LORD, ...add.map((x) => x.id)], ['HSET', LINE, ...add.flatMap((x) => { const it = Object.assign({}, x, { by: me.email, byName: me.name, at }); delete it.id; return [x.id, JSON.stringify(it)]; })]);
        }
        return res.status(200).json(Object.assign(redactLine(await lineState(), me, await privateIds()), { ok: add.map((x) => x.id), taken, already }));
      }
      case 'lineNext': {
        // A tab with room asks for the next websites to scan. Each is taken atomically (the same lock as
        // before), so two tabs never scan the same website; the whole team scans at most SCAN_MAX at once.
        if (await denyUnless(res, me, 'site.scan', 'Your role does not allow running scans.')) return;
        const cid = String(b.cid || '').slice(0, 40); if (!cid) return res.status(400).json({ error: 'Missing tab id' });
        const n = Math.max(0, Math.min(2, Number(b.n) || 0));
        await redis(['HSET', WORKERS, cid, JSON.stringify({ by: me.email, byName: me.name, at: Date.now(), free: n })]);
        let st = await lineState();
        const priv = await privateIds(); const hidden = hiddenFrom(me, priv);
        // A tab opened before an update would scan with the old checks: it helps again once reloaded.
        if (b.build && b.build !== buildId()) return res.status(200).json(Object.assign(redactLine(st, me, priv), { got: [], stale: true }));
        const got = [];
        if (n && st.line.length) {
          const live = Object.values(st.claims).filter((c) => c.state !== 'queued');
          let room = Math.min(n, SCAN_MAX() - live.length);
          const paused = !!(st.autoPause && st.autoPause.on);
          // SEO auto audits wait while they are paused, or while the team's own scans are scanning or waiting
          // (unless somebody dragged one up the line).
          const teamBusy = st.line.some((x) => x.k !== 'seo') || live.some((c) => c.k && c.k !== 'seo');
          for (const x of st.line) {
            if (room <= 0) break;
            if (x.k === 'seo' && (paused || (teamBusy && !x.mv))) continue;
            // Somebody else's private audit is only ever scanned in its owner's own tabs.
            if (hidden(x.id)) continue;
            let [r] = await redis(['SET', P + 'scanlock:' + x.id, cid, 'NX', 'PX', SCAN_TTL]);
            if (r !== 'OK') {
              const [h, cr] = await redis(['GET', P + 'scanlock:' + x.id], ['HGET', P + 'scanclaims', x.id]); const hc = jparse(cr) || {};
              // Somebody is scanning it right now (a tab before the update): it no longer needs to wait here.
              if (hc.state === 'scanning' && h && h !== cid) { await redis(['HDEL', LINE, x.id], ['HDEL', LORD, x.id]); x.gone = true; continue; }
              // Still held by an older tab's own line: the team's line takes it over.
              if (hc.state === 'queued' && h === hc.cid) { await redis(['SET', P + 'scanlock:' + x.id, cid, 'PX', SCAN_TTL]); r = 'OK'; }
              else continue;
            }
            const item = Object.assign({}, x); delete item.pos;
            const claim = { by: me.email, byName: me.name, cid, state: 'scanning', at: now(), until: Date.now() + SCAN_TTL, k: x.k, ...(x.why ? { why: x.why } : {}), qat: x.at, ...(x.mv ? { mv: x.mv } : {}), p: { done: 0, total: 0, msg: 'Starting the scan', at: now() }, item };
            await redis(['HDEL', LINE, x.id], ['HDEL', LORD, x.id], ['HSET', P + 'scanclaims', x.id, JSON.stringify(claim)]);
            got.push(item); st.claims[x.id] = claim; room--;
          }
          if (got.length || st.line.some((x) => x.gone)) st.line = st.line.filter((x) => !x.gone && !got.some((g) => g.id === x.id)).map((x, i) => Object.assign(x, { pos: i + 1 }));
        }
        return res.status(200).json(Object.assign(redactLine(st, me, priv), { got }));
      }
      case 'lineMove': {
        // Somebody dragged the line (or pressed "Move to the front"): this is the new order, for everyone.
        if (await denyUnless(res, me, 'site.scan', 'Your role does not allow running scans.')) return;
        const id = String(b.id || '').slice(0, 40);
        const ids = Array.isArray(b.ids) ? b.ids.map(String).slice(0, 2000) : [];
        const [rl, ro] = await redis(['HGETALL', LINE], ['HGETALL', LORD]);
        const line = sortLine(rl, ro); const here = new Map(line.map((x) => [x.id, x]));
        // Somebody else's private audits are not in the line this person sees: they keep their places.
        const hidden = hiddenFrom(me, await privateIds());
        const order = ids.filter((x, i) => here.has(x) && !hidden(x) && ids.indexOf(x) === i); order.push(...line.map((x) => x.id).filter((x) => !order.includes(x) && !hidden(x)));
        line.forEach((x, i) => { if (hidden(x.id)) order.splice(Math.min(i, order.length), 0, x.id); });
        if (order.length) await redis(['HSET', LORD, ...order.flatMap((x, i) => [x, JSON.stringify({ o: i, ...(x === id && !hidden(x) ? { mv: { n: me.name, by: me.email, at: now(), to: i + 1 } } : here.get(x).mv ? { mv: here.get(x).mv } : {}) })])]);
        return res.status(200).json(redactLine(await lineState(), me, await privateIds()));
      }
      case 'lineRemove': {
        // Take websites out of the line before they start. An SEO auto audit taken out is let go, so it
        // comes back the next time it is due.
        if (await denyUnless(res, me, 'site.scan', 'Your role does not allow running scans.')) return;
        const hiddenR = hiddenFrom(me, await privateIds());
        const ids = [...new Set([].concat(b.ids || (b.id ? [b.id] : [])).map(String))].filter((x) => !hiddenR(x)).slice(0, 2000);
        if (ids.length) {
          const raw = await redis(...ids.map((x) => ['HGET', LINE, x]));
          const seoLocks = raw.map((r) => jparse(r)).filter((x) => x && x.seo && x.seo.site).map((x) => P + 'seolock:' + x.seo.site);
          await redis(['HDEL', LINE, ...ids], ['HDEL', LORD, ...ids], ...(seoLocks.length ? [['DEL', ...seoLocks]] : []));
        }
        return res.status(200).json(redactLine(await lineState(), me, await privateIds()));
      }
      case 'lineGiveBack': {
        // A tab is closing (or reloading) in the middle of scans: they go back to the front of the line
        // right away, so another open tab starts them instead of waiting for the hold to run out.
        const cid = String(b.cid || '').slice(0, 40); if (!cid) return res.status(200).json({ ok: [] });
        const [cl] = await redis(['HGETALL', P + 'scanclaims']);
        const mine = Object.entries(pairs(cl, true)).filter(([, c]) => c && c.cid === cid && c.item && c.state === 'scanning');
        const holders = mine.length ? await redis(...mine.map(([id]) => ['GET', P + 'scanlock:' + id])) : [];
        const ok = await putBack(mine.filter((x, i) => holders[i] === cid), 'closed', true);
        await redis(['HDEL', WORKERS, cid]);
        return res.status(200).json({ ok });
      }
      case 'autoPause': {
        // "Pause all auto audits": SEO auto audits start nowhere until somebody resumes them (or 12 hours pass).
        if (await denyUnless(res, me, 'site.scan', 'Your role does not allow running scans.')) return;
        if (b.on) { const v = { on: true, by: me.email, byName: me.name, at: now() }; await redis(['SET', P + 'autopause', JSON.stringify(v), 'EX', 12 * 3600]); return res.status(200).json({ autoPause: v }); }
        await redis(['DEL', P + 'autopause']);
        return res.status(200).json({ autoPause: null });
      }
      case 'lineAsk': {
        // Ask another browser tab to move a website in its scan line or take it out. That tab reads
        // it within 15 seconds and says who asked.
        if (await denyUnless(res, me, 'site.scan', 'Your role does not allow running scans.')) return;
        const cid = String(b.cid || '').slice(0, 40); const id = String(b.id || '').slice(0, 40);
        if (!cid || !id || !['front', 'remove', 'order'].includes(b.act)) return res.status(400).json({ error: 'Unknown request' });
        // "order": somebody dragged that tab's line; the whole new order of its waiting websites.
        const order = b.act === 'order' && Array.isArray(b.ids) ? b.ids.map(String).slice(0, 500) : null;
        await redis(['HSET', P + 'lineask:' + cid, b.act === 'order' ? '_order' : id, JSON.stringify({ act: b.act, by: me.email, byName: me.name, at: now(), ...(order ? { ids: order, id } : {}) })], ['EXPIRE', P + 'lineask:' + cid, 3600]);
        return res.status(200).json({ ok: true });
      }
      case 'viewSave': {
        // A saved filter: a name, a query ("label = SEO Customer AND published < 7d"), a sort, for the
        // Audits list or DR Websites. Private unless shared; only its owner (or an admin) changes it.
        const v = b.view || {};
        const list = v.list === 'dr' ? 'dr' : 'audits';
        const name = String(v.name || '').trim().slice(0, 40);
        if (!name) return res.status(400).json({ error: 'Give the filter a name.' });
        const q = String(v.q || '').slice(0, 1000);
        const [raw] = await redis(['HGET', P + 'views', String(v.id || '')]);
        const old = jparse(raw);
        const admin = me.role === 'admin' || (await can(me, 'members.manage'));
        if (old && normEmail(old.owner) !== normEmail(me.email) && !admin) return res.status(403).json({ error: `Only ${old.ownerName || 'its owner'} can change this filter.` });
        const [all] = await redis(['HGETALL', P + 'views']);
        if (!old && Object.values(pairs(all, true)).filter((x) => x && normEmail(x.owner) === normEmail(me.email)).length >= 30) return res.status(400).json({ error: 'You have 30 saved filters already. Delete one first.' });
        const view = { id: old ? old.id : newId(8), list, name, q, sort: String(v.sort || '').slice(0, 40), shared: !!v.shared,
          owner: old ? old.owner : me.email, ownerName: old ? old.ownerName : me.name, at: old ? old.at : now(), updatedAt: now() };
        await redis(['HSET', P + 'views', view.id, JSON.stringify(view)]);
        return res.status(200).json({ view });
      }
      case 'viewRemove': {
        const [raw] = await redis(['HGET', P + 'views', String(b.id || '')]);
        const old = jparse(raw); if (!old) return res.status(200).json({ ok: true });
        const admin = me.role === 'admin' || (await can(me, 'members.manage'));
        if (normEmail(old.owner) !== normEmail(me.email) && !admin) return res.status(403).json({ error: `Only ${old.ownerName || 'its owner'} can delete this filter.` });
        await redis(['HDEL', P + 'views', old.id]);
        return res.status(200).json({ ok: true });
      }
      case 'docRemove': {
        if (await denyUnless(res, me, 'site.scan', 'Your role does not allow removing documents.')) return;
        const [raw, lr] = await redis(['GET', P + 'site:' + b.id], ['GET', DOCS(b.id)]);
        const site = unpackJSON(raw); if (!site || !(await canSeeSite(me, site))) return res.status(404).json({ error: 'Not found' });
        const list = unpackJSON(lr) || [];
        const d = list.find((x) => x.id === b.doc); if (!d) return res.status(404).json({ error: 'That document is not on this audit any more.' });
        await redis(['SET', DOCS(b.id), packJSON(list.filter((x) => x !== d))], ...Array.from({ length: d.chunks }, (_, i) => ['DEL', DOCF(d.id, i)]));
        await log(b.id, me, 'docs', `removed the document "${d.name}"`);
        return res.status(200).json({ ok: true });
      }
      // A result from another tool (Semrush, Ahrefs, a manual QA pass…) typed in by hand, so the
      // Dashboard can put it next to our own scans. Errors / warnings / notices map to critical / warning / info.
      case 'compareAdd': {
        if (await denyUnless(res, me, 'site.scan', 'Your role does not allow adding scan results.')) return;
        const [raw] = await redis(['GET', P + 'site:' + b.id]);
        const site = unpackJSON(raw); if (!site) return res.status(404).json({ error: 'Not found' });
        if (!(await canSeeSite(me, site))) return res.status(404).json({ error: 'Not found' });
        const n = (v) => Math.max(0, Math.min(100000, Math.round(Number(v) || 0)));
        const tool = String(b.tool || '').trim().slice(0, 60);
        if (!tool) return res.status(400).json({ error: 'Say which tool the result is from.' });
        const at = /^\d{4}-\d{2}-\d{2}$/.test(String(b.date || '')) ? b.date + 'T12:00:00.000Z' : now();
        const counts = { critical: n(b.critical), warning: n(b.warning), info: n(b.info), outdated: 0 };
        const total = b.total !== undefined && b.total !== '' ? n(b.total) : counts.critical + counts.warning + counts.info;
        const snap = { at, by: me.email, byName: me.name, tool, auto: false, counts, total, pages: n(b.pages) || 0, note: String(b.note || '').trim().slice(0, 300), added: 0, fixed: 0, cats: {} };
        site.scans = (Array.isArray(site.scans) ? site.scans : []).concat(snap).sort((x, y) => String(x.at).localeCompare(String(y.at))).slice(-60);
        site.updatedAt = now();
        await redis(['SET', P + 'site:' + b.id, packJSON(site)]);
        await log(b.id, me, 'compare', `added a result from ${tool} for comparison (${counts.critical} critical, ${counts.warning} warnings, ${counts.info} notices${snap.note ? ' · ' + snap.note : ''})`);
        return res.status(200).json(Object.assign(await saveIndex(b.id), { scans: site.scans }));
      }
      case 'compareRemove': {
        if (await denyUnless(res, me, 'site.scan', 'Your role does not allow removing scan results.')) return;
        const [raw] = await redis(['GET', P + 'site:' + b.id]);
        const site = unpackJSON(raw); if (!site) return res.status(404).json({ error: 'Not found' });
        if (!(await canSeeSite(me, site))) return res.status(404).json({ error: 'Not found' });
        const list = Array.isArray(site.scans) ? site.scans : [];
        // Only a typed-in result can be removed: our own scans are the record.
        const i = list.findIndex((x) => !x.auto && x.at === b.at && x.tool === b.tool);
        if (i < 0) return res.status(404).json({ error: 'That result is not there any more.' });
        const [gone] = list.splice(i, 1);
        site.scans = list;
        await redis(['SET', P + 'site:' + b.id, packJSON(site)]);
        await log(b.id, me, 'compare', `removed the ${gone.tool} result of ${String(gone.at).slice(0, 10)} from the comparison`);
        return res.status(200).json(Object.assign(await saveIndex(b.id), { scans: site.scans }));
      }
      case 'maintenance': {
        if (await denyUnless(res, me, 'app.maintenance', 'Your role does not allow database clean-up.')) return;
        // Clean-up: compress old website records, slim the list, trim long logs, remove the old AI cache format
        const out = { sitesCompressed: 0, bytesBefore: 0, bytesAfter: 0, logsTrimmed: 0, oldKeysRemoved: 0 };
        const [idx] = await redis(['HGETALL', P + 'index']);
        const ids = Object.keys(pairs(idx, true));
        for (let k = 0; k < ids.length; k += 25) {
          const chunk = ids.slice(k, k + 25);
          const raws = await redis(...chunk.map((id) => ['GET', P + 'site:' + id]));
          const cmds = [];
          chunk.forEach((id, j) => {
            const raw = raws[j]; if (!raw) return;
            out.bytesBefore += raw.length;
            if (!String(raw).startsWith('z1:')) {
              const site = unpackJSON(raw); if (!site) return;
              if (site.scan && Array.isArray(site.scan.log)) site.scan.log = site.scan.log.slice(0, 40);
              const packed = packJSON(site); out.bytesAfter += packed.length; out.sitesCompressed++;
              cmds.push(['SET', P + 'site:' + id, packed]);
            } else out.bytesAfter += raw.length;
            cmds.push(['LTRIM', P + 'act:' + id, 0, 299]);
          });
          if (cmds.length) await redis(...cmds);
          for (const id of chunk) await saveIndex(id); // rewrites the slim summary
        }
        // Old one-key-per-item AI cache (replaced by one hash per business) and old presence rooms
        for (const pattern of [P + 'ai:*', P + 'ai2:*', P + 'room:*']) {
          let cursor = '0', loops = 0;
          do {
            const [r] = await redis(['SCAN', cursor, 'MATCH', pattern, 'COUNT', 1000]);
            cursor = String((r && r[0]) || '0'); const keys = (r && r[1]) || [];
            if (keys.length) { await redis(['DEL', ...keys]); out.oldKeysRemoved += keys.length; }
          } while (cursor !== '0' && ++loops < 200);
        }
        try { const [n] = await redis(['DBSIZE']); out.totalKeys = n; } catch (e) { /* not available */ }
        await globalLog(me, 'maintenance', `optimized the database: ${out.sitesCompressed} website records compressed, ${out.oldKeysRemoved} old cache entries removed`);
        return res.status(200).json(out);
      }
      case 'faUpdate': case 'faComment': {
        const [raw] = await redis(['HGET', P + 'fa', String(b.key || '')]);
        const rec = jparse(raw); if (!rec) return res.status(404).json({ error: 'Not found' });
        rec.status = faStatus(rec.status);
        // A false alarm is a bug report against a check. The admins triage it, but the person who
        // raised it is a participant, not a bystander: they can read it and answer back on it.
        const mine = normEmail(rec.markedBy || '') === normEmail(me.email);
        if (!mine && !(await can(me, 'fa.seeall'))) return res.status(403).json({ error: 'Not yours' });
        const note = String(b.note || '').trim().slice(0, 1000);
        if (b.op === 'faUpdate') {
          if (await denyUnless(res, me, 'fa.manage', 'Your role does not allow answering false alarm reports.')) return;
          if (!FA_STATUS.includes(b.status)) return res.status(400).json({ error: 'Bad status' });
          const from = rec.status;
          if (from !== b.status) (rec.history = rec.history || []).push({ by: me.name, byEmail: me.email, at: now(), from, to: b.status, note });
          rec.status = b.status; rec.updatedAt = now(); rec.updatedBy = me.name; rec.updatedByEmail = me.email;
          if (note) rec.verdict = { note, by: me.name, byEmail: me.email, at: now(), status: b.status };
          // "Not a false alarm": the check was right and the item is real work again. The audit item
          // itself is put back to Open, because leaving it closed is the whole problem being fixed.
          if (b.status === 'notfa') { rec.active = false; rec.reopened = now(); await faReopen(me, rec, note); }
          // "Audit Adjusted" means the CHECK was wrong and has been fixed. Every website scanned
          // before this moment is still carrying items from the old check, so they are flagged for
          // a rescan — no release needed, the queue itself is what says the check moved.
          if (b.status === 'adjusted' && rec.code) {
            await redis(['HSET', P + 'fixedchecks', rec.code, JSON.stringify({ code: rec.code, at: now(), by: me.name, note: note || rec.reason || '', faKey: rec.key })],
              ['INCR', P + 'ver:index']);
          }
        } else {
          const text = String(b.text || '').trim().slice(0, 3000);
          if (!text) return res.status(400).json({ error: 'Write something' });
          rec.comments = (rec.comments || []).concat([{ id: newId(6), by: me.email, byName: me.name, text, at: now() }]).slice(-60);
        }
        if (rec.history) rec.history = rec.history.slice(-30);
        await redis(['HSET', P + 'fa', rec.key, JSON.stringify(rec)]);
        await faTell(req, me, rec, b.op === 'faUpdate' ? { kind: 'status', note } : { kind: 'note', note: String(b.text || '').trim() });
        return res.status(200).json(rec);
      }
      case 'faDelete': {
        if (await denyUnless(res, me, 'fa.manage', 'Your role does not allow answering false alarm reports.')) return;
        await redis(['HDEL', P + 'fa', String(b.key || '')]);
        return res.status(200).json({ ok: true });
      }
      case 'allowAdd': case 'allowRemove': case 'allowEdit': {
        if (await denyUnless(res, me, 'site.bi', 'Your role does not allow changing the Business Info exceptions.')) return;
        // The team's own layer on top of Business Info.
        //
        // Duda's copy is never edited here: what Duda says is what the page shows, always fresh on
        // the next scan. This is the layer beside it — values the team has ruled on, which a rescan
        // must never touch. Two directions: "correct for this website" (a second phone, a personal
        // email the owner really uses, a font the designer chose on purpose) and "not correct"
        // (an agency address sitting in a client's Business Info, a number they have retired).
        const [raw] = await redis(['GET', P + 'site:' + b.id]);
        const site = unpackJSON(raw); if (!site) return res.status(404).json({ error: 'Not found' });
        site.allow = site.allow || [];
        const noteOf = (v) => String(v || '').trim().slice(0, 500);
        // Anything open that flagged an approved value is no longer an issue — the reference changed, not
        // the website. Closed with the reason written out, and reversible: the item is still there.
        //
        // Which items those are is worked out in the browser, where the check definitions live, and
        // sent here as ids; the server only trusts ids that really belong to this website and are
        // really still open.
        const closeApproved = async (value, reason) => {
          const want = new Set([].concat(b.closeIds || []).map(String));
          if (!want.size) return 0;
          const [stRaw] = await redis(['HGETALL', P + 'fstate:' + b.id]);
          const st = pairs(stRaw, true);
          const hit = (site.findings || []).filter((f) => {
            if (!want.has(String(f.id))) return false;
            const cur = st[f.id] || {};
            return cur.status !== 'done' && cur.status !== 'false';
          });
          if (!hit.length) return 0;
          const note = `Closed automatically: ${value} was approved as correct for this website by ${me.name}${reason ? ' — ' + noteOf(reason) : ''}`;
          await redis(['HSET', P + 'fstate:' + b.id, ...hit.flatMap((f) => [f.id,
            JSON.stringify(Object.assign({}, st[f.id] || {}, { status: 'false', updatedBy: me.email, updatedAt: now(), auto: 'reference-changed', autoNote: note }))])]);
          return hit.length;
        };

        if (b.op === 'allowRemove') {
          const x = site.allow.find((y) => y.key === b.key);
          site.allow = site.allow.filter((y) => y.key !== b.key);
          await redis(['SET', P + 'site:' + b.id, packJSON(site)]);
          if (x) await log(b.id, me, 'allow', `removed the ${x.mode === 'deny' ? 'exception' : 'approval'} for ${x.value} — it will be checked normally again from the next scan`);
          return res.status(200).json(await saveIndex(b.id));
        }

        if (b.op === 'allowEdit') {
          const x = site.allow.find((y) => y.key === b.key);
          if (!x) return res.status(404).json({ error: 'Not found' });
          const was = { mode: x.mode || 'allow', reason: x.reason || '' };
          if (b.mode === 'allow' || b.mode === 'deny') x.mode = b.mode;
          if (b.reason !== undefined) x.reason = noteOf(b.reason);
          (x.history = x.history || []).push({ at: now(), by: me.email, byName: me.name,
            from: was.mode, to: x.mode || 'allow', note: x.reason !== was.reason ? x.reason : '' });
          x.history = x.history.slice(-20);
          x.updatedAt = now(); x.updatedBy = me.email; x.updatedByName = me.name;
          // Saving an approval again closes what it covers now (an item raised after it was added, or one
          // it did not cover before).
          const closed = x.mode !== 'deny' ? await closeApproved(x.value, x.reason) : 0;
          await redis(['SET', P + 'site:' + b.id, packJSON(site)]);
          await log(b.id, me, 'allow', `updated ${x.value}: now ${x.mode === 'deny' ? 'NOT correct for this website' : 'correct for this website'}${x.reason ? ' — ' + String(x.reason).slice(0, 200) : ''}${closed ? ` · ${closed} open item${closed === 1 ? '' : 's'} closed` : ''}`);
          return res.status(200).json(Object.assign({}, await saveIndex(b.id), { closed }));
        }

        const type = ['email', 'phone', 'social', 'name', 'font', 'image'].includes(b.type) ? b.type : '';
        const value = String(b.value || '').trim().slice(0, 300);
        const key = String(b.key || '').slice(0, 300);
        const mode = b.mode === 'deny' ? 'deny' : 'allow';
        if (!type || !value || !key) return res.status(400).json({ error: 'Nothing to save' });
        const already = site.allow.find((x) => x.key === key);
        if (already) {
          already.mode = mode; already.reason = noteOf(b.reason);
          (already.history = already.history || []).push({ at: now(), by: me.email, byName: me.name, from: already.mode, to: mode, note: already.reason });
          already.history = already.history.slice(-20);
        } else {
          site.allow.push({ key, type, value, mode, reason: noteOf(b.reason), by: me.email, byName: me.name, at: now(), item: Number(b.item) || null, history: [] });
        }
        site.allow = site.allow.slice(-300);

        const closed = mode === 'allow' ? await closeApproved(value, b.reason) : 0;
        await redis(['SET', P + 'site:' + b.id, packJSON(site)]);
        await log(b.id, me, 'allow', `${mode === 'deny' ? 'marked' : 'approved'} ${value} as ${mode === 'deny' ? 'NOT correct for this website' : 'correct for this website'}${b.reason ? ': ' + noteOf(b.reason) : ''}${closed ? ` · ${closed} open item${closed === 1 ? '' : 's'} closed` : ''}`);
        const sum = await saveIndex(b.id);
        return res.status(200).json(Object.assign({}, sum, { closed }));
      }
      case 'saveLive': {
        // Each item compared with the live website after a scan: there too ('t'), fine on live ('o'), can't tell ('u').
        if (await denyUnless(res, me, 'site.scan', 'Your role does not allow running scans.')) return;
        const [raw] = await redis(['GET', P + 'site:' + b.id]);
        const site = unpackJSON(raw); if (!site) return res.status(404).json({ error: 'Not found' });
        site.live = cleanLive(b.live, me);
        await redis(['SET', P + 'site:' + b.id, packJSON(site)]);
        return res.status(200).json(await saveIndex(b.id));
      }
      case 'saveVerify': {
        // Result of "Verify on live site": which closed items are really gone from the published site
        const [raw] = await redis(['GET', P + 'site:' + b.id]);
        const site = unpackJSON(raw); if (!site) return res.status(404).json({ error: 'Not found' });
        const v = b.verify || {};
        const results = {}; Object.entries(v.results || {}).slice(0, 2000).forEach(([k, x]) => { if (['ok', 'still', 'unknown', 'fixed-open'].includes(x)) results[String(k).slice(0, 40)] = x; });
        const count = (t) => Object.values(results).filter((x) => x === t).length;
        if (b.live) site.live = cleanLive(b.live, me);
        site.verify = { at: now(), by: me.email, byName: me.name, domain: String(v.domain || '').slice(0, 200), publishedAt: String(v.publishedAt || '').slice(0, 40), pages: Number(v.pages) || 0, results,
          ok: count('ok'), still: count('still'), unknown: count('unknown'), fixedOpen: count('fixed-open') };
        site.updatedAt = now();
        await redis(['SET', P + 'site:' + b.id, packJSON(site)]);
        await log(b.id, me, 'verify', `verified fixes on the live site: ${site.verify.ok} confirmed fixed${site.verify.still ? `, ${site.verify.still} still on the live site` : ''}${site.verify.unknown ? `, ${site.verify.unknown} couldn't be checked` : ''}`);
        return res.status(200).json(await saveIndex(b.id));
      }
      case 'scanClaim': {
        // One browser at a time may queue or scan a website. The lock key is atomic (SET NX); the "scanclaims" hash is
        // what other browsers read to show "Queued by …" / "Scanning by …" and to disable Rescan.
        const cid = String(b.cid || '').slice(0, 40);
        if (!cid) return res.status(400).json({ error: 'Missing tab id' });
        const st = b.state === 'scanning' ? 'scanning' : 'queued';
        const ttl = st === 'scanning' ? SCAN_TTL : QUEUE_TTL;
        const ids = [...new Set([].concat(b.ids || (b.id ? [b.id] : [])).map(String))].slice(0, 1000);
        if (!ids.length) return res.status(200).json({ ok: [], taken: [], claims: {} });
        const got = await redis(...ids.map((id) => ['SET', P + 'scanlock:' + id, cid, 'NX', 'PX', ttl]));
        const ok = ids.filter((id, i) => got[i] === 'OK'); const taken = [];
        const busy = ids.filter((id, i) => got[i] !== 'OK');
        if (busy.length) {
          const info = await redis(...busy.map((id) => ['GET', P + 'scanlock:' + id]), ...busy.map((id) => ['HGET', P + 'scanclaims', id]));
          const mine = [];
          busy.forEach((id, i) => {
            if (info[i] === cid) mine.push(id);
            else { const c = jparse(info[busy.length + i]) || {}; taken.push({ id, byName: c.byName || 'Another member', by: c.by || '', state: c.state || 'scanning' }); }
          });
          if (mine.length) { await redis(...mine.map((id) => ['SET', P + 'scanlock:' + id, cid, 'XX', 'PX', ttl])); ok.push(...mine); }
        }
        const claims = {};
        // A scan taken from the shared line keeps what it was (so it can go back to the line if this tab stops).
        const prevItem = {};
        if (ok.length && st === 'scanning') {
          const pr = await redis(...ok.map((id) => ['HGET', P + 'scanclaims', id]));
          ok.forEach((id, i) => { const c = jparse(pr[i]); if (c && c.cid === cid && c.item) prevItem[id] = c.item; });
        }
        if (ok.length) {
          const until = Date.now() + ttl;
          // How far the scan has got, so whoever else opens the website sees it (sent with each heartbeat).
          const prog = b.p && typeof b.p === 'object' ? { done: Number(b.p.done) || 0, total: Number(b.p.total) || 0, msg: String(b.p.msg || '').slice(0, 120), at: now() } : null;
          // What kind of scan (rescan by hand, rescan all, SEO auto audit, chosen pages) and, for a tab's
          // whole line sent in order, each website's place in it.
          const kinds = b.k && typeof b.k === 'object' ? b.k : {};
          const KIND = /^(manual|bulk|seo|pages|update|ai|verify|recheck)$/;
          ok.forEach((id) => {
            const k = String(kinds[id] || (typeof b.k === 'string' ? b.k : '') || '');
            const pos = b.line ? ids.indexOf(id) + 1 : 0;
            // Why it joined the line, when, and the last time somebody moved it (kept short).
            const m0 = b.m && typeof b.m === 'object' && b.m[id] && typeof b.m[id] === 'object' ? b.m[id] : null;
            const meta = m0 ? { ...(m0.why ? { why: String(m0.why).slice(0, 160) } : {}), ...(m0.at && !isNaN(Date.parse(m0.at)) ? { qat: String(m0.at) } : {}),
              ...(m0.mv && m0.mv.n ? { mv: { n: String(m0.mv.n).slice(0, 60), at: String(m0.mv.at || '').slice(0, 40), to: Number(m0.mv.to) || 0 } } : {}) } : {};
            // auto: started by the app itself in this tab (AI credits came back…), not by the person signed in.
            claims[id] = { by: me.email, byName: me.name, cid, state: st, at: now(), until, ...(prog && ids.length === 1 ? { p: prog } : {}), ...(KIND.test(k) ? { k } : {}), ...(b.auto === true ? { auto: true } : {}), ...(pos ? { pos, of: ids.length } : {}), ...meta, ...(prevItem[id] ? { item: prevItem[id] } : {}) };
          });
          await redis(['HSET', P + 'scanclaims', ...ok.flatMap((id) => [id, JSON.stringify(claims[id])])]);
        }
        return res.status(200).json({ ok, taken, claims });
      }
      case 'scanRelease': {
        const cid = String(b.cid || '').slice(0, 40);
        const ids = [...new Set([].concat(b.ids || (b.id ? [b.id] : [])).map(String))].slice(0, 1000);
        if (!cid || !ids.length) return res.status(200).json({ ok: [] });
        const holders = await redis(...ids.map((id) => ['GET', P + 'scanlock:' + id]));
        const mine = ids.filter((id, i) => holders[i] === cid);
        if (mine.length) await redis(['DEL', ...mine.map((id) => P + 'scanlock:' + id)], ['HDEL', P + 'scanclaims', ...mine]);
        return res.status(200).json({ ok: mine });
      }
      case 'aiLock': {
        // Only one browser resumes a site's AI check at a time
        const [ok] = await redis(['SET', P + 'ailock:' + b.id, me.email, 'NX', 'PX', 10 * 60000]);
        return res.status(200).json({ ok: ok === 'OK' });
      }
      case 'aiUnlock': { await redis(['DEL', P + 'ailock:' + b.id]); return res.status(200).json({ ok: true }); }
      case 'patchSite': {
        const ch = b.changes || {};
        if (('status' in ch || 'assignee' in ch) && await denyUnless(res, me, 'site.manage', 'Your role does not allow changing a website\u2019s status or owner.')) return;
        const [raw] = await redis(['GET', P + 'site:' + b.id]);
        const site = unpackJSON(raw); if (!site) return res.status(404).json({ error: 'Not found' });
        if (isPrivate(site) && 'assignee' in ch && ch.assignee && normEmail(ch.assignee) !== normEmail(site.priv)) return res.status(400).json({ error: 'This audit is private: it can only be yours.' });
        const users = await listUsers();
        const nameOf = (e) => (e === '-' ? 'no one' : (users.find((u) => u.email === e) || {}).name || 'Unassigned');
        const siteName = site.businessName || site.siteId;
        const reason = String(b.reason || '').trim().slice(0, 300);
        if ('status' in ch && SITE_STATUSES.includes(ch.status) && ch.status !== site.status) {
          const was = site.status;
          await log(b.id, me, 'status', `changed website status from "${was}" to "${ch.status}"${reason ? ` · ${reason}` : ''}`);
          if (ch.status === 'Complete') { site.completedBy = me.email; site.completedByName = me.name; site.completedAt = now(); if (!isPrivate(site)) await bump(me.email, 'sitesComplete'); }
          if (was === 'Complete' && ch.status !== 'Complete') {
            // Someone reopened a finished audit: tell whoever completed it (and the assignee)
            for (const email of [...new Set([site.completedBy, site.assignee].filter((e) => e && e !== me.email))]) {
              await notify(email, { by: me.email, byName: me.name, siteId: b.id, siteName, kind: 'site-reopen', text: `Status changed from Complete to "${ch.status}"${reason ? ` · ${reason}` : ''}` });
            }
          }
          site.status = ch.status;
        }
        if ('assignee' in ch && ch.assignee !== site.assignee) {
          if (ch.assignee) site.people = [...new Set([...(site.people || []), ch.assignee])].slice(-40);
          const from = site.assignee, to = ch.assignee;
          const took = to === me.email && from && from !== me.email;
          await log(b.id, me, 'assign', to ? `${took ? 'took over this website from ' + nameOf(from) : 'assigned the website to ' + nameOf(to) + (from ? ' (was ' + nameOf(from) + ')' : '')}${reason ? ` · ${reason}` : ''}` : `removed the assignee (was ${nameOf(from)})`);
          if (from && from !== me.email) {
            await notify(from, { by: me.email, byName: me.name, siteId: b.id, siteName, kind: 'site-unassign',
              text: took ? `${me.name} took this website over from you${reason ? ` · ${reason}` : ''}` : `Reassigned to ${nameOf(to) || 'nobody'} by ${me.name}${reason ? ` · ${reason}` : ''}` });
          }
          if (to && to !== me.email) {
            await notify(to, { by: me.email, byName: me.name, siteId: b.id, siteName, kind: 'site-assign',
              text: `${me.name} assigned this website to you${from ? ` (was ${nameOf(from)})` : ''}${reason ? ` · ${reason}` : ''}` });
          }
          site.assignee = to;
        }
        site.updatedAt = now();
        await redis(['SET', P + 'site:' + b.id, packJSON(site)]);
        return res.status(200).json(await saveIndex(b.id));
      }
      /**
       * An audit item a person typed in.
       *
       * The scanner is good at what it can see and blind to everything else — a layout that is
       * subtly wrong, a logo at the wrong size, copy that reads badly. Those were previously
       * arguments in a chat window. This makes them an audit item like any other: numbered,
       * assignable, with a status, and carried through every rescan.
       */
      case 'addItem': {
        if (await denyUnless(res, me, 'item.add', 'Your role does not allow adding audit items.')) return;
        const l = await loadSite(b.siteId); if (!l) return res.status(404).json({ error: 'Not found' });
        const site = l.site;
        const message = String(b.message || '').trim().slice(0, 300);
        if (!message) return res.status(400).json({ error: 'Say what is wrong.' });
        const sev = ['critical', 'warning', 'info'].includes(b.severity) ? b.severity : 'warning';
        // A data: image, kept with the item. Capped, because a screenshot is evidence and not a
        // photo album, and the store is shared with everything else the app holds.
        const shot = String(b.shot || '');
        if (shot && !/^data:image\/(png|jpeg|jpg|webp);base64,/.test(shot)) return res.status(400).json({ error: 'That image is not a picture.' });
        if (shot.length > 1400000) return res.status(400).json({ error: 'That screenshot is too large — about 1MB is the limit.' });
        const f = {
          id: 'manual-' + newId(8),
          code: 'MANUAL', manual: true,
          severity: sev,
          category: String(b.category || 'Added by hand').slice(0, 60),
          message,
          detail: String(b.detail || (b.detailHtml ? richToText(cleanRichHtml(b.detailHtml)) : '')).slice(0, 2000),
          ...(b.detailHtml ? { detailHtml: cleanRichHtml(b.detailHtml).slice(0, 20000) } : {}),
          path: String(b.path || '/').slice(0, 200),
          device: ['desktop', 'tablet', 'mobile'].includes(b.device) ? b.device : '',
          pages: [String(b.path || '/').slice(0, 200)],
          shot,
          by: me.email, byName: me.name, at: now(),
        };
        const [seqRaw] = await redis(['GET', P + 'seq:' + b.siteId]);
        const seq = Number(seqRaw || 0) + 1;
        site.findings = (site.findings || []).concat(f);
        site.updatedAt = now();
        await redis(['SET', P + 'site:' + b.siteId, packJSON(site)], ['HSET', P + 'fnum:' + b.siteId, f.id, String(seq)], ['SET', P + 'seq:' + b.siteId, String(seq)]);
        await log(b.siteId, me, 'item', `added audit item #${seq} by hand — ${message.slice(0, 120)}`);
        return res.status(200).json({ finding: f, num: seq, summary: await saveIndex(b.siteId) });
      }

      case 'removeItem': {
        const l = await loadSite(b.siteId); if (!l) return res.status(404).json({ error: 'Not found' });
        const site = l.site;
        const f = (site.findings || []).find((x) => x.id === b.findingId);
        if (!f || !f.manual) return res.status(404).json({ error: 'That is not an item anyone added by hand.' });
        // Your own always; anybody's with the permission.
        if (f.by !== me.email && await denyUnless(res, me, 'item.add', 'You can only remove items you added yourself.')) return;
        site.findings = site.findings.filter((x) => x.id !== b.findingId);
        site.updatedAt = now();
        await redis(['SET', P + 'site:' + b.siteId, packJSON(site)], ['HDEL', P + 'fnum:' + b.siteId, b.findingId]);
        await log(b.siteId, me, 'item', `removed the hand-written audit item — ${String(f.message || '').slice(0, 120)}`);
        return res.status(200).json({ summary: await saveIndex(b.siteId) });
      }

      /**
       * QA disagreeing with a call somebody already made.
       *
       * Two cases, and they are the same shape: an item marked Done that is still wrong on the live
       * website, and a False alarm that was a real finding. Both are a person saying "this was
       * closed and should not have been", and in both cases the person who closed it should hear
       * about it rather than find out in a meeting.
       */
      case 'challenge': {
        if (await denyUnless(res, me, 'item.status', 'Your role does not allow changing audit item statuses.')) return;
        const l = await loadSite(b.siteId); if (!l) return res.status(404).json({ error: 'Not found' });
        const site = l.site;
        const f = (site.findings || []).find((x) => x.id === b.findingId);
        if (!f) return res.status(404).json({ error: 'That item is not here.' });
        const was = f.status || '';
        if (!['done', 'false'].includes(was)) return res.status(400).json({ error: 'That item is not marked Done or False alarm, so there is nothing to disagree with.' });
        const why = String(b.why || '').trim().slice(0, 600);
        if (!why) return res.status(400).json({ error: 'Say what is still wrong — the person who closed it will read this.' });
        const whoClosed = f.statusBy || '';
        f.status = '';
        f.challenge = { was, by: me.email, byName: me.name, at: now(), why, of: whoClosed };
        f.statusBy = ''; f.statusAt = '';
        site.updatedAt = now();
        await redis(['SET', P + 'site:' + b.siteId, packJSON(site)],
          // The status lives in fstate, not on the item: without this the item read back as Done.
          ['HSET', P + 'fstate:' + b.siteId, f.id, JSON.stringify({ status: 'open', assignee: f.assignee || '', updatedBy: me.email, updatedAt: now(), auto: 'challenged', autoRef: whoClosed, autoAt: now() })]);
        const [numRaw] = await redis(['HGET', P + 'fnum:' + b.siteId, f.id]);
        const num = Number(numRaw || 0);
        const label = was === 'done' ? 'marked Done but still wrong' : 'called a False alarm but it is real';
        await log(b.siteId, me, 'item', `reopened #${num} — ${label}: ${why.slice(0, 160)}`);
        if (whoClosed && whoClosed !== me.email) {
          await notifyUser(whoClosed, {
            kind: 'challenge', by: me.email, byName: me.name,
            text: `${me.name} reopened #${num} on ${site.businessName || site.siteId} — ${label}`,
            link: `#/site/${b.siteId}/findings/${num}`,
          }).catch(() => {});
        }
        return res.status(200).json({ finding: f, num, summary: await saveIndex(b.siteId) });
      }

      case 'patchFinding': {
        const ch = b.changes || {};
        if ('status' in ch && await denyUnless(res, me, 'item.status', 'Your role does not allow changing audit item statuses.')) return;
        if ('assignee' in ch && await denyUnless(res, me, 'item.assign', 'Your role does not allow assigning audit items.')) return;
        const l = await loadSite(b.siteId); if (!l) return res.status(404).json({ error: 'Not found' });
        // A private audit's items go to its owner only.
        if (isPrivate(l.site) && 'assignee' in ch && ch.assignee && ch.assignee !== '-' && normEmail(ch.assignee) !== normEmail(l.site.priv)) return res.status(400).json({ error: 'This audit is private: its items can only be yours.' });
        const ids = [].concat(b.findingIds || []);
        const users = await listUsers();
        const nameOf = (e) => (users.find((u) => u.email === e) || {}).name || 'Unassigned';
        const cmds = []; const touched = [];
        l.site.findings.filter((f) => ids.includes(f.id)).forEach((f) => {
          const next = { status: f.status, assignee: f.assignee, updatedAt: now(), updatedBy: me.email };
          if (f.stAt) Object.assign(next, { stAt: f.stAt, stBy: f.stBy || '', stFor: f.status });
          if ('status' in ch && FSTATUS.includes(ch.status) && ch.status !== f.status) { next.status = ch.status; Object.assign(next, { stAt: now(), stBy: me.email, stFor: ch.status }); touched.push({ f, kind: 'status', from: f.status, to: ch.status }); }
          if ('assignee' in ch && ch.assignee !== f.assignee) { next.assignee = ch.assignee; touched.push({ f, kind: 'assign', to: ch.assignee }); }
          // Whoever changes an item's status takes it: it is assigned to them (said in the same activity line).
          else if (!('assignee' in ch) && next.status !== f.status && f.assignee !== me.email) { next.assignee = me.email; const st = touched.find((t) => t.f === f && t.kind === 'status'); if (st) st.took = true; }
          cmds.push(['HSET', P + 'fstate:' + b.siteId, f.id, JSON.stringify(next)]);
        });
        if (cmds.length) await redis(...cmds);
        // An auto-audit item called a False alarm is "not a problem" for the auto audit too, so the
        // live website is not flagged for it again; taking the False alarm back undoes that.
        const liveRuled = touched.filter((t) => t.kind === 'status' && t.f.code === 'AUTO_LIVE' && t.f.liveKey && l.site.siteId && (t.to === 'false' || t.from === 'false'));
        if (liveRuled.length) {
          try {
            const w = await import('./_watch.js');
            for (const t of liveRuled) { if (t.to === 'false') await w.markOk(l.site.siteId, t.f.liveKey); else await w.unmarkOk(l.site.siteId, t.f.liveKey); }
          } catch (e) { /* the status change stands either way */ }
        }
        // False alarms feed the admins' review list, so the checks can be improved
        const faCmds = [];
        // …except a private audit's: its False alarms stay on it (the admins never see them).
        const faTouched = isPrivate(l.site) ? [] : touched.filter((t) => t.kind === 'status' && (t.to === 'false' || t.from === 'false'));
        const faKeys = faTouched.map((t) => b.siteId + ':' + t.f.id);
        const faOld = faKeys.length ? (await redis(['HMGET', P + 'fa', ...faKeys]))[0] || [] : [];
        const faValue = [];
        const note = String(ch.note || '').trim().slice(0, 1000);
        faTouched.forEach((t, k) => {
          const key = b.siteId + ':' + t.f.id;
          const old = jparse(faOld[k]);
          const f = t.f;
          const rec = old || { key, siteId: b.siteId, siteRef: l.site.siteId, findingId: f.id, status: 'new', comments: [], createdAt: now() };
          Object.assign(rec, {
            siteName: l.site.businessName || l.site.siteId, num: f.num, code: f.code, category: f.category, severity: f.severity, message: f.message,
            found: String(f.found || '').slice(0, 300), expected: String(f.expected || '').slice(0, 300), selector: f.selector, path: f.path, location: f.location,
            ai: f.ai ? { verdict: f.ai.verdict, reason: String(f.ai.reason || '').slice(0, 200) } : undefined,
          });
          if (t.to === 'false') { Object.assign(rec, { active: true, markedBy: me.email, markedByName: me.name, markedAt: now() }); if (note) rec.reason = note; if (old && old.status === 'done') rec.status = 'new'; }
          else { rec.active = false; rec.unmarkedBy = me.name; rec.unmarkedAt = now(); }
          faCmds.push(['HSET', P + 'fa', key, JSON.stringify(rec)]);
          faValue.push(rec);
        });
        if (faCmds.length) await redis(...faCmds);
        // Indexed by the value itself, so the next audit that flags the same number can say
        // "this was marked a False alarm before, and here is the reason".
        for (const rec of faValue) { if (rec.active) await rememberFalseAlarm(rec); else await forgetFalseAlarm(rec); }
        const marked = isPrivate(l.site) ? [] : touched.filter((t) => t.kind === 'status' && t.to === 'false');
        if (marked.length) {
          for (const a of users.filter((u) => u.role === 'admin' && u.status === 'active' && u.email !== me.email)) {
            await notify(a.email, { by: me.email, byName: me.name, siteId: b.siteId, siteName: l.site.businessName || l.site.siteId, findingNum: marked[0].f.num,
              kind: 'false-alarm', faKey: b.siteId + ':' + marked[0].f.id, text: (note ? note + ' · ' : '') + marked[0].f.message });
          }
          // The reason belongs on the item, not only in the admins' queue: the next person to open
          // #42 should read why it was dismissed without going looking for it.
          if (note) for (const t of marked) await itemComment(b.siteId, me, t.f.id, t.f.num, `**Marked False alarm** — ${note}`);
        }
        // Per-person counters (Done / False alarm / On hold / For clarification), for the team stats
        const FIELD = { done: 'itemsDone', false: 'itemsFalse', hold: 'itemsHold', clarification: 'itemsClarify', open: 'itemsReopen' };
        // A private audit counts in nobody's numbers.
        if (!isPrivate(l.site)) for (const t of touched.filter((x) => x.kind === 'status')) await bump(me.email, FIELD[t.to] || '');
        for (const t of touched.slice(0, 20)) {
          if (t.kind === 'status') await log(b.siteId, me, 'item-status', `changed #${t.f.num} from "${FLABEL[t.from]}" to "${FLABEL[t.to]}"${t.to === 'false' && note ? ` (reason: ${note.slice(0, 120)})` : ''}${t.took ? `, and it is now assigned to ${me.name}${t.f.assignee ? ` (was ${nameOf(t.f.assignee)})` : ''}` : ''}`, { findingId: t.f.id, findingNum: t.f.num });
          else {
            await log(b.siteId, me, 'item-assign', `assigned #${t.f.num} to ${nameOf(t.to)}`, { findingId: t.f.id, findingNum: t.f.num });
            if (t.to && t.to !== '-' && t.to !== me.email) await notify(t.to, { by: me.email, byName: me.name, siteId: b.siteId, siteName: l.site.businessName || l.site.siteId, findingNum: t.f.num, kind: 'assign', text: t.f.message });
          }
        }
        { const to = touched.filter((t) => t.kind === 'assign' && t.to && t.to !== '-').map((t) => t.to); if (to.length) await bringIn(b.siteId, me, to, 'assigned'); }
        { const sum = await saveIndex(b.siteId); const [sv] = await redis(['GET', P + 'ver:s:' + b.siteId]); return res.status(200).json(Object.assign({}, sum, { siteVer: String(sv || 0) })); }
      }
      case 'recheck': {
        // The result of rechecking a few selected items, from the browser that rescanned just their
        // pages. Same rules as a full rescan, applied only to these items:
        //   gone  + still open          → closed as Done ('recheck-gone'), so a later scan can reopen it
        //   still + somebody marked Done → reopened ('still-there'), and whoever marked it Done is told
        //   anything else               → status left alone; the result is recorded so the row can say so
        // False alarms, hand-written items and "AI check pending" items are never judged here.
        if (await denyUnless(res, me, 'item.status', 'Your role does not allow changing audit item statuses.')) return;
        const l = await loadSite(b.siteId); if (!l) return res.status(404).json({ error: 'Not found' });
        const results = b.results && typeof b.results === 'object' ? b.results : {};
        const [rawSt] = await redis(['HGETALL', P + 'fstate:' + b.siteId]);
        const prev = pairs(rawSt, true);
        const at = now();
        const writes = []; const fixed = []; const still = []; const stillBy = {};
        l.site.findings.forEach((f) => {
          const r = results[f.id];
          if (!['gone', 'still'].includes(r) || f.gone || f.manual || /^AI_PENDING/.test(String(f.code))) return;
          const cur = Object.assign({ status: f.status, assignee: f.assignee || '' }, prev[f.id] || {});
          if (cur.status === 'false') return;
          const rc = { at, by: me.email, r };
          if (r === 'gone' && cur.status !== 'done') {
            writes.push(f.id, JSON.stringify(Object.assign({}, cur, { status: 'done', updatedBy: me.email, updatedAt: at, auto: 'recheck-gone', rc })));
            fixed.push(f.num);
          } else if (r === 'still' && cur.status === 'done') {
            writes.push(f.id, JSON.stringify({ status: 'open', assignee: cur.assignee || '', updatedBy: me.email, updatedAt: at,
              auto: 'still-there', autoRef: cur.updatedBy || '', autoAt: cur.updatedAt || '', rc }));
            const who = cur.updatedBy || '';
            (stillBy[who] = stillBy[who] || []).push(Number(f.num) || 0);
          } else {
            writes.push(f.id, JSON.stringify(Object.assign({}, cur, { rc })));
            if (r === 'still') still.push(f.num);
          }
        });
        if (writes.length) await redis(['HSET', P + 'fstate:' + b.siteId, ...writes]);
        const tag = (ns) => ns.slice().sort((a, c) => a - c).map((n) => '#' + n).join(', ');
        const reopened = Object.values(stillBy).flat();
        if (fixed.length) await log(b.siteId, me, 'item-status', `rechecked ${tag(fixed)}: no longer on the website — closed as Done`);
        if (reopened.length) {
          await log(b.siteId, me, 'item-status', `rechecked ${tag(reopened)}: marked Done but still on the website — reopened`);
          const where = l.site.businessName || l.site.siteId || 'a website';
          for (const [who, ns] of Object.entries(stillBy)) {
            if (!who || who === me.email) continue;
            await notifyUser(who, {
              kind: 'challenge', by: me.email, byName: me.name,
              text: `${me.name} rechecked ${where}: ${ns.length === 1 ? '#' + ns[0] + ', which you marked Done, is' : ns.length + ' items you marked Done (' + tag(ns) + ') are'} still on the website, so ${ns.length === 1 ? 'it was' : 'they were'} reopened.`,
              link: `#/site/${b.siteId}/findings${ns.length === 1 ? '/' + ns[0] : ''}`,
            }).catch(() => {});
          }
        }
        return res.status(200).json(Object.assign(await saveIndex(b.siteId), { recheck: { fixed: fixed.length, reopened: reopened.length, still: still.length } }));
      }
      case 'comment': {
        const l = await loadSite(b.siteId); if (!l) return res.status(404).json({ error: 'Not found' });
        const text = String(b.text || '').slice(0, 5000);
        const images = [].concat(b.images || []).filter((u) => /^\/api\/img\?id=[\w-]+$/.test(u)).slice(0, 8);
        if (!text.trim() && !images.length) return res.status(400).json({ error: 'Write something or attach an image' });
        const target = b.target && b.target !== 'site' ? b.target : 'site';
        const finding = target !== 'site' ? l.site.findings.find((f) => f.id === target) : null;
        if (target !== 'site' && !finding) return res.status(404).json({ error: 'Audit item not found' });
        const users = (await listUsers()).filter((u) => u.status === 'active');
        // @Admins is one token that means everyone who can answer. Expanded here rather than in the
        // browser, so who it reaches is decided by the member list as it stands right now.
        // On a private audit nobody else can be mentioned: they could not open it.
        const asked = isPrivate(l.site) ? [] : [].concat(b.mentions || []);
        const mentions = [];
        asked.forEach((e) => {
          if (e === GROUP_ADMINS) { users.filter((u) => u.role === 'admin').forEach((u) => { if (!mentions.includes(u.email)) mentions.push(u.email); }); return; }
          if (users.some((u) => u.email === e) && !mentions.includes(e)) mentions.push(e);
        });
        let replyTo = null;
        if (b.replyTo) {
          const parent = l.comments.find((c) => c.id === b.replyTo);
          if (parent) replyTo = { id: parent.id, by: parent.by, byName: parent.byName, excerpt: String(parent.text || (parent.images && parent.images.length ? '[image]' : '')).slice(0, 160) };
        }
        const c = { id: newId(8), siteId: b.siteId, target, findingNum: finding ? finding.num : null, by: me.email, byName: me.name, text, images, mentions, replyTo, createdAt: now() };
        if (asked.includes(GROUP_ADMINS)) c.groups = ['admins'];
        await redis(['HSET', P + 'cmt:' + b.siteId, c.id, JSON.stringify(c)]);
        const where = finding ? ` on #${finding.num}` : '';
        await log(b.siteId, me, replyTo ? 'reply' : (finding ? 'item-comment' : 'comment'), replyTo ? `replied to ${replyTo.byName}${where}` : (finding ? `commented on #${finding.num}` : 'added a comment'), { commentId: c.id, findingId: finding ? finding.id : null, findingNum: finding ? finding.num : null });
        if (mentions.length) await bringIn(b.siteId, me, mentions, 'mentioned');
        // Notifications: people mentioned + the person being replied to
        const siteName = l.site.businessName || l.site.siteId;
        const link = `${appUrl(req)}/#/site/${b.siteId}${finding ? '/item/' + finding.num : '/comments'}`;
        const recipients = new Map();
        mentions.forEach((e) => recipients.set(e, 'mention'));
        if (replyTo && replyTo.by !== me.email && !recipients.has(replyTo.by)) recipients.set(replyTo.by, 'reply');
        for (const [email, kind] of recipients) {
          if (email === me.email) continue;
          await notify(email, { by: me.email, byName: me.name, siteId: b.siteId, siteName, commentId: c.id, findingNum: finding ? finding.num : null, kind, text: plainMentions(text).slice(0, 200) });
          if (!(await wantsEmail(email, kind))) continue;
          await sendEmail(email, `${me.name} ${kind === 'mention' ? 'mentioned you' : 'replied to you'} on ${siteName}${where}`,
            emailShell(`${esc(me.name)} ${kind === 'mention' ? 'mentioned you' : 'replied to you'}`, `<p style="color:#5d6572">${esc(siteName)}${esc(where)}</p>
              <blockquote style="border-left:3px solid #2563eb;margin:0;padding:8px 12px;background:#f1f3f6">${esc(plainMentions(text).slice(0, 600)).replace(/\n/g, '<br>')}</blockquote>
              <p><a href="${link}" style="display:inline-block;background:#2563eb;color:#fff;padding:9px 14px;border-radius:8px;text-decoration:none">Open in Duda Site Auditor</a></p>`)).catch(() => {});
        }
        await saveIndex(b.siteId);
        return res.status(200).json(c);
      }
      case 'deleteComment': {
        const [raw] = await redis(['HGET', P + 'cmt:' + b.siteId, b.commentId]);
        const c = jparse(raw); if (!c) return res.status(404).json({ error: 'Not found' });
        if (c.by !== me.email && !(await can(me, 'comment.delete'))) return res.status(403).json({ error: 'You can only delete your own comments' });
        const imgKeys = (c.images || []).map((u) => P + 'img:' + String(u).split('id=')[1]).filter((k) => !k.endsWith('undefined'));
        if (imgKeys.length) await redis(['DEL', ...imgKeys]); // screenshots are the largest items in the database
        Object.assign(c, { deleted: true, text: '', images: [], deletedBy: me.email, deletedAt: now() });
        await redis(['HSET', P + 'cmt:' + b.siteId, c.id, JSON.stringify(c)]);
        await log(b.siteId, me, 'comment-delete', `deleted a comment${c.findingNum ? ' on #' + c.findingNum : ''}`, { findingNum: c.findingNum });
        await saveIndex(b.siteId);
        return res.status(200).json({ ok: true });
      }
      case 'deleteSite': {
        const [raw] = await redis(['GET', P + 'site:' + b.id]);
        const site = unpackJSON(raw); if (!site) return res.status(404).json({ error: 'Not found' });
        if (!(await can(me, 'site.remove')) && site.addedBy !== me.email) return res.status(403).json({ error: 'Your role does not allow removing a website somebody else added.' });
        const reason = String(b.reason || '').trim().slice(0, 400);
        const whoList = await listUsers();
        const whoName = (e) => (whoList.find((u) => u.email === e) || {}).name || '';
        const [cm, fst] = await redis(['HVALS', P + 'cmt:' + b.id], ['HGETALL', P + 'fstate:' + b.id]);
        const stateOf = pairs(fst, true);
        const imgKeys = [].concat(...(cm || []).map((x) => (jparse(x) || {}).images || [])).map((u) => P + 'img:' + String(u).split('id=')[1]);
        // Keep a small record of what was removed, so months later anyone can see what it was and why.
        const f = site.findings || [];
        const cleared = (x) => { const st = (stateOf[x.id] || {}).status || x.status || 'open'; return st === 'done' || st === 'false'; };
        const card = { id: b.id, siteId: site.siteId, businessName: site.businessName || '', url: site.url || '', domain: site.domain || '',
          status: site.status || '', assignee: site.assignee || '', assigneeName: whoName(site.assignee), addedBy: site.addedBy || '', addedByName: site.addedByName || whoName(site.addedBy),
          completedBy: site.completedBy || '', completedByName: site.completedByName || '', completedAt: site.completedAt || '', addedAt: site.createdAt || site.addedAt || '',
          findings: f.length, cleared: f.filter(cleared).length, comments: (cm || []).length,
          removedBy: me.email, removedByName: me.name, removedAt: now(), reason, ...(site.priv ? { priv: site.priv } : {}) };
        await redis(['DEL', P + 'site:' + b.id, P + 'fstate:' + b.id, P + 'fnum:' + b.id, P + 'fadd:' + b.id, P + 'seq:' + b.id, P + 'cmt:' + b.id, P + 'act:' + b.id, P + 'ailock:' + b.id, P + 'scanlock:' + b.id, P + 'ver:s:' + b.id, ...imgKeys],
          ['HDEL', P + 'index', b.id], ['HDEL', P + 'pindex', b.id], ['HDEL', P + 'scanclaims', b.id], ['HDEL', LINE, b.id], ['HDEL', LORD, b.id], ['HSET', P + 'removed', b.id, JSON.stringify(card)], ['INCR', P + 'ver:index']);
        await trimRemoved();
        if (!isPrivate(site)) await globalLog(me, 'site-delete', `removed the audit for ${site.businessName ? site.businessName + ' (' + site.siteId + ')' : site.siteId} from the Audits list${reason ? ` · ${reason}` : ''}`,
          { siteRef: site.siteId, siteName: site.businessName || '', addedByName: site.addedByName || '', findings: f.length, reason });
        // Whoever had a stake in it should hear about it rather than find it gone.
        const tell = [...new Set([site.assignee, site.addedBy, site.completedBy].filter((e) => e && e !== me.email))];
        await Promise.all(tell.map((email) => notify(email, { kind: 'site-removed', by: me.email, byName: me.name, siteId: '', siteName: site.businessName || site.siteId,
          text: `${me.name} removed this audit from the Audits list${reason ? ` · ${reason}` : ''}. The website itself is untouched in Duda.` })));
        return res.status(200).json({ ok: true });
      }
      case 'readNotifs':
        await redis(['SET', P + 'notifseen:' + me.email, now()]);
        return res.status(200).json({ ok: true });
      default:
        return res.status(400).json({ error: 'Unknown op' });
    }
  } catch (e) {
    return res.status(500).json({ error: String(e.message || e) });
  }
}
export default metered('store', handler);
