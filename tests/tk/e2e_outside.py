"""Outside websites (not in our Duda account) and private audits (update 243).
A WordPress-like website added by its address: pages from its sitemap, business details detected from the
website itself (footer first, then its schema; disagreements flagged), the scan checks every page against them,
the owner checks / edits / adds to them, and a rescan uses the edited details. Added by the private account
(regencia.reymark28@gmail.com, the default), it is seen by nobody else and counted nowhere.
Usage: python3 -I e2e_outside.py <app> <tests>"""
import hashlib, json, os, re, subprocess, sys, time, urllib.request, urllib.parse, urllib.error
from playwright.sync_api import sync_playwright
APP, TESTS = sys.argv[1], sys.argv[2]
OUT = os.path.join(TESTS, 'tk'); APORT, RPORT = 3998, 8078
OWNER = 'regencia.reymark28@gmail.com'; OWNER_TOK = 'tokowner1234567890abcdefg'
ADMIN = 'reymark@8bitcreative.com'; ADMIN_TOK = 'tokadmin1234567890abcdef'
MEMBER_TOK = 'tokmember1234567890abcde'
DOM = 'www.harborglass.com'
srv = subprocess.Popen(['node', os.path.join(OUT, 'run.mjs'), APP, TESTS], stdout=subprocess.PIPE, stderr=open(os.path.join(OUT, 'srv-outside.log'), 'w'), text=True,
                       env=dict(os.environ, CAPTURE_CHROME_PATH='/nonexistent'))
assert srv.stdout.readline().strip() == 'READY'
def redis(*cmds):
    req = urllib.request.Request(f'http://127.0.0.1:{RPORT}/pipeline', data=json.dumps(list(cmds)).encode(), method='POST')
    return [x.get('result') for x in json.loads(urllib.request.urlopen(req).read())]
def call(tok, path, body=None):
    req = urllib.request.Request(f'http://localhost:{APORT}{path}', data=json.dumps(body).encode() if body is not None else None, method='POST' if body is not None else 'GET',
                                 headers={'Content-Type': 'application/json', 'Cookie': 'dsa_sess=' + tok})
    try: return 200, json.loads(urllib.request.urlopen(req, timeout=60).read())
    except urllib.error.HTTPError as e: return e.code, json.loads(e.read() or b'{}')
redis(['SADD', 'dsa:users', OWNER], ['SET', 'dsa:user:' + OWNER, json.dumps({'email': OWNER, 'name': 'Reymark (personal)', 'role': 'admin', 'status': 'active', 'createdAt': '2026-01-01T00:00:00Z'})],
      ['SET', 'dsa:sess:' + hashlib.sha256(OWNER_TOK.encode()).hexdigest(), OWNER])

# ---- The outside website: a WordPress-like site with a footer, Yoast-style schema and a sitemap index ----
FOOT = '''<footer id="colophon" class="site-footer"><div class="widget"><h4>Harbor Glass &amp; Tint</h4>
<p>120 Lake Shore Dr, Austin, TX 78701</p><p><a href="tel:+15124742210">(512) 474-2210</a> · <a href="mailto:hello@harborglass.com">hello@harborglass.com</a></p>
<p><a href="https://www.facebook.com/harborglasstint">Facebook</a> <a href="https://www.instagram.com/harborglass">Instagram</a></p></div>
<div class="site-info">© 2026 Harbor Glass &amp; Tint. All rights reserved. Website by Somebody</div></footer>'''
SCHEMA = '''<script type="application/ld+json">{"@context":"https://schema.org","@graph":[{"@type":"WebSite","name":"Harbor Glass"},
{"@type":"AutoRepair","name":"Harbor Glass and Tint LLC","telephone":"(512) 474-2299","email":"hello@harborglass.com","url":"https://www.harborglass.com/",
"address":{"@type":"PostalAddress","streetAddress":"120 Lake Shore Dr","addressLocality":"Austin","addressRegion":"TX","postalCode":"78701"},
"sameAs":["https://www.facebook.com/harborglasstint"]}]}</script>'''
def page(title, body, schema=''):
    return f'''<html><head><title>{title} | Harbor Glass &amp; Tint</title><meta name="description" content="{title} from Harbor Glass &amp; Tint in Austin, TX: window tint and auto glass.">
<meta property="og:site_name" content="Harbor Glass &amp; Tint">{schema}</head><body><header class="site-header"><nav><a href="https://www.harborglass.com/">Home</a> <a href="/services/">Services</a> <a href="https://www.harborglass.com/contact/">Contact</a></nav></header>
<main id="content"><h1>{title}</h1>{body}</main>{FOOT}</body></html>'''
SITE = {
    '/': page('Window Tint in Austin', '<p>Harbor Glass &amp; Tint has tinted cars in Austin since 2009. Call <a href="tel:5124742210">(512) 474-2210</a> to book.</p>', SCHEMA),
    '/services': page('Our Services', '<p>Ceramic tint, windshield repair and paint protection. For fleet quotes call (512) 474-9917 or write to <a href="mailto:fleet@otherglass.com">fleet@otherglass.com</a>.</p>'),
    '/contact': page('Contact', '<p>Visit us at 120 Lake Shore Dr, Austin, TX 78701, or call <a href="tel:5124742210">(512) 474-2210</a>.</p>'),
    '/about': page('About Us', '<p>A family business serving Austin since 2009.</p>'),
    '/robots.txt': 'User-agent: *\nDisallow: /wp-admin/\nSitemap: https://www.harborglass.com/sitemap_index.xml\n',
    '/sitemap_index.xml': '<?xml version="1.0"?><sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><sitemap><loc>https://www.harborglass.com/page-sitemap.xml</loc></sitemap></sitemapindex>',
    '/page-sitemap.xml': '<?xml version="1.0"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' + ''.join(f'<url><loc>https://www.harborglass.com{p}{"" if p == "/" else "/"}</loc></url>' for p in ['/', '/services', '/contact', '/about']) + '</urlset>',
}
FETCHED = []
def route(r):
    u = urllib.parse.urlparse(r.request.url); q = dict(urllib.parse.parse_qsl(u.query)); p = u.path
    if p == '/api/fetch' and q.get('live') == '1':
        path = (q.get('path') or '/').rstrip('/') or '/'
        FETCHED.append((q.get('domain'), path, q.get('site')))
        if q.get('domain') != DOM: return r.fulfill(status=200, content_type='application/json', body=json.dumps({'status': 0, 'html': '', 'error': 'wrong domain'}))
        body = SITE.get(path)
        return r.fulfill(status=200, content_type='application/json', body=json.dumps({'status': 200 if body else 404, 'url': f'https://{DOM}{path}', 'html': body or '<html><body>Not found</body></html>'}))
    if p == '/api/fetch': return r.fulfill(status=200, content_type='application/json', body=json.dumps({'status': 0, 'html': '', 'error': 'a Duda preview was asked for'}))
    if p == '/api/site': return r.fulfill(status=500, content_type='application/json', body=json.dumps({'error': 'Duda was asked about an outside website'}))
    if p in ('/api/social', '/api/check'): return r.fulfill(status=200, content_type='application/json', body='[]')
    if p == '/api/imghash': return r.fulfill(status=200, content_type='application/json', body=json.dumps({'hashes': {}}))
    return r.continue_()
ok = True
def check(c, label):
    global ok
    print(('PASS ' if c else 'FAIL ') + label, flush=True); ok = ok and bool(c)
errors = []
def wait_scan(pg, sid, prev=''):
    for _ in range(240):
        time.sleep(1)
        S = pg.evaluate("async (id) => (await fetch('/api/store?op=site&id=' + id)).json()", sid)
        sc = S.get('scan') or {}
        if sc.get('state') in ('complete', 'failed') and sc.get('finishedAt') and sc.get('finishedAt') != prev:
            pg.wait_for_selector('#sRescan:not([disabled])', timeout=120000); time.sleep(1); return S
    return S
try:
    with sync_playwright() as p:
        br = p.chromium.launch()
        ctx = br.new_context(viewport={'width': 1440, 'height': 1000})
        ctx.add_cookies([{'name': 'dsa_sess', 'value': OWNER_TOK, 'domain': 'localhost', 'path': '/'}])
        pg = ctx.new_page(); pg.on('pageerror', lambda e: errors.append(str(e))); pg.on('dialog', lambda d: d.accept())
        pg.route('**/api/**', route)
        # ---- 1. Added by its address ----
        pg.goto(f'http://localhost:{APORT}/#/'); pg.wait_for_selector('#btnNew', timeout=20000); time.sleep(0.8)
        pg.click('#btnNew'); time.sleep(0.4)
        if pg.locator('[data-new="audit"]').count(): pg.click('[data-new="audit"]')
        pg.wait_for_selector('#addLinks', timeout=10000)
        pg.fill('#addLinks', 'https://www.harborglass.com/'); pg.dispatch_event('#addLinks', 'input'); time.sleep(0.5)
        check('outside our Duda' in pg.inner_text('#addDup'), 'the Add dialog recognises a website address outside our Duda')
        pg.screenshot(path=os.path.join(OUT, 'outside-add.png'))
        pg.click('#addGo'); time.sleep(1.5)
        idx = redis(['HGETALL', 'dsa:pindex'])[0]
        pidx = {idx[i]: json.loads(idx[i + 1]) for i in range(0, len(idx), 2)}
        sid = next((k for k, v in pidx.items() if v.get('domain') == DOM), '')
        check(sid and pidx[sid].get('priv') == OWNER and pidx[sid].get('outside'), 'it is created as a private outside audit, in the private list only')
        check(sid not in (redis(['HKEYS', 'dsa:index'])[0] or []), '…and never in the team list')
        rec = call(OWNER_TOK, f'/api/store?op=site&id={sid}')[1]
        check(rec['siteId'].startswith('ext-') and redis(['GET', 'dsa:livedom:' + rec['siteId']])[0] == DOM, 'its pages may be read on its own domain only')
        pg.goto(f'http://localhost:{APORT}/#/site/{sid}'); time.sleep(1)
        S = wait_scan(pg, sid)
        check((S.get('scan') or {}).get('state') == 'complete', 'the scan finished: ' + json.dumps({k: (S.get('scan') or {}).get(k) for k in ('state', 'error', 'pages')}) + ' ' + ' | '.join(((S.get('scan') or {}).get('log') or [])[-6:])[:900])
        F = [f for f in S.get('findings') or [] if not f.get('gone')]
        for f in F: print(f"   {f['code']:<24} {f.get('severity'):<8} {f.get('path')} · {(f.get('found') or '')[:60]}", flush=True)
        log = ' '.join((S.get('scan') or {}).get('log') or [])
        # ---- 2. Business details: footer first, then schema; the disagreement flagged ----
        B = S.get('biz') or {}; D = S.get('bizDetected') or {}
        check(B.get('name') == 'Harbor Glass & Tint' and B.get('phones') == ['5124742210'] and B.get('emails') == ['hello@harborglass.com'], 'name, phone and email detected from the footer: ' + json.dumps({k: B.get(k) for k in ('name', 'phones', 'emails')}))
        check((B.get('address') or {}).get('street', '').startswith('120 Lake Shore') and (B.get('address') or {}).get('zip') == '78701', 'the address too')
        check('facebook' in (B.get('socials') or {}) and 'instagram' in (B.get('socials') or {}), 'and the social accounts')
        check((D.get('from') or {}).get('phones') == 'footer' and not B.get('confirmedAt'), 'marked as from the footer, not yet checked by a person')
        conf = {c['field']: c for c in D.get('conflicts') or []}
        check('phones' in conf and '474-2299' in conf['phones']['schema'] and 'name' not in conf, 'the schema\'s other phone number is flagged; "Harbor Glass and Tint LLC" is the same name: ' + json.dumps(D.get('conflicts')))
        check('disagreement' in log and 'footer first, then schema' in log, 'the scan notes say so')
        # ---- 3. The scan: from the sitemap, read live, checked against those details ----
        paths = sorted({x[1] for x in FETCHED if x[0] == DOM})
        check('/about' in paths and '/page-sitemap.xml' in paths and '/robots.txt' in paths, 'pages from its sitemap (robots.txt → sitemap index → page sitemap), /about included: ' + repr(paths))
        check(all(x[0] == DOM for x in FETCHED), 'every page was read live on its own domain (no Duda preview, no Duda API)')
        check('/about' in [p['path'] for p in S.get('pages') or []], 'the page only the sitemap lists was audited')
        codes = {(f['code'], f.get('path')) for f in F}
        check(any(c == 'SCHEMA_PHONE' for c, _ in codes), 'the schema\'s phone number is reported (it is not the footer\'s)')
        check(any(f.get('path') == '/services' and '474-9917' in (f.get('found') or '') for f in F), 'a phone number on a page that is not the business\'s is reported')
        check(any(f['code'] == 'MAILTO_MISMATCH' and 'otherglass' in (f.get('found') or '') for f in F), 'an email link to another business is reported')
        check(not any(f['code'] == 'LINK_EDITOR_URL' for f in F), 'its own address written out in full is a normal link (not an "editor address")')
        check(not any(f['code'] in ('PHONE_MISMATCH', 'TEL_MISMATCH') and '474-2210' in (f.get('found') or '') for f in F), 'its own phone number is never reported')
        # ---- 4. The audit page ----
        pg.goto(f'http://localhost:{APORT}/#/site/{sid}'); pg.reload(); pg.wait_for_selector('#tabBody', timeout=15000); time.sleep(1)
        head = pg.inner_text('.site-head')
        check('Outside our Duda' in head and 'Private' in head and DOM in head, 'the header says outside our Duda, private, and links the website')
        check('Business details detected from the website' in head and '1 disagrees' in head, 'and asks for the detected details to be checked')
        check(pg.locator('#sAssign').count() == 0, 'a private audit cannot be handed to anybody')
        acts = pg.inner_text('#itemRows') if pg.locator('#itemRows').count() else ''
        check('Editor' not in acts and 'Preview' not in acts and 'Live' in acts, 'its items offer the live page and the selector, no Duda editor or preview: ' + repr(acts[:600]))
        pg.screenshot(path=os.path.join(OUT, 'outside-audit.png'))
        # ---- 5. The owner checks, edits and adds ----
        pg.goto(f'http://localhost:{APORT}/#/site/{sid}/profile'); pg.wait_for_selector('#obName', timeout=15000); time.sleep(0.6)
        check(pg.input_value('#obName') == 'Harbor Glass & Tint' and '(512) 474-2210' in pg.input_value('#obPhones') and pg.input_value('#obZip') == '78701', 'the Profile is pre-filled with the detected details')
        check('footer: ' in pg.inner_text('.out-conf') and '474-2299' in pg.inner_text('.out-conf'), 'the disagreement is shown, footer beside schema')
        pg.click('[data-oc-use="0"]'); time.sleep(0.3)
        check('474-2299' in pg.input_value('#obPhones'), '"Use the schema\'s" fills its value in')
        pg.screenshot(path=os.path.join(OUT, 'outside-profile.png'), full_page=True)
        # Keep the footer's number and add the fleet line, then save and rescan.
        pg.fill('#obPhones', '(512) 474-2210\n(512) 474-9917')
        pg.click('#obSaveScan'); time.sleep(1.5)
        rec = call(OWNER_TOK, f'/api/store?op=site&id={sid}')[1]
        check(rec['biz']['phones'] == ['5124742210', '5124749917'] and rec['biz'].get('confirmedBy') == OWNER, 'the edited details are saved as checked by the owner')
        pg.goto(f'http://localhost:{APORT}/#/site/{sid}'); time.sleep(1)
        S2 = wait_scan(pg, sid, S['scan']['finishedAt'])
        F2 = [f for f in S2.get('findings') or [] if not f.get('gone')]
        check(not any('474-9917' in (f.get('found') or '') for f in F2), 'the rescan checks against the edited details (the added number is no longer reported): ' + json.dumps([[f['code'], f.get('found'), f.get('status'), f.get('expected')] for f in F2 if '474-9917' in (f.get('found') or '')]) + ' truth=' + json.dumps((S2.get('truth') or {}).get('phones')))
        check((S2.get('biz') or {}).get('phones') == ['5124742210', '5124749917'], 'and a rescan keeps the checked details (not re-detected over them)')
        check('Business details detected from the website' not in pg.inner_text('.site-head'), 'the "check these details" note is gone once they are checked')
        # ---- 6. Nothing about it reaches anybody else, and it counts nowhere ----
        st0 = redis(['HGETALL', 'dsa:stat:' + OWNER])[0]
        one = [f for f in F2 if f['code'] == 'SCHEMA_PHONE'][0]; two = [f for f in F2 if f['code'] == 'MAILTO_MISMATCH'][0]
        s_, r_ = call(OWNER_TOK, '/api/store', {'op': 'patchFinding', 'siteId': sid, 'findingIds': [one['id']], 'changes': {'status': 'done'}})
        s2_, r2_ = call(OWNER_TOK, '/api/store', {'op': 'patchFinding', 'siteId': sid, 'findingIds': [two['id']], 'changes': {'status': 'false', 'note': 'It is their sister shop'}})
        check(s_ == 200 and s2_ == 200, 'the owner works the items as usual')
        check(redis(['HGETALL', 'dsa:stat:' + OWNER])[0] == st0, 'Done and False alarm on it count in nobody\'s numbers')
        fa = redis(['HKEYS', 'dsa:fa'])[0] or []
        check(not any(k.startswith(sid + ':') for k in fa), 'its False alarm never reaches the admins\' review list')
        notif = [json.loads(x) for x in redis(['LRANGE', 'dsa:notif:' + ADMIN, 0, 49])[0] or []]
        check(not any(n.get('siteId') == sid or 'Harbor' in json.dumps(n) for n in notif), 'the admins are told nothing about it')
        s_, r_ = call(OWNER_TOK, '/api/store', {'op': 'patchFinding', 'siteId': sid, 'findingIds': [one['id']], 'changes': {'assignee': ADMIN}})
        check(s_ == 400, 'its items cannot be assigned to anybody else')
        s_, r_ = call(OWNER_TOK, '/api/store', {'op': 'comment', 'siteId': sid, 'target': 'site', 'text': '@Reymark R have a look', 'mentions': [ADMIN]})
        notif = [json.loads(x) for x in redis(['LRANGE', 'dsa:notif:' + ADMIN, 0, 49])[0] or []]
        check(s_ == 200 and not any(n.get('siteId') == sid for n in notif), 'nobody can be mentioned on it')
        s_, L = call(ADMIN_TOK, '/api/store?op=list')
        check(s_ == 200 and not any(x.get('id') == sid or x.get('domain') == DOM for x in L['sites']), 'an admin\'s Audits list does not have it')
        s_, _ = call(ADMIN_TOK, f'/api/store?op=site&id={sid}')
        check(s_ == 404, 'an admin cannot open it')
        s_, _ = call(ADMIN_TOK, '/api/store', {'op': 'patchSite', 'id': sid, 'changes': {'status': 'Complete'}})
        s2_, _ = call(ADMIN_TOK, '/api/store', {'op': 'patchFinding', 'siteId': sid, 'findingIds': [one['id']], 'changes': {'status': 'open'}})
        check(s_ == 404 and s2_ == 404, 'or change anything on it')
        s_, G = call(ADMIN_TOK, '/api/store?op=gactivity')
        check(not any(e.get('siteId') == sid or DOM in json.dumps(e) for e in G.get('items', [])), 'the team activity log has nothing of it')
        s_, UA = call(ADMIN_TOK, '/api/store?op=userActivity&email=' + urllib.parse.quote(OWNER))
        check(not any(e.get('siteKey') == sid for e in UA.get('items', [])), 'nor does the owner\'s activity as admins see it')
        s_, ST = call(ADMIN_TOK, '/api/store?op=stats')
        check(s_ == 200, 'the team stats read fine without it')
        # A scan of it in progress, and it waiting in the line: simply not there for anybody but its owner.
        redis(['HSET', 'dsa:scanclaims', sid, json.dumps({'by': OWNER, 'byName': 'Reymark (personal)', 'cid': 'c1', 'state': 'scanning', 'until': int(time.time() * 1000) + 600000, 'name': 'Harbor Glass & Tint', 'p': {'done': 2, 'total': 4, 'msg': 'Reading /services on harborglass'}})])
        s_, C = call(ADMIN_TOK, '/api/store?op=claims')
        check(s_ == 200 and sid not in (C.get('claims') or {}), 'a scan of it is not in anybody else\'s scan list at all')
        s_, C1 = call(ADMIN_TOK, '/api/store?op=list')
        check(sid not in (C1.get('claims') or {}), '…nor in the claims that ride along with the Audits list')
        s_, C2 = call(OWNER_TOK, '/api/store?op=claims')
        check(((C2.get('claims') or {}).get(sid) or {}).get('name') == 'Harbor Glass & Tint', '…its owner sees it as usual')
        s_, PU = call(ADMIN_TOK, '/api/pulse', {'lastActive': time.strftime('%Y-%m-%dT%H:%M:%SZ', time.gmtime()), 'notifs': False})
        check(sid not in (PU.get('claims') or {}), 'nor in the heartbeat every open tab reads')
        redis(['HDEL', 'dsa:scanclaims', sid])
        # Waiting in the team's line, between two of the team's own websites.
        now_ = time.strftime('%Y-%m-%dT%H:%M:%SZ', time.gmtime())
        redis(['HSET', 'dsa:line', 's1', json.dumps({'k': 'manual', 'by': ADMIN, 'byName': 'Reymark R', 'at': now_, 'name': 'Buff & Beyond'}),
               sid, json.dumps({'k': 'manual', 'by': OWNER, 'byName': 'Reymark (personal)', 'at': now_, 'name': 'Harbor Glass & Tint'}),
               's2', json.dumps({'k': 'manual', 'by': ADMIN, 'byName': 'Reymark R', 'at': now_, 'name': 'Other Co'})],
              ['HSET', 'dsa:lineord', 's1', json.dumps({'o': 0}), sid, json.dumps({'o': 1}), 's2', json.dumps({'o': 2})])
        s_, LN = call(ADMIN_TOK, '/api/store?op=line')
        check([x['id'] for x in LN.get('line', [])] == ['s1', 's2'] and [x['pos'] for x in LN['line']] == [1, 2], 'the scan line others see has no trace of it (numbered without it): ' + repr([(x['id'], x.get('pos')) for x in LN.get('line', [])]))
        s_, LO = call(OWNER_TOK, '/api/store?op=line')
        check([x['id'] for x in LO.get('line', [])] == ['s1', sid, 's2'], 'its owner sees it in its place')
        # Somebody drags their own websites around: it keeps its place.
        s_, LM = call(ADMIN_TOK, '/api/store', {'op': 'lineMove', 'id': 's2', 'ids': ['s2', 's1']})
        s_, LO2 = call(OWNER_TOK, '/api/store?op=line')
        check(s_ == 200 and [x['id'] for x in LO2.get('line', [])] == ['s2', sid, 's1'] and sid not in [x['id'] for x in LM.get('line', [])], 'when somebody reorders the line, it keeps its place (and is still not shown to them): ' + repr([x['id'] for x in LO2.get('line', [])]))
        s_, _ = call(ADMIN_TOK, '/api/store', {'op': 'lineRemove', 'ids': [sid]})
        check(sid in (redis(['HKEYS', 'dsa:line'])[0] or []), 'nobody else can take it out of the line')
        # The team's tabs take the next scans: never somebody else's private audit.
        s_, NX = call(ADMIN_TOK, '/api/store', {'op': 'lineNext', 'cid': 'tab-admin', 'n': 2})
        got = [x['id'] for x in NX.get('got', [])]
        check(s_ == 200 and sid not in got and got == ['s2', 's1'], 'another person\'s tab skips it and takes the next team websites: ' + repr(got))
        s_, NO = call(OWNER_TOK, '/api/store', {'op': 'lineNext', 'cid': 'tab-owner', 'n': 2})
        check([x['id'] for x in NO.get('got', [])] == [sid], 'only its owner\'s own tab scans it')
        s_, C3 = call(ADMIN_TOK, '/api/store?op=claims')
        check(sid not in (C3.get('claims') or {}) and 's1' in (C3.get('claims') or {}), '…and while it scans, the others see only their own scans')
        # The team's scan places: it takes one while it scans, so a scan may wait for a free place (as behind any scan).
        redis(['DEL', 'dsa:line', 'dsa:lineord'], ['HDEL', 'dsa:scanclaims', sid, 's1', 's2'], ['DEL', 'dsa:scanlock:' + sid, 'dsa:scanlock:s1', 'dsa:scanlock:s2'])
        # The owner's own Audits page: listed, badged, and left out of the numbers.
        pg.goto(f'http://localhost:{APORT}/#/'); pg.wait_for_selector('.site-name', timeout=15000); time.sleep(0.8)
        row = pg.locator('tr', has_text='Harbor Glass').first.inner_text()
        check('Private' in row and 'Outside our Duda' in row, 'the owner\'s Audits list shows it, marked private and outside')
        stat = pg.locator('.panel.stat', has_text='Audits').first.inner_text()
        check('+ 1 private' in stat, 'and the Audits number leaves it out (shown apart): ' + repr(stat))
        pg.screenshot(path=os.path.join(OUT, 'outside-list.png'))
        # The admin's browser: not there.
        c2 = br.new_context(viewport={'width': 1300, 'height': 900}); c2.add_cookies([{'name': 'dsa_sess', 'value': ADMIN_TOK, 'domain': 'localhost', 'path': '/'}])
        p2 = c2.new_page(); p2.on('pageerror', lambda e: errors.append(str(e)))
        p2.goto(f'http://localhost:{APORT}/#/'); p2.wait_for_selector('.site-name', timeout=15000); time.sleep(0.8)
        check('Harbor' not in p2.inner_text('#view'), 'an admin\'s Audits page does not show it')
        p2.goto(f'http://localhost:{APORT}/#/site/{sid}'); time.sleep(1.5)
        check('Harbor' not in p2.inner_text('#view'), 'and opening its address shows nothing of it')
        c2.close()
        # ---- 7. An outside website added by anybody else is a normal team audit ----
        s_, T = call(ADMIN_TOK, '/api/store', {'op': 'createOutside', 'url': 'othershop.com'})
        check(s_ == 200 and T.get('outside') and not T.get('priv') and T['id'] in (redis(['HKEYS', 'dsa:index'])[0] or []), 'added by a teammate: outside, not private, in the team list')
        s_, T2 = call(MEMBER_TOK, '/api/store', {'op': 'createOutside', 'url': 'https://othershop.com/'})
        check(s_ in (403, 409), 'the same website twice is refused (or not allowed for the role)')
        s_, T3 = call(OWNER_TOK, '/api/store', {'op': 'createOutside', 'url': 'harborglass.com'})
        check(s_ == 409, 'the owner adding the same website again is told it is there')
        s_, T4 = call(OWNER_TOK, '/api/store', {'op': 'createOutside', 'url': 'https://ed.multiscreensite.com/site/abc'})
        check(s_ == 400, 'a Duda editor address is not an outside website')
        check(not errors, 'no script errors: ' + '; '.join(errors[:3]))
        br.close()
except Exception:
    import traceback; traceback.print_exc(); ok = False
finally:
    srv.terminate()
    for pat in ['[f]ixsite.mjs', '[f]akeredis.mjs', '[d]ev-server.js']: subprocess.run(['pkill', '-f', pat])
print('ALL PASS' if ok else 'SOME FAILED')
