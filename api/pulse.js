// POST /api/pulse { lastActive: ISO }  — heartbeat sent every ~90s while the app is open.
// Returns who is online (presence) + this user's notifications in one round trip.
import { metered, redis, P, readBody, requireUser, jparse, now, isCopy } from './_lib.js';
import { TIDY_VERSION } from './_leads.js';

// Which website / audit item this person has open right now (shown in Team status)
function where(w) {
  if (!w || typeof w !== 'object' || !w.siteKey) return null;
  return { siteKey: String(w.siteKey).slice(0, 40), name: String(w.name || '').slice(0, 120), item: Number(w.item) || null, tab: String(w.tab || '').slice(0, 20) };
}

async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  const me = await requireUser(req, res);
  if (!me) return;
  try {
    const b = readBody(req);
    let active = b.lastActive && !isNaN(Date.parse(b.lastActive)) ? new Date(Math.min(Date.parse(b.lastActive), Date.now())).toISOString() : now();
    // Notifications are only read when the browser asks (first load, bell opened, a realtime nudge, or every few beats)
    const wantNotifs = b.notifs !== false;
    const cmds = [['HSET', P + 'presence', me.email, JSON.stringify({ seen: now(), active, name: me.name, where: where(b.where) })], ['HGETALL', P + 'presence'],
      // Rides along with the heartbeat: one number that changes whenever a Duda comment arrives,
      // so open browsers notice without anyone clicking Refresh and without an extra request.
      ['GET', P + 'ver:cmt'],
      // Changes what somebody may do. An open browser notices on the next beat rather than the next reload.
      ['GET', P + 'ver:access'],
      // Whether the form-history catch-up has anything to do. Riding on the heartbeat costs two
      // commands; the separate 20-second check it replaces cost a dozen, three times a minute, in
      // every open tab — including the ones nobody was looking at.
      ['HLEN', P + 'leadq'], ['GET', P + 'leadtidy:all'],
      // How many websites the live content check still has to read (one number, kept by the check itself).
      ['GET', P + 'cwdue'],
      // And the automatic online presence checks still to do today (when switched on): open tabs run them too.
      ['GET', P + 'presence:due']];
    if (wantNotifs) cmds.push(['LRANGE', P + 'notif:' + me.email, 0, 49], ['GET', P + 'notifseen:' + me.email]);
    const [, pres, cmtVer, accessVer, lqLen, tidyV, wDue, pDue, list, seen] = await redis(...cmds);
    const presence = {};
    for (let i = 0; pres && i < pres.length; i += 2) presence[pres[i]] = jparse(pres[i + 1], {});
    const items = (list || []).map((x) => jparse(x)).filter(Boolean);
    // Every scan running or waiting anywhere (who, which website, how far), for the scan line.
    const [cl, ap, lineN, pidx] = await redis(['HGETALL', P + 'scanclaims'], ['GET', P + 'autopause'], ['HLEN', P + 'line'], ['HGETALL', P + 'pindex']);
    // A private audit being scanned is shown to its owner only.
    const priv = {};
    for (let i = 0; pidx && i < pidx.length; i += 2) { const x = jparse(pidx[i + 1]); if (x && x.priv) priv[pidx[i]] = String(x.priv).toLowerCase(); }
    const claims = {};
    for (let i = 0; cl && i < cl.length; i += 2) {
      const c = jparse(cl[i + 1]); if (!(c && c.until > Date.now())) continue;
      // Somebody else's private audit is not there at all.
      if (priv[cl[i]] && priv[cl[i]] !== String(me.email).toLowerCase()) continue;
      claims[cl[i]] = c;
    }
    return res.status(200).json({ presence, serverTime: now(), claims, autoPause: jparse(ap) || null, lineN: Number(lineN || 0), cmtVer: String(cmtVer || 0), accessVer: String(accessVer || 0),
      lq: isCopy() ? { pending: 0, tidyDone: true } : { pending: Number(lqLen || 0), tidyDone: tidyV === TIDY_VERSION }, wq: isCopy() ? 0 : Number(wDue || 0) + Number(pDue || 0), notifs: wantNotifs ? { items, unread: items.filter((n) => !seen || n.at > seen).length } : null });
  } catch (e) {
    return res.status(500).json({ error: String(e.message || e) });
  }
}
export default metered('pulse', handler);
