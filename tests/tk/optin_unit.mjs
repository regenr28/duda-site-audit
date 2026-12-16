// Opt-in form blocking submissions: the detection (as specified) and the per-website tally.
// Usage: node optin_unit.mjs <app>
const APP = process.argv[2];
const O = await import(APP + '/api/_optin.js');
let ok = true;
const check = (c, label) => { console.log((c ? 'PASS ' : 'FAIL ') + label); ok = ok && !!c; };
const cfg = (o) => Buffer.from(JSON.stringify(o)).toString('base64');
const PF = (forms, extra = {}) => `<div data-widget-config="${cfg(Object.assign({ trackforms: forms }, extra))}"></div>`;
// A Duda form. trapped: Submit inside the opt-in wrapper.
const form = ({ id = 'f1', cls = 'quoteform', title = 'Get a Free Quote', optin = true, trapped = false, submit = true, required = false }) => `
<div class="dmform ${cls}" id="${id}"><h3 class="dmform-title">${title}</h3><form>
  <div class="dmforminput${required ? ' required' : ''}"><input name="name"></div>
  ${optin ? `<div class="dmforminput${required ? ' required' : ''}"><div class="optinwrapper"><input type="checkbox"> I agree to receive texts${trapped && submit ? '<div class="dmformsubmit"><input type="submit" value="Send"></div>' : ''}</div></div>` : ''}
  ${!trapped && submit ? '<div class="dmformsubmit"><input type="submit" value="Send"></div>' : ''}
</form></div>`;
const page = (body, extra = '') => `<html><body>${body}${extra}</body></html>`;
const track = [{ formclass: 'quoteform ', track_utm_source: true, track_utm_medium: true, track_gclid: false }];
const st = (html) => O.checkTrappedForms(html).map((r) => r.status);
check(st(page(form({ trapped: true }) + PF(track)))[0] === 'AFFECTED', 'Submit inside the opt-in on a tracked form (formclass with a trailing space): AFFECTED');
check(JSON.stringify(O.checkTrappedForms(page(form({ trapped: true }) + PF(track)))[0].trackedFields) === '["utm_source","utm_medium"]', '…tracked fields are the ones switched on');
check(st(page(form({ trapped: true }) + PF(track), '<script>function getSubmitAnchor(){}</script>'))[0] === 'FIXED_BY_PATHFINDER', 'with Pathfinder v19+ (getSubmitAnchor): FIXED_BY_PATHFINDER');
check(st(page(form({ trapped: true })))[0] === 'BROKEN_HTML_NOT_TRACKED', 'trapped but Pathfinder does not track it: BROKEN_HTML_NOT_TRACKED');
check(st(page(form({ trapped: true }) + PF(track, { disableutm: true })))[0] === 'BROKEN_HTML_NOT_TRACKED', 'Pathfinder UTM switched off: not tracked');
check(st(page(form({ trapped: true, cls: 'otherform' }) + PF(track)))[0] === 'BROKEN_HTML_NOT_TRACKED', 'a form whose class Pathfinder does not list: not tracked');
check(st(page(form({}) + PF(track)))[0] === 'OK', 'Submit outside the opt-in: OK');
check(st(page(form({ optin: false }) + PF(track)))[0] === 'NO_OPT_IN', 'no opt-in field: NO_OPT_IN');
check(st(page(form({ submit: false }) + PF(track)))[0] === 'NO_SUBMIT_BUTTON', 'no Submit button: NO_SUBMIT_BUTTON');
check(O.checkTrappedForms(page('<div class="dmform"><p>no form tag</p></div>')).length === 0, 'a .dmform without a <form> is not a form');
check(O.checkTrappedForms(page(form({ trapped: true, required: true }) + PF(track)))[0].optInRequired === true, 'opt-in required is read from its field');
check(st(page(form({ trapped: true }) + '<div data-widget-config="not base64 json"></div>' + PF(track)))[0] === 'AFFECTED', 'another widget’s config is skipped, Pathfinder’s found');
// The website tally: same form ID on many pages = one row; blog skipped; OK/NO_OPT_IN never listed; failures recorded.
const t = {};
O.optinPage(t, page(form({ trapped: true }) + PF(track)), '/residential-window-tinting');
O.optinPage(t, page(form({ trapped: true }) + PF(track)), '/commercial-window-tinting');
O.optinPage(t, page(form({ id: 'f2', title: 'Contact' }) + PF(track)), '/contact-us');
O.optinPage(t, page(form({ id: 'f3', trapped: true }) + PF(track)), '/blog/some-post');
O.optinPage(t, page(form({ id: 'f4', trapped: true }) + PF(track), '<script>pageType: "BLOG_LAYOUT"</script>'), '/my-post');
O.optinPage(t, page(form({ id: 'f5', submit: false })), '/dealership');
O.optinFailed(t, '/broken-page', 'did not answer within 9 seconds');
O.optinFailed(t, '/blog/x', 'answered 500');
const r = O.optinResult(t);
const f1 = r.forms.find((f) => f.formId === 'f1') || {};
check(r.forms.length === 2 && (f1.pages || []).join(',') === '/residential-window-tinting,/commercial-window-tinting' && f1.pageN === 2, 'the same form on two pages is one row listing both pages');
check(!r.forms.some((f) => f.status === 'OK' || f.formId === 'f3' || f.formId === 'f4'), 'OK forms are not listed, and blog pages (/blog/…, blog posts) are skipped');
check(r.forms.find((f) => f.formId === 'f5').sev === 'critical' && f1.sev === 'critical', 'AFFECTED and NO_SUBMIT_BUTTON are Critical');
check(r.failed.length === 1 && r.failed[0].path === '/broken-page' && r.pages === 4 && r.checked === 4, 'a page that failed is "Could not check" (not a pass); blog failures are not counted; 4 pages and 4 forms checked');
const t2 = {}; O.optinPage(t2, page(form({ trapped: true }) + PF(track)), '/a', { 'optin.affected': false });
check(!O.optinResult(t2).forms.length, 'a check switched off in Settings is not listed');
console.log(ok ? 'ALL PASS' : 'SOME FAILED'); process.exit(ok ? 0 : 1);
