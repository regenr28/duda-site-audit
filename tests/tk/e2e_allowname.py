"""An approved name closes the AI's items that quote it (update 245): "HQD" approved as correct for this website,
then an AI item "At HQD, we go beyond…" (AI: text names a different business). Adding the approval, or saving an
approval that is already there, closes it at once as a False alarm; an item naming another business stays open.
Usage: python3 -I e2e_allowname.py <app> <tests>"""
import json, os, subprocess, sys, time, urllib.request, urllib.error
from playwright.sync_api import sync_playwright
APP, TESTS = sys.argv[1], sys.argv[2]
OUT = os.path.join(TESTS, 'tk'); APORT, RPORT = 3998, 8078
ADMIN = 'tokadmin1234567890abcdef'
srv = subprocess.Popen(['node', os.path.join(OUT, 'run.mjs'), APP, TESTS], stdout=subprocess.PIPE, stderr=open(os.path.join(OUT, 'srv-allowname.log'), 'w'), text=True)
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
def AI(i, quote, path='/paint-protection-ahwatukee', code='AI_TEXT_OTHER_BUSINESS'):
    return {'id': f'f{i}', 'num': i, 'code': code, 'severity': 'critical', 'category': 'Business name', 'message': 'AI: text names a different business', 'path': path, 'pages': [path],
            'location': 'Body', 'selector': f'#t{i}', 'visibleOn': ['desktop'], 'found': f'"{quote}"', 'expected': 'Suggested: At Hyer Quality Detail, we go beyond',
            'ai': {'verdict': 'other_business', 'confidence': 0.7, 'reason': "'HQD' used as business name", 'quote': quote}}
finds = [AI(15, 'At HQD, we go beyond basic services to offer'), AI(16, 'HQD ceramic coating keeps paint glossy', '/'), AI(17, 'At Joe’s Detailing, we go beyond')]
now = '2026-12-08T12:00:00Z'
site = {'pages': [{'path': '/', 'title': 'Home'}, {'path': '/paint-protection-ahwatukee', 'title': 'PPF Ahwatukee'}], 'id': 's1', 'siteId': 'abc123', 'host': 'ed.multiscreensite.com',
        'businessName': 'Hyer Quality Detail', 'truth': {'businessName': 'Hyer Quality Detail', 'names': ['Hyer Quality Detail'], 'emails': [], 'phones': [], 'socials': {}, 'addresses': []},
        'people': [], 'findings': finds, 'scan': {'state': 'complete', 'finishedAt': now, 'pages': 2},
        # Approved before this update: it did not close #15 then.
        'allow': [{'key': 'name:hqd', 'type': 'name', 'value': 'HQD', 'mode': 'allow', 'reason': 'The abbreviation of the company', 'by': 'admin@8bitcreative.com', 'byName': 'Reymark', 'at': now, 'history': []}]}
redis(['SET', 'dsa:site:s1', json.dumps(site)], ['HSET', 'dsa:fnum:s1', *sum([[f['id'], str(f['num'])] for f in finds], [])])
call(ADMIN, '/api/store', {'op': 'scanState', 'id': 's1', 'scan': {'state': 'complete'}})
def items():
    s, b = call(ADMIN, '/api/store?op=site&id=s1')
    return {f['id']: f for f in (b.get('site') or b)['findings']}
errors = []
try:
    with sync_playwright() as p:
        br = p.chromium.launch(); ctx = br.new_context(viewport={'width': 1440, 'height': 1000})
        ctx.add_cookies([{'name': 'dsa_sess', 'value': ADMIN, 'domain': 'localhost', 'path': '/'}])
        pg = ctx.new_page(); pg.on('pageerror', lambda e: errors.append(str(e))); pg.on('dialog', lambda d: d.accept())
        pg.goto(f'http://localhost:{APORT}/#/site/s1'); pg.wait_for_selector('#sRescan', timeout=20000); time.sleep(1)
        ed = pg.locator('[data-allow-edit="name:hqd"]')
        if not ed.count() or not ed.first.is_visible():
            for t in pg.locator('summary, button, a').filter(has_text='Reference').all()[:3]:
                try: t.click(); time.sleep(0.5)
                except Exception: pass
        ed.first.click(); time.sleep(0.6)
        hit = pg.inner_text('#alHit')
        check('2 open audit items' in hit, 'editing the HQD approval says it covers 2 open items', hit)
        pg.click('#alShow'); time.sleep(0.3); hit = pg.inner_text('#alHit')
        check('#15' in hit and '#16' in hit and '#17' not in hit, 'Show them lists #15 and #16, not the item naming another business', hit)
        pg.click('#alSave'); time.sleep(2)
        it = items()
        check(it['f15']['status'] == 'false' and it['f16']['status'] == 'false', 'saving closes #15 and #16 as a False alarm, at once (no rescan)', (it['f15'].get('status'), it['f16'].get('status')))
        check('approved as correct for this website' in ((it['f15'].get('auto') or {}).get('note') or ''), '…with the reason on the item', it['f15'].get('auto'))
        check(it['f17']['status'] == 'open', 'the item naming another business stays open')
        act = [json.loads(x)['text'] for x in redis(['LRANGE', 'dsa:act:s1', 0, 5])[0]]
        check(any('updated HQD' in t and '2 open items closed' in t for t in act), "the audit's Activity says how many it closed", act[:2])
        # A new approval closes what it covers when it is added.
        redis(['HDEL', 'dsa:fstate:s1', 'f15', 'f16'])
        s, b = call(ADMIN, '/api/store', {'op': 'allowAdd', 'id': 's1', 'type': 'name', 'value': 'Hyer QD', 'key': 'name:hyerqd', 'reason': 'x', 'closeIds': ['f17']})
        check(s == 200 and b.get('closed') == 1 and items()['f17']['status'] == 'false', 'adding an approval still closes the ids the page sends', b)
        check(not errors, 'no script errors ' + ' | '.join(errors[:3]))
        br.close()
finally:
    srv.terminate()
print('ALL PASS' if not fails else 'SOME FAILED'); sys.exit(0 if not fails else 1)
