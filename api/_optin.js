// Opt-in form blocking submissions (an auto audit that rides on the website reading in _watch.js).
//
// Our Duda websites use the Pathfinder widget, which adds hidden UTM fields just before a form's Submit
// button. On some forms the Submit button is wrongly nested inside the opt-in field (.optinwrapper), so
// the UTM fields land in there too and the form cannot be submitted.
//
// The UTM fields are added by JavaScript after the page loads: they are NOT in the fetched HTML and are
// never used here. What decides it is whether Submit sits inside the opt-in, and whether Pathfinder
// tracks that form (its [data-widget-config], base64 JSON with a "trackforms" list).
//
// Read only: pages are opened with a plain GET. No form is ever submitted and nothing is changed.
// Limit: a form in a popup, or added by JavaScript, may not be in the HTML at all.
import * as cheerio from 'cheerio';

/** The detection, as specified (tested on the real websites). One row per form on the page. */
export function checkTrappedForms(html) {
  const $ = cheerio.load(html);
  let config = null;
  $('[data-widget-config]').each((_, el) => {
    if (config) return;
    try {
      const raw = Buffer.from($(el).attr('data-widget-config'), 'base64').toString('utf8');
      const c = JSON.parse(raw);
      if (Array.isArray(c.trackforms)) config = c;
    } catch { /* not Pathfinder's */ }
  });
  const hasFix = html.includes('getSubmitAnchor'); // Pathfinder v19 or later
  const results = [];
  $('.dmform').each((_, el) => {
    const form = $(el);
    if (!form.find('form').length) return;
    const optIn = form.find('.optinwrapper').first();
    const submit = form.find('.dmformsubmit').first();
    const submitTrapped = submit.closest('.optinwrapper').length > 0;
    const entry = config && !config.disableutm
      ? config.trackforms.find((t) => t.formclass && form.hasClass(String(t.formclass).trim()))
      : null;
    const trackedFields = entry
      ? Object.keys(entry).filter((k) => k.startsWith('track_') && entry[k]).map((k) => k.slice(6))
      : [];
    let status = 'OK';
    if (!submit.length) status = 'NO_SUBMIT_BUTTON';
    else if (!optIn.length) status = 'NO_OPT_IN';
    else if (submitTrapped && trackedFields.length) status = hasFix ? 'FIXED_BY_PATHFINDER' : 'AFFECTED';
    else if (submitTrapped) status = 'BROKEN_HTML_NOT_TRACKED';
    results.push({
      formId: form.attr('id'),
      formTitle: form.find('.dmform-title').first().text().trim(),
      optInRequired: optIn.closest('.dmforminput').hasClass('required'),
      submitTrapped, trackedFields, status,
    });
  });
  return results;
}

/** How each status is reported. OK and NO_OPT_IN pass (counted as checked, never listed). */
export const OPTIN_STATUS = {
  AFFECTED: { sev: 'critical', check: 'optin.affected', label: 'The form is likely not submitting: its Submit button is inside the opt-in field, and Pathfinder adds its UTM fields there' },
  NO_SUBMIT_BUTTON: { sev: 'critical', check: 'optin.nosubmit', label: 'The form has no Submit button' },
  BROKEN_HTML_NOT_TRACKED: { sev: 'warning', check: 'optin.broken', label: 'Works now, but its Submit button is inside the opt-in field: it will break if Pathfinder tracks this form' },
  FIXED_BY_PATHFINDER: { sev: 'info', check: 'optin.fixed', label: 'The HTML is still broken (Submit inside the opt-in field), but Pathfinder works around it' },
};
export const optinPass = (status) => !OPTIN_STATUS[status];
const SEV_RANK = { critical: 0, warning: 1, info: 2 };
export const OPTIN_LIMIT = 'Forms in popups, or added to the page by JavaScript, may not be in the page HTML and so are not checked. The UTM fields themselves are added by JavaScript after the page loads and are not used.';

/** Blog pages are left out of this check: /blog, anything under /blog/, and pages Duda marks as blog posts. */
export function isBlogPage(path, html) {
  const p = String(path || '').toLowerCase().split(/[?#]/)[0].replace(/\/+$/, '');
  if (p === '/blog' || p.startsWith('/blog/')) return true;
  const h = String(html || '');
  return /pageType\s*:\s*['"]BLOG_LAYOUT['"]/.test(h) || /data-blog-template|data-blog-post-alias/.test(h);
}

/**
 * The opt-in check for one page, added to a website's running tally.
 * tally: { rows: { key: row }, checked, failed: [path], pages }  (kept small: it is saved between runs)
 */
export function optinPage(tally, html, path, checks) {
  if (isBlogPage(path, html)) return tally;
  tally.pages = (tally.pages || 0) + 1;
  let forms = [];
  try { forms = checkTrappedForms(html); } catch (e) { tally.failed = (tally.failed || []).concat([{ path, why: 'the page could not be read as HTML' }]).slice(0, 50); return tally; }
  forms.forEach((f) => {
    tally.checked = (tally.checked || 0) + 1;
    const how = OPTIN_STATUS[f.status];
    if (!how || (checks && checks[how.check] === false)) return;
    // The same form (same ID) on many pages, such as a footer form, is one row listing the pages.
    const key = f.formId ? 'id:' + f.formId : 'p:' + path + '#' + (f.formTitle || '');
    const rows = tally.rows || (tally.rows = {});
    const row = rows[key];
    if (row) {
      if (!row.pages.includes(path)) { row.pageN = (row.pageN || row.pages.length) + 1; if (row.pages.length < 30) row.pages.push(path); }
      return;
    }
    if (Object.keys(rows).length >= 40) return;
    rows[key] = { formId: f.formId || '', formTitle: String(f.formTitle || '').slice(0, 120), status: f.status, sev: how.sev, optInRequired: !!f.optInRequired, trackedFields: f.trackedFields.slice(0, 12), pages: [path], pageN: 1 };
  });
  return tally;
}
/** A page that failed twice: "Could not check" (never a pass). */
export function optinFailed(tally, path, why) {
  if (isBlogPage(path, '')) return tally;
  const list = tally.failed || (tally.failed = []);
  if (list.length < 50 && !list.some((x) => x.path === path)) list.push({ path, why: String(why || 'could not be opened').slice(0, 120) });
  return tally;
}
/** The tally as saved with the website's result: rows Critical first. */
export function optinResult(tally, at) {
  const forms = Object.values((tally && tally.rows) || {}).sort((a, b) => SEV_RANK[a.sev] - SEV_RANK[b.sev] || String(a.pages[0]).localeCompare(String(b.pages[0])));
  return { at: at || Date.now(), pages: (tally && tally.pages) || 0, checked: (tally && tally.checked) || 0, forms, failed: (tally && tally.failed) || [] };
}
