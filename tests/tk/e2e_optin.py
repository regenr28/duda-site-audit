"""Opt-in form blocking submissions (update 247): an auto audit riding on the website reading.
Off until switched on; then every website's pages (not the blog) are checked; one row per form ID; failed pages
are "Could not check"; the Auto audits tab lists them Critical first with totals and a CSV; each website's panel
shows its forms; "Test one website" checks one website now without saving.
Usage: python3 -I e2e_optin.py <app> <tests>"""
import json, os, re, subprocess, sys, time, urllib.request, urllib.error, zlib, base64
from playwright.sync_api import sync_playwright
APP, TESTS = sys.argv[1], sys.argv[2]
OUT = os.path.join(TESTS, 'tk'); APORT, RPORT, FPORT = 3998, 8078, 8099
fk = subprocess.Popen(['node', os.path.join(OUT, 'fakeoptin.mjs'), str(FPORT)], stdout=subprocess.PIPE, text=True)
assert fk.stdout.readline().strip() == 'READY'
env = dict(os.environ, DUDA_API_BASE=f'http://127.0.0.1:{FPORT}/api', DUDA_API_USERNAME='u', DUDA_API_PASSWORD='p', WATCH_PROTOCOL='http')
srv = subprocess.Popen(['node', os.path.join(OUT, 'run.mjs'), APP, TESTS], stdout=subprocess.PIPE, stderr=open(os.path.join(OUT, 'srv-optin.log'), 'w'), text=True, env=env)
assert srv.stdout.readline().strip() == 'READY'
TOK = 'tokadmin1234567890abcdef'
def redis(*cmds):
    req = urllib.request.Request(f'http://127.0.0.1:{RPORT}/pipeline', data=json.dumps(list(cmds)).encode(), method='POST')
    return [x.get('result') for x in json.loads(urllib.request.urlopen(req).read())]
def api(method, path, body=None):
    req = urllib.request.Request(f'http://localhost:{APORT}{path}', data=json.dumps(body).encode() if body is not None else None, method=method, headers={'Content-Type': 'application/json', 'Cookie': 'dsa_sess=' + TOK})
    try: r = urllib.request.urlopen(req, timeout=150); return r.status, json.loads(r.read())
    except urllib.error.HTTPError as e: return e.code, json.loads(e.read() or b'{}')
def pack(o):
    c = zlib.compressobj(9, zlib.DEFLATED, -15); return 'z1:' + base64.b64encode(c.compress(json.dumps(o).encode()) + c.flush()).decode()
now = int(time.time() * 1000)
sites = [{'id': 'tint1', 'name': 'Tint Factory', 'domain': f'localhost:{FPORT}', 'published': '2026-12-01T10:00:00Z', 'first': '2025-03-01T10:00:00Z', 'labels': []},
         {'id': 'nobi1', 'name': 'No Info Detailing', 'domain': f'127.0.0.1:{FPORT}', 'published': '2026-12-02T10:00:00Z', 'first': '2025-03-01T10:00:00Z', 'labels': []}]
redis(['SET', 'dsa:dudasites', pack({'v': 2, 'at': now, 'count': 2, 'sites': sites, 'scope': 'published'})], ['SET', 'dsa:dudadrafts', pack({'v': 2, 'at': now, 'count': 0, 'sites': [], 'scope': 'unpublished'})])
ok = True
def check(c, label):
    global ok
    print(('PASS ' if c else 'FAIL ') + label, flush=True); ok = ok and bool(c)
errors = []
try:
    st, L = api('GET', '/api/watch?op=autoaudits')
    row = next((x for x in L['list'] if x['id'] == 'optin'), {})
    check(row and row['on'] is False and 'test one website first' in row.get('summary', '').lower(), 'the opt-in check is listed in Settings → Auto audits, and starts switched off')
    # Test one website (read only, not saved), before switching it on.
    st, T = api('POST', '/api/watch', {'op': 'optinTest', 'domain': f'localhost:{FPORT}'})
    byp = {pp['path']: pp for pp in T.get('pages', [])}
    stat = lambda path: [f['status'] for f in byp.get(path, {}).get('forms', [])]
    print('   test:', {k: (v.get('error') or [f['status'] for f in v.get('forms', [])]) for k, v in byp.items()})
    check('AFFECTED' in stat('/residential-window-tinting') and 'AFFECTED' in stat('/commercial-window-tinting') and 'AFFECTED' in stat('/commercial-vinyl-wrap'), 'Test one website: AFFECTED on the residential, commercial and vinyl wrap pages')
    check(stat('/contact-us') == ['OK'], '…OK on /contact-us (OK forms are shown in the test)')
    check('/blog/tint-tips' not in byp and T.get('blogSkipped') == 1, '…the blog is skipped')
    check(byp.get('/server-error', {}).get('error') == 'answered 500', '…a page that failed is shown as Could not check')
    check(not redis(['GET', 'dsa:cw:tint1'])[0], '…and nothing is saved')
    st, S0 = api('GET', '/api/watch?op=optin')
    check(st == 200 and S0['on'] is False and S0['scanned'] == 0, 'nothing checked while it is off')
    # Switch it on (Business Info on, as by default) and read every website.
    st, _ = api('POST', '/api/watch', {'op': 'aaSave', 'id': 'optin', 'cfg': {'on': True}})
    check(st == 200 and redis(['GET', 'dsa:optin:ver'])[0] in ('1', 1, '2', 2), 'switching it on asks for every website to be read once more')
    for _ in range(6):
        st, R = api('POST', '/api/watch', {'op': 'aaRun', 'id': 'optin'})
        if not R.get('pending'): break
    st, S = api('GET', '/api/watch?op=optin')
    for r in S['rows']: print('   row:', r['name'], r['status'], r['formId'], r['pages'], r.get('pageN'))
    print('   totals:', {k: S[k] for k in ('scanned', 'sitesAffected', 'formsAffected', 'pagesFailed')}, 'failed:', S['failed'])
    rows = {r['formId']: r for r in S['rows']}
    check(S['scanned'] == 2, 'both websites checked, also the one without Business Info')
    check(rows.get('quote-1', {}).get('status') == 'AFFECTED' and rows['quote-1']['sev'] == 'critical' and sorted(rows['quote-1']['pages']) == ['/commercial-window-tinting', '/residential-window-tinting'], 'Submit inside the opt-in on a tracked form: AFFECTED (Critical), one row for both pages')
    check(rows.get('quote-1', {}).get('trackedFields') == ['utm_source', 'utm_campaign'] and rows['quote-1']['optInRequired'] is True, '…with its tracked fields and opt-in required')
    check(rows.get('footer-9', {}).get('pageN', 0) >= 3, 'the footer form on many pages is reported once, listing its pages')
    check(rows.get('quote-2', {}).get('status') == 'AFFECTED', '/commercial-vinyl-wrap: AFFECTED')
    check(rows.get('deal-3', {}).get('status') == 'BROKEN_HTML_NOT_TRACKED' and rows['deal-3']['sev'] == 'warning', 'trapped but not tracked by Pathfinder: Warning')
    check(rows.get('nobtn-5', {}).get('status') == 'NO_SUBMIT_BUTTON' and rows['nobtn-5']['sev'] == 'critical', 'a form without a Submit button: Critical')
    check('contact-4' not in rows and 'blog-6' not in rows, 'the OK form is not listed, and the blog page is skipped')
    check(any(f['path'] == '/server-error' for f in S['failed']) and S['pagesFailed'] >= 1, 'a page that answered 500 (after one retry) is "Could not check", never a pass')
    check(rows.get('nb-1', {}).get('status') == 'AFFECTED', 'a website without Business Info still gets the opt-in check')
    check(S['rows'][0]['sev'] == 'critical' and S['rows'][-1]['sev'] != 'critical', 'Critical first')
    check(S['sitesAffected'] == 2 and S['formsAffected'] == len(S['rows']), 'totals: sites and forms affected')
    pr = S.get('progress') or {}
    check(pr.get('checkedN') == 2 and pr.get('total') == 2 and pr.get('pending') == 0, 'progress: 2 of 2 websites checked, nothing waiting')
    st_ = {x['id']: x['state'] for x in pr.get('checked', [])}
    check(st_.get('tint1') == 'critical' and st_.get('nobi1') == 'critical', 'each checked website has its result (critical / clean / could not check)')
    # Published again: read again only after 4 quiet hours (the default), not at once.
    import datetime
    iso = lambda dt: dt.strftime('%Y-%m-%dT%H:%M:%SZ')
    s2 = [dict(sites[0], published=iso(datetime.datetime.utcnow() - datetime.timedelta(minutes=30))), sites[1]]
    redis(['SET', 'dsa:dudasites', pack({'v': 2, 'at': now, 'count': 2, 'sites': s2, 'scope': 'published'})])
    st, S2 = api('GET', '/api/watch?op=optin'); p2 = S2['progress']
    check([x['id'] for x in p2['quiet']] == ['tint1'] and not any(x['id'] == 'tint1' for x in p2['next']), 'published 30 minutes ago: waiting for 4 quiet hours, not read yet')
    st, R = api('POST', '/api/watch', {'op': 'aaRun', 'id': 'optin'})
    check(json.loads(redis(['GET', 'dsa:cw:tint1'])[0])['pub'] == sites[0]['published'], '…and a run does not read it yet')
    s3 = [dict(sites[0], published=iso(datetime.datetime.utcnow() - datetime.timedelta(hours=5))), sites[1]]
    redis(['SET', 'dsa:dudasites', pack({'v': 2, 'at': now, 'count': 2, 'sites': s3, 'scope': 'published'})])
    st, S3 = api('GET', '/api/watch?op=optin'); p3 = S3['progress']
    check(not p3['quiet'] and p3['next'] and p3['next'][0]['id'] == 'tint1' and 'published' in p3['next'][0]['why'], 'after 4 quiet hours it is next in line ("published since it was last read")')
    st, R = api('POST', '/api/watch', {'op': 'aaRun', 'id': 'optin'})
    check(json.loads(redis(['GET', 'dsa:cw:tint1'])[0])['pub'] == s3[0]['published'], '…and the next run reads it again')
    st, ST = api('GET', '/api/watch?op=status')
    with sync_playwright() as p:
        br = p.chromium.launch(); ctx = br.new_context(viewport={'width': 1440, 'height': 1000}, accept_downloads=True)
        ctx.add_cookies([{'name': 'dsa_sess', 'value': TOK, 'domain': 'localhost', 'path': '/'}])
        pg = ctx.new_page(); pg.on('pageerror', lambda e: errors.append(str(e)))
        pg.goto(f'http://localhost:{APORT}/#/auto/optin'); pg.wait_for_selector('.op-tiles', timeout=20000); time.sleep(0.6)
        txt = pg.inner_text('#view')
        check('Sites scanned' in txt and 'Forms affected' in txt and 'Pages that failed' in txt, 'the Opt-in forms tab shows the totals')
        check('Likely not submitting' in txt and 'Get a Free Quote' in txt and 'Tint Factory' in txt, '…and the forms, with website, page, form and status')
        check('popups' in txt and 'Read only' in txt, '…and says what it cannot see')
        with pg.expect_download() as dl: pg.click('#opCsv')
        csv = open(dl.value.path(), encoding='utf-8-sig').read()
        check(csv.startswith('"Site name","Domain","Page URL","Form title","Form ID","Status"') and 'AFFECTED' in csv and 'COULD_NOT_CHECK' in csv and '/residential-window-tinting' in csv, 'CSV export: one line per page, with the pages that could not be checked')
        check('2 of 2 websites checked' in txt and 'Next up' in txt and 'Websites checked' in txt and 'refreshes itself every minute' in txt, 'the tab shows the progress: checked of total, now, next up, and the websites checked')
        pg.click('[data-oplist="all"]'); time.sleep(0.3)
        check('Tint Factory' in pg.inner_text('.op-list') and 'No Info Detailing' in pg.inner_text('.op-list'), 'the list of websites checked, filterable (clean / with problems / could not check / all)')
        pg.select_option('#opSev', 'warning'); time.sleep(0.4)
        check('Dealer Program' in pg.inner_text('.op-table') and 'Get a Free Quote' not in pg.inner_text('.op-table'), 'the status filter works')
        pg.screenshot(path=os.path.join(OUT, 'optin-tab.png'), full_page=True)
        pg.goto(f'http://localhost:{APORT}/#/dr/tint1/auto-audit'); pg.wait_for_selector('.op-site', timeout=20000); time.sleep(0.5)
        check('Opt-in forms' in pg.inner_text('.op-site') and 'Get a Free Quote' in pg.inner_text('.op-site') and 'Could not check' in pg.inner_text('.op-site'), 'each website’s auto audit panel shows its forms')
        # Settings → Auto audits → Opt-in forms: Test one website (here against the fake server through its name).
        pg.goto(f'http://localhost:{APORT}/#/settings/autoaudits/optin'); pg.wait_for_selector('#opTestDom', timeout=20000)
        check(pg.is_visible('#opTestGo'), 'the settings page has a Test one website box')
        pg.fill('#opTestDom', f'localhost:{FPORT}'); pg.click('#opTestGo'); pg.wait_for_selector('#opTestOut table', timeout=120000); time.sleep(0.3)
        out = pg.inner_text('#opTestOut'); msg = pg.inner_text('#opTestMsg')
        check('/contact-us' in out and 'OK' in out and 'Likely not submitting' in out and 'Could not check' in out and 'blog page' in msg, 'Test one website shows every page and form with its status: ' + msg)
        pg.locator('.aa-sec').first.screenshot(path=os.path.join(OUT, 'optin-test.png'))
        br.close()
    st, T = api('POST', '/api/watch', {'op': 'optinTest', 'domain': 'not a site'})
    check(T.get('error', '').startswith('Type a website address'), 'Test one website asks for a real address')
    rec = json.loads(redis(['GET', 'dsa:cw:tint1'])[0])
    check(rec.get('optin') and not any(k in json.dumps(rec['optin']) for k in ('<form', 'dmform')), 'only results are saved, never page HTML')
finally:
    srv.terminate(); fk.terminate()
check(not errors, 'no page errors ' + '; '.join(errors[:3]))
print('ALL PASS' if ok else 'SOME FAILED'); sys.exit(0 if ok else 1)
