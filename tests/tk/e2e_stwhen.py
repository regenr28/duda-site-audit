"""The audit list shows when each item was found (or came back) and when its status last changed (and by whom,
or by a rescan), and can sort and filter by either. Items from before update 242 get their found date from the
scan reports the audit keeps.
Usage: python3 -I e2e_stwhen.py <app> <tests>"""
import json, os, subprocess, sys, urllib.request, urllib.error
APP, TESTS = sys.argv[1], sys.argv[2]
OUT = os.path.join(TESTS, 'tk'); APORT, RPORT = 3998, 8078
ADMIN, MEMBER = 'tokadmin1234567890abcdef', 'tokmember1234567890abcde'
srv = subprocess.Popen(['node', os.path.join(OUT, 'run.mjs'), APP, TESTS], stdout=subprocess.PIPE, stderr=open(os.path.join(OUT, 'srv-stwhen.log'), 'w'), text=True)
assert srv.stdout.readline().strip() == 'READY'
fails = []
def check(ok, what, extra=''):
    print(('PASS ' if ok else 'FAIL ') + what, extra if not ok else '', flush=True)
    if not ok: fails.append(what)
def redis(*cmds):
    req = urllib.request.Request(f'http://127.0.0.1:{RPORT}/pipeline', data=json.dumps(list(cmds)).encode(), method='POST')
    return [x.get('result') for x in json.loads(urllib.request.urlopen(req).read())]
def call(tok, path, body=None):
    req = urllib.request.Request(f'http://localhost:{APORT}{path}', data=json.dumps(body).encode() if body is not None else None, method='POST' if body is not None else 'GET',
                                 headers={'Cookie': 'dsa_sess=' + tok, 'Content-Type': 'application/json'})
    try: return 200, json.loads(urllib.request.urlopen(req, timeout=60).read())
    except urllib.error.HTTPError as e: return e.code, json.loads(e.read() or b'{}')
def F(i): return {'id': f'f{i}', 'num': i, 'code': 'TEXT_SPELLING', 'severity': 'warning', 'category': 'Content', 'message': 'Spelling mistake', 'path': '/', 'pages': ['/'], 'location': 'Body', 'selector': f'#x{i}', 'visibleOn': ['desktop'], 'found': 'teh'}
finds = [F(1), F(2), F(3), F(4), F(5)]
# Scan history: an early scan without a saved report, then two with reports (Nov 10: #1, #2; Nov 20: all but #5).
scans = [{'at': '2026-11-01T02:00:00Z', 'auto': True}, {'at': '2026-11-10T02:00:00Z', 'auto': True, 'rep': 'r1'}, {'at': '2026-11-20T03:15:00Z', 'auto': True, 'rep': 'r2'},
         {'at': '2026-11-21T03:15:00Z', 'auto': False, 'tool': 'Other tool'}]
site = {'id': 's1', 'siteId': 'abc123', 'host': 'ed.multiscreensite.com', 'businessName': 'Velvet Auto Care', 'pages': [{'path': '/', 'title': 'Home'}], 'findings': finds, 'scans': scans, 'scan': {'state': 'complete', 'finishedAt': '2026-11-20T03:15:00Z', 'pages': 1}}
rep_items = lambda ns: [{'id': f'f{n}', 'n': n, 'c': 'TEXT_SPELLING'} for n in ns]
redis(['SET', 'dsa:site:s1', json.dumps(site)], ['HSET', 'dsa:fnum:s1', 'f1', '1', 'f2', '2', 'f3', '3', 'f4', '4', 'f5', '5'],
      ['SET', 'dsa:scanrep:s1:r1', json.dumps({'at': '2026-11-10T02:00:00Z', 'items': rep_items([1, 2])})],
      ['SET', 'dsa:scanrep:s1:r2', json.dumps({'at': '2026-11-20T03:15:00Z', 'items': rep_items([1, 2, 3, 4])})])

import time
from playwright.sync_api import sync_playwright
errors = []
try:
    s, me = call(ADMIN, '/api/auth?op=me'); adm = (me.get('me') or me.get('user') or me).get('email', '')
    # f4: closed by a rescan long ago (the record the rescan writes, with the old stamp copied along).
    redis(['HSET', 'dsa:fstate:s1', 'f4', json.dumps({'status': 'done', 'assignee': '', 'updatedBy': adm, 'updatedAt': '2026-11-20T09:05:00Z', 'auto': 'rescan-gone', 'stAt': '2026-11-01T10:00:00Z', 'stFor': 'open'})])
    # f5: closed by a rescan, then back on the website today (written the way a scan writes it, update 242).
    from datetime import datetime, timezone
    nowz = datetime.now(timezone.utc).strftime('%Y-%m-%dT%H:%M:%S.000Z')
    redis(['HSET', 'dsa:fstate:s1', 'f5', json.dumps({'status': 'open', 'assignee': '', 'updatedBy': adm, 'updatedAt': nowz, 'auto': 'came-back'})],
          ['HSET', 'dsa:fadd:s1', 'f5', json.dumps({'a': '2026-11-25T01:00:00Z', 'b': nowz})])
    call(ADMIN, '/api/store', {'op': 'patchFinding', 'siteId': 's1', 'findingIds': ['f1'], 'changes': {'status': 'done'}})
    time.sleep(1.2)
    call(ADMIN, '/api/store', {'op': 'patchFinding', 'siteId': 's1', 'findingIds': ['f2'], 'changes': {'status': 'false'}})
    st1 = json.loads(redis(['HGET', 'dsa:fstate:s1', 'f1'])[0])
    time.sleep(1.2)
    call(ADMIN, '/api/store', {'op': 'patchFinding', 'siteId': 's1', 'findingIds': ['f1'], 'changes': {'assignee': ''}})
    st1b = json.loads(redis(['HGET', 'dsa:fstate:s1', 'f1'])[0])
    check(st1.get('stAt') and st1.get('stFor') == 'done' and st1.get('stBy') == adm, 'changing the status stamps when, by whom, and for which status')
    check(st1b.get('stAt') == st1.get('stAt') and st1b.get('updatedAt') != st1.get('updatedAt'), 'changing only the assignee does not move the status time')
    s, site = call(ADMIN, '/api/store?op=site&id=s1')
    fx = {f['id']: f for f in site['findings']}
    check(fx['f4'].get('stAt') == '2026-11-20T09:05:00Z', 'an item closed by a rescan shows the rescan\'s time, not an older copied stamp')
    # ---- When each item was found: filled in once from the saved scan reports ----
    check(fx['f1'].get('addAt') == '2026-11-10T02:00:00Z' and fx['f1'].get('addX') == 1, 'an older item in the oldest kept report (an earlier scan has no report) is "found by" that scan\'s date')
    check(fx['f3'].get('addAt') == '2026-11-20T03:15:00Z' and not fx['f3'].get('addX'), 'an older item first in a later report gets that scan\'s exact time')
    check(fx['f5'].get('addAt') == '2026-11-25T01:00:00Z' and fx['f5'].get('backAt') == nowz, 'a recorded find and come-back are kept as they are')
    bf = redis(['HGETALL', 'dsa:fadd:s1'])[0]
    check('_bf' in bf, 'filling in is done once (marked)')
    redis(['DEL', 'dsa:scanrep:s1:r1'])
    s, site2 = call(ADMIN, '/api/store?op=site&id=s1')
    check({f['id']: f for f in site2['findings']}['f1'].get('addAt') == '2026-11-10T02:00:00Z', '…and stays (the reports are not read again)')
    # ---- A scan records when it found each item, and when one came back after a rescan closed it ----
    site2 = dict(site, id='s2', siteId='abc124', findings=[], scans=[]); site2.pop('scan', None)
    redis(['SET', 'dsa:site:s2', json.dumps(site2)], ['HSET', 'dsa:fadd:s2', '_bf', 'x'])
    G = lambda i: dict(F(i), id=f'g{i}', selector=f'#g{i}')
    save = lambda fs: call(ADMIN, '/api/store', {'op': 'saveScan', 'id': 's2', 'result': {'findings': fs, 'pages': [{'path': '/'}], 'scan': {'state': 'complete', 'pages': 1}}})
    s1_, _r = save([G(1), G(2)])
    a1 = {k: json.loads(v) for k, v in zip(*[iter(redis(['HGETALL', 'dsa:fadd:s2'])[0])] * 2) if k != '_bf'}
    check(s1_ == 200 and set(a1) == {'g1', 'g2'} and all(x.get('a') for x in a1.values()), 'a scan records when it found each new item: ' + str((s1_, a1)))
    time.sleep(1.1); save([G(1)])
    st2 = json.loads(redis(['HGET', 'dsa:fstate:s2', 'g2'])[0] or '{}')
    check(st2.get('status') == 'done' and st2.get('auto') == 'rescan-gone', 'gone on the next scan: closed by the rescan')
    time.sleep(1.1); save([G(1), G(2)])
    a3 = {k: json.loads(v) for k, v in zip(*[iter(redis(['HGETALL', 'dsa:fadd:s2'])[0])] * 2) if k != '_bf'}
    check(a3['g2'].get('a') == a1['g2']['a'] and a3['g2'].get('b') and a3['g2']['b'] > a1['g2']['a'] and 'b' not in a3['g1'] and a3['g1']['a'] == a1['g1']['a'],
          'found again: "back" is recorded beside the first find (which does not move); an item that stayed keeps its date: ' + str(a3))
    s, S2 = call(ADMIN, '/api/store?op=site&id=s2')
    g2 = [f for f in S2['findings'] if f['id'] == 'g2' and not f.get('gone')]
    check(g2 and g2[0].get('backAt') == a3['g2']['b'] and g2[0].get('status') == 'open', 'the audit shows it as back, and open')
    raw2 = redis(['GET', 'dsa:site:s2'])[0]
    check('addAt' not in raw2 and 'backAt' not in raw2, 'the dates live beside the items, not inside the saved scan')
    with sync_playwright() as p:
        br = p.chromium.launch(); ctx = br.new_context(viewport={'width': 1440, 'height': 1000})
        ctx.add_cookies([{'name': 'dsa_sess', 'value': ADMIN, 'domain': 'localhost', 'path': '/'}])
        pg = ctx.new_page(); pg.on('pageerror', lambda e: errors.append(str(e)))
        pg.goto(f'http://localhost:{APORT}/#/site/s1'); pg.wait_for_selector('#ffst', timeout=30000); time.sleep(0.6)
        pg.select_option('#ffst', 'all'); time.sleep(0.6)
        rows = pg.evaluate("() => [...document.querySelectorAll('#itemRows > tr')].map(r => [r.querySelector('td:nth-child(2)') && r.querySelector('td:nth-child(2)').innerText.split('\\n')[0], (r.querySelector('.st-when') || {}).innerText || ''])")
        print('   rows:', rows)
        R = {r[0]: r[1] for r in rows}
        today = pg.evaluate("() => new Date().toLocaleString([], { weekday: 'short', month: 'short', day: 'numeric' })")
        r1 = R.get('#1') or ''
        check(r1.startswith('Added by Tue, Nov 10') and f'Changed {today}' in r1 and '\u00b7' in r1, 'a Done item shows when it was found, then when its status changed and who: ' + repr(r1))
        check('fixed on rescan' in (R.get('#4') or '') and 'Nov 20' in (R.get('#4') or ''), 'an item closed by a rescan says "fixed on rescan" and when')
        r3 = R.get('#3') or ''
        check(r3.startswith('Added Fri, Nov 20') and 'Changed' not in r3, 'an item nobody has changed shows only when it was found: ' + repr(r3))
        r5 = R.get('#5') or ''
        check(r5.startswith(f'Back {today}') and 'Changed' not in r5, 'an item back after a rescan shows "Back" (its reopening is not a second line): ' + repr(r5))
        tip5 = pg.locator('#itemRows > tr', has_text='#5').locator('.sw-add').get_attribute('title') or ''
        check('First found' in tip5 and 'Nov 25' in tip5, 'hovering "Back" also tells when it was first found: ' + tip5)
        pg.select_option('#ffsort', 'changed'); time.sleep(0.6)
        order = pg.evaluate("() => [...document.querySelectorAll('#itemRows > tr')].map(r => r.querySelector('td:nth-child(2)').innerText.split('\\n')[0])")
        print('   sorted:', order)
        check(order[:4] == ['#2', '#1', '#5', '#4'], 'Sort: last status change first puts the newest change on top (#5 came back before #1 and #2 were changed)')
        pg.select_option('#ffsort', 'added'); time.sleep(0.6)
        order2 = pg.evaluate("() => [...document.querySelectorAll('#itemRows > tr')].map(r => r.querySelector('td:nth-child(2)').innerText.split('\\n')[0])")
        check(order2[0] == '#5' and order2[1:3] == ['#4', '#3'], 'Sort: newest added first (back counts as newest): ' + repr(order2))
        pg.select_option('#ffsort', 'changed'); time.sleep(0.4)
        ids = lambda: pg.evaluate("() => [...document.querySelectorAll('#itemRows > tr')].map(r => r.querySelector('td:nth-child(2)').innerText.split('\\n')[0])")
        pg.select_option('#ffwhen', 'today'); time.sleep(0.6)
        check(sorted(ids()) == ['#1', '#2', '#5'], 'Changed today: only the items whose status changed today (any status)')
        check('Changed today (3)' in pg.inner_text('#ffwhen'), 'the period list says how many')
        pg.select_option('#ffwhenof', 'added'); time.sleep(0.6)
        check(ids() == ['#5'] and 'Added or back today (1)' in pg.inner_text('#ffwhen'), 'switched to "Added or back": today is what a scan found (or found again) today')
        check('Added or back today' in pg.inner_text('#view'), '…and the filter line says so')
        pg.select_option('#ffwhen', 'range'); time.sleep(0.4)
        pg.fill('#ffFrom', '2026-11-19'); pg.dispatch_event('#ffFrom', 'change'); time.sleep(0.4)
        pg.fill('#ffTo', '2026-11-21'); pg.dispatch_event('#ffTo', 'change'); time.sleep(0.6)
        check(sorted(ids()) == ['#3', '#4'] and 'Added or back Nov 19, 2026' in pg.inner_text('#view'), 'Added or back in a custom range: found by the Nov 20 scan: ' + repr(ids()))
        pg.fill('#ffFrom', ''); pg.dispatch_event('#ffFrom', 'change'); pg.fill('#ffTo', ''); pg.dispatch_event('#ffTo', 'change'); time.sleep(0.3)
        pg.select_option('#ffwhen', 'today'); pg.select_option('#ffwhenof', ''); time.sleep(0.6)
        pg.select_option('#ffst', 'done'); time.sleep(0.6)
        check(ids() == ['#1'], 'Done + Changed today: what was marked Done today: ' + repr(ids()))
        pg.select_option('#ffst', 'all'); pg.select_option('#ffwhen', '7d'); time.sleep(0.6)
        check('#4' not in ids() and '#1' in ids(), 'Changed in the last 7 days leaves out a change from a week ago')
        check('Changed in the last 7 days' in pg.inner_text('#view'), 'the filter line names the period')
        pg.select_option('#ffwhen', 'range'); time.sleep(0.6)
        check(pg.is_visible('#ffFrom') and pg.is_visible('#ffTo') and sorted(ids()) == ['#1', '#2', '#5'], 'Custom dates: two date boxes, starting at today: ' + repr(ids()))
        pg.fill('#ffFrom', '2026-11-19'); pg.dispatch_event('#ffFrom', 'change'); time.sleep(0.5)
        pg.fill('#ffTo', '2026-11-21'); pg.dispatch_event('#ffTo', 'change'); time.sleep(0.6)
        check(ids() == ['#4'], 'a custom range (Nov 19 \u2013 21) shows only what changed in it')
        check('Nov 19, 2026 \u2013 Nov 21, 2026' in pg.inner_text('#view'), 'the filter line names the dates')
        pg.click('#ffClear') if pg.locator('#ffClear').count() else None
        pg.select_option('#ffwhen', ''); time.sleep(0.4)
        tip = pg.get_attribute('#itemRows .sw-chg', 'title') or ''
        check('on ' in tip, 'hovering shows the full date')
        pg.goto(f'http://localhost:{APORT}/#/site/s1'); pg.reload(); pg.wait_for_selector('#ffst', timeout=15000); pg.select_option('#ffst', 'all'); time.sleep(0.8)
        pg.locator('table.findings').screenshot(path=os.path.join(OUT, 'stwhen.png'))
        # The item's own panel says when it was found too.
        pg.goto(f'http://localhost:{APORT}/#/site/s1/item/3'); pg.reload(); pg.wait_for_selector('#drawer', timeout=15000); time.sleep(0.6)
        check('Added Fri, Nov 20' in pg.inner_text('#drawer'), 'the item\'s panel says when it was found')
        br.close()
finally:
    srv.terminate()
check(not errors, 'no page errors ' + '; '.join(errors[:3]))
print('ALL PASS' if not fails else 'SOME FAILED'); sys.exit(1 if fails else 0)
