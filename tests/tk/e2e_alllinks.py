"""Every link is read by the AI (update 244). A full scan of a made-up website with a stand-in AI:
- every internal link and button goes to the AI, with no limit of 150, including links whose words match their page;
- a link the simple rules passed because the page it opens mentions its words in passing is now reported when the AI is sure;
- a link whose words name the page it opens is only overruled by a very sure answer;
- every link to another website is read for draft, editor, staging, local and test addresses: a sure answer is critical,
  a less sure one a warning For clarification; social links and links the rules already reported are not sent.
Usage: python3 -I e2e_alllinks.py <app> <tests>"""
import json, os, re, subprocess, sys, time, threading, urllib.parse
from http.server import BaseHTTPRequestHandler, HTTPServer
from playwright.sync_api import sync_playwright
APP, TESTS = sys.argv[1], sys.argv[2]
OUT = os.path.join(TESTS, 'tk'); APORT, AIPORT = 3998, 8116
SEEN = {'links': [], 'addr': [], 'addrSystem': ''}
DRAFTS = {'https://staging-shine.vercel.app/contact': ('staging', 0.96), 'https://shinedetailing.wixsite.com/old-site': ('staging', 0.8)}
class AI(BaseHTTPRequestHandler):
    def do_POST(self):
        body = json.loads(self.rfile.read(int(self.headers.get('content-length') or 0)) or b'{}')
        system = body.get('system') if isinstance(body.get('system'), str) else json.dumps(body.get('system'))
        user = ''.join(m['content'] if isinstance(m['content'], str) else ''.join(c.get('text', '') for c in m['content']) for m in body.get('messages', []))
        results = []
        if 'LINKS from a small business website to OTHER websites' in system:
            SEEN['addrSystem'] = system
            for m in re.finditer(r'^(\d+) \| (\S+) \|(.*)$', user, re.M):
                SEEN['addr'].append(m.group(0))
                if m.group(2) in DRAFTS:
                    k, c = DRAFTS[m.group(2)]
                    results.append({'i': int(m.group(1)), 'verdict': 'draft', 'kind': k, 'confidence': c, 'reason': 'a staging copy of the website'})
        elif 'BUTTONS and LINKS' in system:
            for m in re.finditer(r'^(\d+) \| (\[button\] )?([^|(]*?)( \(one phrase across \d+ links\))? \|(.*)$', user, re.M):
                words = m.group(3).strip(); SEEN['links'].append(m.group(0))
                if words == 'Window Tint': results.append({'i': int(m.group(1)), 'verdict': 'wrong_page', 'confidence': 0.97, 'reason': 'promises tint, opens the PPF page', 'expected': '/service/window-tinting'})
                elif words == 'Paint Protection Film': results.append({'i': int(m.group(1)), 'verdict': 'wrong_page', 'confidence': 0.9, 'reason': 'stand-in unsure', 'expected': '/service/window-tinting'})
        elif 'You review image ALT TEXT' in system:
            for m in re.finditer(r'^(\d+) \| ', user, re.M): results.append({'i': int(m.group(1)), 'verdict': 'describes_image', 'confidence': 0.9, 'reason': 'photo', 'suggestion': ''})
        out = json.dumps({'model': 'claude-haiku-4-5-20251001', 'content': [{'type': 'text', 'text': json.dumps({'results': results})}], 'usage': {'input_tokens': 900, 'output_tokens': 120}}).encode()
        self.send_response(200); self.send_header('Content-Type', 'application/json'); self.end_headers(); self.wfile.write(out)
    def log_message(self, *a): pass
threading.Thread(target=HTTPServer(('127.0.0.1', AIPORT), AI).serve_forever, daemon=True).start()
env = dict(os.environ, ANTHROPIC_API_KEY='sk-test', ANTHROPIC_API_BASE=f'http://127.0.0.1:{AIPORT}/v1', ANTHROPIC_MODEL='claude-haiku-4-5-20251001', AI_ORDER='anthropic')
srv = subprocess.Popen(['node', os.path.join(OUT, 'run.mjs'), APP, TESTS], stdout=subprocess.PIPE, stderr=open(os.path.join(OUT, 'srv-alllinks.log'), 'w'), text=True, env=env)
assert srv.stdout.readline().strip() == 'READY'
ok = True
def check(c, label):
    global ok
    print(('PASS ' if c else 'FAIL ') + label, flush=True); ok = ok and bool(c)
errors = []
L = lambda p: '/site/abc123' + p
def page(title, body, h1=None): return f'<html><head><title>{title} | Shine Detailing</title></head><body><div id="dmcontent"><h1>{h1 or title}</h1>{body}</div></body></html>'
MANY = ''.join(f'<p>Visit number {n}: see <a href="{L("/blog/tips")}">tip {n} on keeping a car clean</a> for more.</p>' for n in range(1, 201))
PAGES = {
    '/': page('Home', '<p>Shine Detailing protects cars in Warminster, PA.</p>'
        f'<p id="a1">Our <a href="{L("/service/paint-protection-film")}">Window Tint</a> keeps the cabin cool.</p>'          # opens PPF; PPF page mentions tint in passing
        f'<p id="a2">Our <a href="{L("/service/paint-protection-film")}">Paint Protection Film</a> stops chips.</p>'        # plain match
        f'<p id="a3">Get a quote at our <a href="https://staging-shine.vercel.app/contact">contact page</a>.</p>'
        f'<p id="a4">See the <a href="https://shinedetailing.wixsite.com/old-site">old gallery</a>.</p>'
        f'<p id="a5">We install <a href="https://www.stekusa.com/">STEK</a> film.</p>'
        f'<p id="a6">Follow us on <a href="https://www.facebook.com/shinedetailing">Facebook</a>.</p>'
        f'<p id="a7">Book on the <a href="https://my.duda.co/site/abc123/contact?preview=true&nee=true">booking page</a>.</p>'),
    '/service/paint-protection-film': page('Paint Protection Film', '<p>Our PPF stops rock chips on any car. Pair it with window tint for a complete package.</p>'),
    '/service/window-tinting': page('Window Tinting', '<p>Window film for heat and privacy.</p>'),
    '/blog/tips': page('Car Care Tips', '<p>Our blog of car care tips.</p>' + MANY),
}
META = {'host': 'ed.multiscreensite.com', 'siteId': 'abc123', 'site': {'site_business_info': {'business_name': 'Shine Detailing'}},
        'content': {'location_data': {'address': {'streetAddress': '1 Main St', 'city': 'Warminster', 'region': 'PA', 'postalCode': '18974'}}, 'social_accounts': {'facebook': 'shinedetailing'}},
        'pages': [{'path': p, 'title': p} for p in PAGES], 'errors': []}
def site_route(r):
    if 'light=1' in r.request.url: return r.fulfill(status=200, content_type='application/json', body=json.dumps({'siteId': 'abc123', 'publishStatus': 'NOT_PUBLISHED'}))
    return r.fulfill(status=200, content_type='application/json', body=json.dumps(META))
def fetch_route(r):
    path = urllib.parse.parse_qs(urllib.parse.urlparse(r.request.url).query).get('path', ['/'])[0]
    base = 'https://ed.multiscreensite.com/site/abc123'
    return r.fulfill(status=200, content_type='application/json', body=json.dumps({'status': 200 if path in PAGES else 404, 'html': PAGES.get(path, '<html><body data-page-alias="dmPageNotFound">404</body></html>'), 'url': base + ('' if path == '/' else path)}))
try:
    with sync_playwright() as p:
        br = p.chromium.launch(); ctx = br.new_context(viewport={'width': 1440, 'height': 1000}); ctx.add_cookies([{'name': 'dsa_sess', 'value': 'tokadmin1234567890abcdef', 'domain': 'localhost', 'path': '/'}])
        ctx.route('**/api/site?*', site_route); ctx.route('**/api/fetch?*', fetch_route)
        ctx.route('**/api/check', lambda r: r.fulfill(status=200, content_type='application/json', body=json.dumps({'results': [{'url': u, 'status': 200} for u in (json.loads(r.request.post_data or '{}').get('urls') or [])]})))
        pg = ctx.new_page(); pg.on('pageerror', lambda e: errors.append(str(e))); pg.on('dialog', lambda d: d.accept())
        pg.goto(f'http://localhost:{APORT}/#/site/s1'); pg.wait_for_selector('#sRescan', timeout=20000); time.sleep(1)
        pg.click('#sRescan')
        S = {}
        for _ in range(240):
            time.sleep(1)
            S = pg.evaluate("async () => (await (await fetch('/api/store?op=site&id=s1')).json())")
            if (S.get('scan') or {}).get('state') == 'complete': break
        F = [f for f in S.get('findings') or [] if not f.get('gone')]
        LF = [f for f in F if f['code'].startswith('LINK_')]
        for f in LF: print('  ', f['code'], f['severity'], '|', f.get('found'), '|', f.get('expected'), '| clarify' if f.get('clarify') else '', flush=True)
        words = [l.split(' | ')[1] for l in SEEN['links']]
        tips = [w for w in words if w.startswith('tip ')]
        check(len(tips) == 200, f'all 200 links on one page go to the AI (no limit of 150): {len(tips)} sent')
        check('Paint Protection Film' in words, 'a link whose words name the page it opens is read by the AI too')
        wt = [f for f in LF if f['code'] == 'LINK_WRONG_PAGE' and '"Window Tint"' in (f.get('found') or '')]
        check(wt and '/service/window-tinting' in (wt[0].get('expected') or ''), '"Window Tint" opening the PPF page (which mentions tint in passing) is now reported, with the tint page')
        check(not [f for f in LF if '"Paint Protection Film"' in (f.get('found') or '')], 'a not-very-sure answer does not overrule a link whose words name its page')
        sent_addr = [l.split(' | ')[1] for l in SEEN['addr']]
        check('https://staging-shine.vercel.app/contact' in sent_addr and 'https://www.stekusa.com/' in sent_addr, 'links to other websites are read by the AI for draft and test addresses')
        check(not any('facebook.com' in a for a in sent_addr), 'social links are not sent (the social checks handle them)')
        check(not any('my.duda.co' in a for a in sent_addr), 'a link the rules already reported is not sent again')
        check([f for f in LF if f['code'] == 'LINK_EDITOR_URL' and 'my.duda.co' in (f.get('found') or '')], '…and the rules report the my.duda.co link')
        d1 = [f for f in LF if f['code'] == 'LINK_DRAFT_URL' and 'staging-shine.vercel.app' in (f.get('found') or '')]
        check(d1 and d1[0]['severity'] == 'critical' and not d1[0].get('clarify') and '"contact page"' in d1[0]['found'] and 'staging or draft copy' in d1[0]['message'], 'a sure draft address is critical, with the link\'s words and the address')
        d2 = [f for f in LF if f['code'] == 'LINK_DRAFT_URL' and 'wixsite.com' in (f.get('found') or '')]
        check(d2 and d2[0]['severity'] == 'warning' and d2[0].get('clarify'), 'a less sure draft address is a warning For clarification')
        check(not [f for f in LF if f['code'] == 'LINK_DRAFT_URL' and 'stekusa' in (f.get('found') or '')], 'a live maker\'s website is not reported')
        check('localhost' in SEEN['addrSystem'] and 'FINE' in SEEN['addrSystem'], 'the AI is told what a draft address is and what is fine')
        ai = ((S.get('scan') or {}).get('ai') or {})
        check((ai.get('addresses') or {}).get('flagged') == 2 and (ai.get('addresses') or {}).get('checked', 0) >= 3, 'the scan summary says how many addresses were read and flagged: ' + json.dumps(ai.get('addresses')))
        check((ai.get('links') or {}).get('checked', 0) >= 202, 'the scan summary counts every link read: ' + json.dumps(ai.get('links')))
        check(not errors, 'no script errors ' + ' | '.join(errors[:3]))
        br.close()
finally:
    srv.terminate()
print('ALL PASS' if ok else 'SOME FAILED'); sys.exit(0 if ok else 1)
