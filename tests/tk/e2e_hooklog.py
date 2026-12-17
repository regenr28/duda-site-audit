"""Duda webhook log and "who published" (update 249).
Every event Duda posts to /api/hook is kept (type, website, who, when, a few allow-listed details: never form
contents or comment text), counted per hour, and listed in Settings -> Duda webhook log. Each publish records who
published; the Business Info / Editorial / Domains tabs list the websites published lately with who and where
each is in the reading (waiting for quiet hours, in line, read again).
Usage: python3 -I e2e_hooklog.py <app> <tests>"""
import json, os, subprocess, sys, time, datetime, urllib.request, urllib.error, zlib, base64
from playwright.sync_api import sync_playwright
APP, TESTS = sys.argv[1], sys.argv[2]
OUT = os.path.join(TESTS, 'tk'); APORT, RPORT = 3998, 8078
srv = subprocess.Popen(['node', os.path.join(OUT, 'run.mjs'), APP, TESTS], stdout=subprocess.PIPE, stderr=open(os.path.join(OUT, 'srv-hooklog.log'), 'w'), text=True,
                       env=dict(os.environ, DUDA_API_BASE='http://127.0.0.1:9/api', DUDA_API_USERNAME='u', DUDA_API_PASSWORD='p'))
assert srv.stdout.readline().strip() == 'READY'
TOK, MTOK = 'tokadmin1234567890abcdef', 'tokmember1234567890abcde'
WHO = 'dev@8bitcreative.com'   # Dana Dev, on the test team
def redis(*cmds):
    req = urllib.request.Request(f'http://127.0.0.1:{RPORT}/pipeline', data=json.dumps(list(cmds)).encode(), method='POST')
    return [x.get('result') for x in json.loads(urllib.request.urlopen(req).read())]
def api(method, path, body=None, tok=TOK):
    req = urllib.request.Request(f'http://localhost:{APORT}{path}', data=json.dumps(body).encode() if body is not None else None, method=method, headers={'Content-Type': 'application/json', 'Cookie': 'dsa_sess=' + tok})
    try: r = urllib.request.urlopen(req, timeout=60); return r.status, json.loads(r.read())
    except urllib.error.HTTPError as e: return e.code, json.loads(e.read() or b'{}')
def pack(o):
    c = zlib.compressobj(9, zlib.DEFLATED, -15); return 'z1:' + base64.b64encode(c.compress(json.dumps(o).encode()) + c.flush()).decode()
iso = lambda dt: dt.strftime('%Y-%m-%dT%H:%M:%SZ')
utc = datetime.datetime.utcnow
now = int(time.time() * 1000)
p30, p5h, p2d = iso(utc() - datetime.timedelta(minutes=30)), iso(utc() - datetime.timedelta(hours=5)), iso(utc() - datetime.timedelta(days=2))
sites = [{'id': 'alpha1', 'name': 'Alpha Roofing', 'domain': 'alpharoofing.test', 'published': p30, 'first': '2025-03-01T10:00:00Z', 'labels': []},
         {'id': 'beta2', 'name': 'Beta Dental', 'domain': 'betadental.test', 'published': p5h, 'first': '2025-03-01T10:00:00Z', 'labels': []},
         {'id': 'gamma3', 'name': 'Gamma Pools', 'domain': 'gammapools.test', 'published': p2d, 'first': '2025-03-01T10:00:00Z', 'labels': []}]
redis(['SET', 'dsa:dudasites', pack({'v': 2, 'at': now, 'count': 3, 'sites': sites, 'scope': 'published'})], ['SET', 'dsa:hookkey', 'k'],
      # gamma3 was read after its publish; the others were read before theirs.
      ['HSET', 'dsa:cwsum', 'gamma3', json.dumps({'v': 9, 'at': now - 3600000, 'pubAt': int(datetime.datetime.strptime(p2d, '%Y-%m-%dT%H:%M:%SZ').replace(tzinfo=datetime.timezone.utc).timestamp() * 1000), 'n': 0, 'c': 0})],
      ['HSET', 'dsa:cwsum', 'alpha1', json.dumps({'v': 9, 'at': now - 9 * 86400000, 'pubAt': 1, 'n': 0, 'c': 0})],
      ['HSET', 'dsa:cwsum', 'beta2', json.dumps({'v': 9, 'at': now - 9 * 86400000, 'pubAt': 1, 'n': 0, 'c': 0})])
ok = True
def check(c, label):
    global ok
    print(('PASS ' if c else 'FAIL ') + label, flush=True); ok = ok and bool(c)
def hook(events):
    req = urllib.request.Request(f'http://localhost:{APORT}/api/hook?k=k', data=json.dumps(events).encode(), method='POST', headers={'Content-Type': 'application/json'})
    return urllib.request.urlopen(req, timeout=60).status
ev = lambda t, site, at, by='', data=None: {'event_type': t, 'resource_data': {'site_name': site}, 'event_timestamp': int(datetime.datetime.strptime(at, '%Y-%m-%dT%H:%M:%SZ').replace(tzinfo=datetime.timezone.utc).timestamp() * 1000), 'source': {'account_name': by}, 'data': data or {}}
errors = []
try:
    check(hook([ev('PUBLISH', 'alpha1', p30, WHO.upper(), {'first_publish': False, 'republish': True})]) == 200, 'a publish is accepted')
    hook([ev('PUBLISH', 'beta2', p5h, 'outside@agency.test', {'republish': True})])
    hook([ev('CONTACT_FORM_SENT_V2', 'beta2', p30, '', {'form_data': {'form_name': 'Book a visit', 'page': '/contact', 'fieldsData': [{'label': 'Email', 'value': 'patient-secret@mail.test'}]}})])
    hook([ev('NEW_COMMENT', 'alpha1', p30, 'client@alpha.test', {'conversation_uuid': 'c1', 'conversation_context': {'conversation_number': 4, 'page_uuid': 'pg1'}, 'comment': {'uuid': 'm1', 'text': 'PRIVATE-COMMENT-TEXT please fix'}})])
    hook([ev('DOMAIN_UPDATED', 'gamma3', p2d, WHO, {'domain': 'gammapools.test'})])
    # A burst: 30 publishes in one delivery.
    hook([ev('PUBLISH', 'gamma3', p2d, WHO) for _ in range(30)])
    st, E = api('GET', '/api/dudahook?op=events&limit=5000')
    check(st == 200 and E['kept'] == 35, f'every event is kept in the log ({E.get("kept")})')
    raw = json.dumps(redis(['LRANGE', 'dsa:hookev', 0, -1])[0])
    check('patient-secret' not in raw and 'PRIVATE-COMMENT-TEXT' not in raw, 'form contents and comment text are never kept in the log')
    r0 = next(r for r in E['rows'] if r['type'] == 'PUBLISH' and r['site'] == 'alpha1')
    check(r0['by'] == WHO and r0['name'] == 'Alpha Roofing' and r0['d'].get('republish') is True, 'each event has who (lowercased), the website name and its details')
    fm = next(r for r in E['rows'] if r['type'] == 'CONTACT_FORM_SENT_V2')
    check(fm['d'] == {'form': 'Book a visit', 'page': '/contact'}, 'a form event keeps only the form name and page')
    check(E['types'].get('PUBLISH') == 32 and 'PUBLISH' in E['info'] and 'published' in E['info']['PUBLISH'], 'counts per kind, with what each kind means')
    st, F = api('GET', '/api/dudahook?op=events&type=DOMAIN_UPDATED')
    check(F['matched'] == 1 and F['rows'][0]['d'] == {'domain': 'gammapools.test'}, 'filter by kind')
    st, C = api('GET', '/api/dudahook?op=counts&days=7')
    check(sum(h['n'] for h in C['hours'] if h['type'] == 'PUBLISH') == 32, 'per-hour counts add up (the burst shows in one hour)')
    st, _ = api('GET', '/api/dudahook?op=events', tok=MTOK)
    check(st == 403, 'only people who may set up the Duda connection see the log')
    check(json.loads(redis(['HGET', 'dsa:pubby', 'alpha1'])[0])['by'] == WHO, 'who published is remembered per website')
    # Business Info / Editorial / Domains: published lately.
    st, Q = api('GET', '/api/watch?op=pubqueue')
    allr = {r['id']: r for r in Q['quiet'] + Q['queued'] + Q['read']}
    check(Q['delayH'] == 0 and allr['alpha1']['state'] == 'queued' and allr['beta2']['state'] == 'queued', 'opt-in check off: no quiet hours, published websites are in line')
    check(allr['gamma3']['state'] == 'read', 'a website read after its publish is "read again"')
    check(allr['alpha1']['by'] == WHO and allr['beta2']['by'] == 'outside@agency.test', 'each says who published it')
    check(Q['byId']['alpha1']['by'] == WHO and Q['byId']['gamma3']['pub'] == p2d, 'and every website has its last publish and who, for the cards and the Domains tab')
    api('POST', '/api/watch', {'op': 'aaSave', 'id': 'optin', 'cfg': {'on': True}})
    st, Q2 = api('GET', '/api/watch?op=pubqueue')
    check(Q2['delayH'] == 4 and [x['id'] for x in Q2['quiet']] == ['alpha1'] and [x['id'] for x in Q2['queued']] == ['beta2'], 'with the opt-in check on: published 30 min ago waits for 4 quiet hours, 5 h ago is in line')
    st, O = api('GET', '/api/watch?op=optin')
    check([x.get('by') for x in O['progress']['quiet']] == [WHO], 'the opt-in waiting list says who published too')
    with sync_playwright() as p:
        br = p.chromium.launch(); ctx = br.new_context(viewport={'width': 1440, 'height': 1000}, accept_downloads=True)
        ctx.add_cookies([{'name': 'dsa_sess', 'value': TOK, 'domain': 'localhost', 'path': '/'}])
        pg = ctx.new_page(); pg.on('pageerror', lambda e: errors.append(str(e)))
        pg.goto(f'http://localhost:{APORT}/#/settings/webhooks'); pg.wait_for_selector('.hk-types', timeout=20000); time.sleep(0.4)
        txt = pg.inner_text('#setBody')
        check('Duda webhook log' in pg.inner_text('.set-nav') and 'What Duda sends' in txt and 'PUBLISH' in txt and 'The website was published' in txt, 'Settings → Duda webhook log lists each kind with what it means')
        check('Per hour, last 48 hours' in txt and pg.locator('.hk-bar').count() == 48, '…an hour-by-hour chart of the last 48 hours')
        check('Alpha Roofing' in pg.inner_text('.hk-ev') and 'Dana Dev' in pg.inner_text('.hk-ev') and 'Book a visit' in pg.inner_text('.hk-ev'), '…and the events: website, who (team name), details')
        pg.select_option('#hkType', 'CONTACT_FORM_SENT_V2'); time.sleep(0.3)
        check(pg.locator('.hk-ev tbody tr').count() == 1, 'the kind filter works')
        with pg.expect_download() as dl: pg.click('#hkCsv')
        csv = open(dl.value.path(), encoding='utf-8-sig').read()
        check(csv.startswith('"Happened","Received","Event"') and 'CONTACT_FORM_SENT_V2' in csv and 'patient-secret' not in csv, 'CSV export')
        pg.screenshot(path=os.path.join(OUT, 'hooklog.png'), full_page=True)
        pg.goto(f'http://localhost:{APORT}/#/auto/bizinfo'); pg.wait_for_selector('.op-prog .op-cols', timeout=20000); time.sleep(0.4)
        t2 = pg.inner_text('.op-prog')
        check('Published in the last 7 days' in t2 and 'read again after 4 quiet hours' in t2 and 'Alpha Roofing' in t2 and 'Dana Dev' in t2 and 'outside@agency.test' in t2, 'Business Info tab: published lately, the quiet-hours list, and who published')
        pg.goto(f'http://localhost:{APORT}/#/auto/editorial'); pg.wait_for_selector('.op-prog .op-cols', timeout=20000)
        check('In line to be read now' in pg.inner_text('.op-prog') and 'editorial photos' in pg.inner_text('.op-prog'), 'Editorial photos tab: the same lists')
        pg.screenshot(path=os.path.join(OUT, 'hooklog-biz.png'), full_page=True)
        pg.goto(f'http://localhost:{APORT}/#/auto/domains'); time.sleep(2.5)
        check('Published in the last 7 days' in pg.inner_text('#view'), 'Domains tab: websites published lately with who')
        pg.goto(f'http://localhost:{APORT}/#/auto/optin'); pg.wait_for_selector('.op-prog', timeout=20000); time.sleep(0.4)
        check('by Dana Dev' in pg.inner_text('.op-prog'), 'Opt-in forms waiting list: who published')
        br.close()
finally:
    srv.terminate()
check(not errors, 'no page errors ' + '; '.join(errors[:3]))
print('ALL PASS' if ok else 'SOME FAILED'); sys.exit(0 if ok else 1)
