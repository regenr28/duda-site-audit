"""Demo mode is the app owner's alone (update 246): the profile button, the search entry and the help page show
for the owner only, and ?demo=1 on any other account opens the normal app.
Usage: python3 -I e2e_demoowner.py <app> <tests>"""
import json, os, subprocess, sys, time, urllib.request
from playwright.sync_api import sync_playwright
APP, TESTS = sys.argv[1], sys.argv[2]
OUT = os.path.join(TESTS, 'tk'); APORT = 3998
OWNER, MEMBER = 'tokadmin1234567890abcdef', 'tokmember1234567890abcde'
srv = subprocess.Popen(['node', os.path.join(OUT, 'run.mjs'), APP, TESTS], stdout=subprocess.PIPE, stderr=open(os.path.join(OUT, 'srv-demoowner.log'), 'w'), text=True)
assert srv.stdout.readline().strip() == 'READY'
fails = []
def check(ok, what, extra=''):
    print(('PASS ' if ok else 'FAIL ') + what, extra if not ok else '', flush=True)
    if not ok: fails.append(what)
def me(tok):
    req = urllib.request.Request(f'http://localhost:{APORT}/api/auth?op=me', headers={'Cookie': 'dsa_sess=' + tok})
    return json.loads(urllib.request.urlopen(req).read())
errors = []
try:
    check(me(OWNER).get('demoOk') is True, 'the owner account may use demo mode')
    check('demoOk' not in me(MEMBER), 'another account may not')
    with sync_playwright() as p:
        br = p.chromium.launch()
        def run(tok):
            ctx = br.new_context(viewport={'width': 1440, 'height': 1000})
            ctx.add_cookies([{'name': 'dsa_sess', 'value': tok, 'domain': 'localhost', 'path': '/'}])
            pg = ctx.new_page(); pg.on('pageerror', lambda e: errors.append(str(e)))
            pg.goto(f'http://localhost:{APORT}/?demo=1#/'); time.sleep(4)
            on = pg.evaluate("() => document.documentElement.classList.contains('demo-mode')")
            stored = pg.evaluate("() => localStorage.getItem('dsa-demo')")
            if on: pg.evaluate("() => localStorage.removeItem('dsa-demo')"); pg.goto(f'http://localhost:{APORT}/#/'); time.sleep(3)
            help_ = pg.evaluate("async () => (await (await fetch('/api/ai?op=help')).json()).sections.map(s => s.id)") if True else []
            ctx.close()
            return on, stored, help_
        on, stored, help_ = run(MEMBER)
        check(not on and not stored, '?demo=1 on another account opens the normal app (and does not stay on)', (on, stored))
        check('demo' not in help_, 'the help page about demo mode is not shown to another account')
        on, stored, help_ = run(OWNER)
        check(on and stored, '?demo=1 on the owner account starts demo mode', (on, stored))
        check('demo' in help_, 'the owner sees the help page about it')
        # Profile and search
        for tok, want, who in ((MEMBER, False, 'another account'), (OWNER, True, 'the owner')):
            ctx = br.new_context(viewport={'width': 1440, 'height': 1000})
            ctx.add_cookies([{'name': 'dsa_sess', 'value': tok, 'domain': 'localhost', 'path': '/'}])
            pg = ctx.new_page(); pg.on('pageerror', lambda e: errors.append(str(e)))
            pg.goto(f'http://localhost:{APORT}/#/'); time.sleep(3)
            pg.evaluate("() => { const b = document.querySelector('#snMe'); if (b) b.click(); }"); time.sleep(0.8)
            has = pg.locator('#meDemo').count() > 0
            opened = pg.locator('#meName').count() > 0
            check(opened and has == want, f'the profile shows Start demo mode for {who}: {want}', (opened, has))
            ctx.close()
        check(not errors, 'no script errors ' + ' | '.join(errors[:3]))
        br.close()
finally:
    srv.terminate()
print('ALL PASS' if not fails else 'SOME FAILED'); sys.exit(0 if not fails else 1)
