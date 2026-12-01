"""The page read's "unfinished text" and "note left in" answers, checked against the page in a full scan.
The eight reported cases (#1472-#1475, #1478, #1484, #1745, #1746) as real pages with links and bold words in
their paragraphs, placed after enough blog pages that the website-wide paragraph list stops before them; a
stand-in AI that makes the same mistakes (quotes the audit's own cut as unfinished copy); and real problems that
must still be found. Usage: python3 -I e2e_fragments.py <app> <tests>"""
import hashlib, json, os, re, subprocess, sys, time, threading, urllib.request, urllib.parse
from http.server import BaseHTTPRequestHandler, HTTPServer
from playwright.sync_api import sync_playwright
APP, TESTS = sys.argv[1], sys.argv[2]
OUT = os.path.join(TESTS, 'tk'); APORT, RPORT, AIPORT = 3998, 8078, 8113
SITE = 'abc123'; TOK = 'tokadmin1234567890abcdef'
MARK = '[… audit cut'
FILL = 'Regular care, the right products and a little time each month keep a vehicle looking its best for longer, whatever the season.'
def filler(n, tag): return ''.join(f'<p>{tag} note {k + 1}: {FILL}</p>' for k in range(n))
CASES = {
    '/choosing-the-right-auto-detailing-service-a-comprehensive-guide': (
        "<p><strong>Eco-Friendly and Biodegradable Options:</strong> Detailers who use eco-friendly and biodegradable products demonstrate a commitment to both your vehicle's well-being and the environment. These sustainable practices are safer for your car and reduce the <a href=\"/site/abc123/ceramic-coating\">ecological footprint</a> of the detailing process. Ask any detailer which products they use.</p>",
        "Eco-Friendly and Biodegradable Options: Detailers who use eco-friendly and biodegradable products demonstrate a commitment to both your vehicle's well-being and the environment. These sustainable practices are safer for you",
        'The text ends at “safer for you” without punctuation or continuation.', ''),
    '/diy-vs-professional-full-auto-detailing-which-is-better-a-comparison-of-costs-and-results': (
        '<p>When it comes to <a href="/site/abc123/diy">DIY detailing</a> costs, the <strong>initial investment</strong> involves purchasing equipment such as microfiber cloths, car shampoo, wax, and interior cleaners.</p>',
        'When it comes to DIY detai', 'The sentence stops mid-word.', ''),
    '/full-detailing-vs-basic-wash-understanding-the-key-differences': (
        '<p>Additionally, understanding the <em>long-term</em> effects of each service can guide owners in making their choice.</p>',
        'Additionally, understanding the long-te', 'The sentence is cut off mid-word.', ''),
    '/long-lasting-ceramic-coating-essential-maintenance-tips-for-vehicle-protection': (
        '<p><strong>Plus</strong>, who doesn’t love that freshly cleaned look? A quick rinse every week keeps the coating working.</p>',
        'Pl', 'A stray fragment "Pl" was left in the copy.', ''),
    '/the-top-benefits-of-vehicle-window-tinting-heat-reduction-and-uv-protection': (
        "<p>Consider when you step into a luxury car with dark, even tint. The privacy, the cooler cabin and the clean lines all add up, creating an allure that goes beyond what's under the hood. It is the kind of first impression that lasts a long time.</p>",
        'Consider when you step into a luxury car with dark, even tint. The privacy, the cooler cabin and the clean lines all add up, creating a',
        'The text stops at “tim” and never finishes the thought.', ''),
    '/window-tinting-for-vehicle-owners-why-its-essential-for-uv-protection': (
        '<p>Many car owners notice that their interiors remain in better condition for longer with <a href="/site/abc123/window-tint">tinted windows</a>.</p>',
        'Many car owners notice that t', 'The sentence breaks off after "that t".', ''),
    '/how-full-detailing-services-remove-tough-stains-and-odors-from-your-car': (
        '<p>Leather is a natural material, and harsh cleaners strip the oils that keep it supple, so using appropriate conditioners helps restore its <strong>natural luster</strong> while preventing further deterioration.</p>',
        'Leather is a natural material, and harsh cleaners strip the oils that keep it supple, so using appropr',
        'Unfinished sentence ending "so using appropr".', 'so using appropriate leather conditioners is essential.'),
    '/the-ultimate-guide-to-ppf-how-it-guards-against-chips-scratches-and-uv-damage': (
        '<p>One of the primary objectives of <a href="/site/abc123/ppf">paint protection film</a> is to keep chips and scratches off the paint you paid for. Just imagine having a protective shield around your car at all times, quietly taking the hits from gravel and road debris.</p>',
        'One of the primary objectives of paint protection film is to keep chips and scratches off the paint you paid for. Just imagi',
        'The text stops at “shiel”, mid-word.', ''),
}
PAGES = {'/': ('Specialty Wraps Co | Wraps, Tint & Detailing', '<h1>Specialty Wraps Co</h1><p>Wraps, window tint and detailing.</p>')}
# Enough blog pages that the website-wide list of paragraphs (6000 rows over three devices) runs out first.
for k in range(42): PAGES[f'/blog-tips-{k}'] = (f'Detailing tips {k}', f'<h1>Detailing tips {k}</h1>' + filler(48, f'Tip {k}'))
# A page longer than the 400 paragraphs a page read keeps: its text is not read in full.
PAGES['/huge'] = ('Everything about care', '<h1>Everything about care</h1>' + filler(410, 'Care'))
# Real problems: a paragraph that stops on the page, and an internal note the rules do not catch.
PAGES['/genuine'] = ('Ceramic Coating | Specialty Wraps Co', '<h1>Ceramic Coating</h1><p>Our ceramic coating packages start at $499 and include a full <a href="/site/abc123/x">decontamination wash</a> and</p><p>Window tint shades from 5% to 70%. Waiting on photos from the shop for this section.</p><p>Book online today.</p>')
for path, (html, *_r) in CASES.items(): PAGES[path] = (path.strip('/').replace('-', ' ').title()[:60], '<h1>Guide</h1>' + filler(12, 'Intro') + html + filler(10, 'More'))
SEEN = {'copy': {}, 'calls': 0, 'fit': 0}
class AI(BaseHTTPRequestHandler):
    """A stand-in AI that makes the reported mistakes on purpose."""
    def do_POST(self):
        body = json.loads(self.rfile.read(int(self.headers.get('content-length') or 0)) or b'{}')
        system = body.get('system') if isinstance(body.get('system'), str) else json.dumps(body.get('system'))
        user = ''.join(m['content'] if isinstance(m['content'], str) else ''.join(c.get('text', '') for c in m['content']) for m in body.get('messages', []))
        SEEN['calls'] += 1
        results = []
        if 'You review image ALT TEXT' in system:
            for m in re.finditer(r'^(\d+) \| ', user, re.M): results.append({'i': int(m.group(1)), 'verdict': 'describes_image', 'confidence': 0.9, 'reason': 'photo', 'suggestion': ''})
        elif 'is about what its ADDRESS' in system:
            SEEN['fit'] += 1
            SEEN['system'] = system
            for part in user.split('\n=== [')[1:]:
                m = re.match(r'(\d+)\] (\S+)', part); i, path = int(m.group(1)), m.group(2)
                cm = re.search(r'^(Copy[^:]*): (.*)$', part, re.M)
                SEEN['copy'][path] = (cm.group(1), cm.group(2)) if cm else ('', '')
                copy = cm.group(2) if cm else ''
                def note(q, why, sug='', t='editor_note'): results.append({'i': i, 'type': t, 'part': 'body', 'quote': q, 'confidence': 0.92, 'reason': why, 'suggestion': sug})
                if path in CASES:
                    _h, q, why, sug = CASES[path]; note(q, why, sug)
                elif path == '/genuine':
                    note('include a full decontamination wash and', 'The sentence stops after "and".', 'and a clay bar treatment.', 'unfinished')
                    note('Waiting on photos from the shop for this section.', 'An internal note to the team was left in.')
                elif path == '/huge':
                    note('words this stand-in made up for a page that was not read in full and', 'The sentence stops mid-sentence.')
                elif MARK in copy:
                    # The reported mistake, everywhere: the words that run into the audit's cut, a letter short.
                    words = copy.split(MARK)[0].strip().split(' ')[-8:]
                    note(' '.join(words)[:-2], 'The text stops mid-word.')
        out = json.dumps({'model': 'claude-haiku-4-5-20251001', 'content': [{'type': 'text', 'text': json.dumps({'results': results})}], 'usage': {'input_tokens': 900, 'output_tokens': 120}}).encode()
        self.send_response(200); self.send_header('Content-Type', 'application/json'); self.end_headers(); self.wfile.write(out)
    def log_message(self, *a): pass
threading.Thread(target=HTTPServer(('127.0.0.1', AIPORT), AI).serve_forever, daemon=True).start()
env = dict(os.environ, ANTHROPIC_API_KEY='sk-test', ANTHROPIC_API_BASE=f'http://127.0.0.1:{AIPORT}/v1', ANTHROPIC_MODEL='claude-haiku-4-5-20251001', AI_ORDER='anthropic')
srv = subprocess.Popen(['node', os.path.join(OUT, 'run.mjs'), APP, TESTS], stdout=subprocess.PIPE, stderr=open(os.path.join(OUT, 'srv-fragments.log'), 'w'), text=True, env=env)
assert srv.stdout.readline().strip() == 'READY'
def redis(*cmds):
    req = urllib.request.Request(f'http://127.0.0.1:{RPORT}/pipeline', data=json.dumps(list(cmds)).encode(), method='POST')
    return [x.get('result') for x in json.loads(urllib.request.urlopen(req).read())]
def L(p): return '/site/' + SITE + ('' if p == '/' else p)
ORDER = ['/'] + [p for p in PAGES if p.startswith('/blog-')] + ['/huge', '/genuine'] + list(CASES)
def page_html(path):
    if path not in PAGES: return {'status': 404, 'html': '<html><body data-page-alias="dmPageNotFound"></body></html>', 'url': ''}
    title, body = PAGES[path]
    nav = '<div id="hcontainer" class="dmHeader"><a href="/site/abc123/">Home</a></div>'
    return {'status': 200, 'html': f'<html><head><title>{title}</title><meta name="description" content="{title} from Specialty Wraps Co."></head><body>{nav}<div id="dmcontent">{body}</div></body></html>', 'url': f'https://ed.multiscreensite.com/site/{SITE}{path}'}
META = {'host': 'ed.multiscreensite.com', 'siteId': SITE, 'site': {'site_business_info': {'business_name': 'Specialty Wraps Co'}, 'site_domain': ''},
        'content': {'business_data': {'name': 'Specialty Wraps Co'}, 'location_data': {'phones': [{'phoneNumber': '(254) 555-0142'}], 'address': {'city': 'Temple', 'region': 'TX', 'zip_code': '76501', 'street': '1 Main St'}}},
        'pages': [{'path': p, 'title': p, 'noIndex': False} for p in ORDER], 'errors': []}
def route(r):
    u = urllib.parse.urlparse(r.request.url); q = dict(urllib.parse.parse_qsl(u.query)); p = u.path
    if p == '/api/fetch': return r.fulfill(status=200, content_type='application/json', body=json.dumps(page_html(q.get('path'))))
    if p == '/api/site': return r.fulfill(status=200, content_type='application/json', body=json.dumps(META))
    if p in ('/api/social', '/api/check'): return r.fulfill(status=200, content_type='application/json', body='[]' if p == '/api/check' else '{}')
    if p == '/api/imghash': return r.fulfill(status=200, content_type='application/json', body=json.dumps({'hashes': {}}))
    return r.continue_()
ok = True
def check(c, label):
    global ok
    print(('PASS ' if c else 'FAIL ') + label, flush=True); ok = ok and bool(c)
DIY = '/diy-vs-professional-full-auto-detailing-which-is-better-a-comparison-of-costs-and-results'
LONG = 'Earlier scan: ' + ('the audit shortened this page and the old read called it a writer’s note left in the text, ' * 8)
# Items an earlier scan (check version 64) left behind: a false note on a reported page, and one on the page
# whose text cannot be read in full (it must stay as it is). Its long quote checks the display limit.
LEGACY = [
    {'id': 'legacy-diy', 'num': 1473, 'code': 'AI_PAGE_NOTE', 'severity': 'critical', 'category': 'Content', 'message': 'AI: a note from the writer or the team was left in the text (page copy)', 'found': '"When it comes to DIY detai"', 'path': DIY, 'pages': [DIY], 'devices': ['desktop'], 'visibleOn': ['desktop'], 'hiddenOn': [], 'selector': '(page)', 'location': 'Body'},
    {'id': 'legacy-huge', 'num': 1500, 'code': 'AI_PAGE_NOTE', 'severity': 'critical', 'category': 'Content', 'message': 'AI: a note from the writer or the team was left in the text (page copy)', 'found': '"' + LONG + '"', 'path': '/huge', 'pages': ['/huge'], 'devices': ['desktop'], 'visibleOn': ['desktop'], 'hiddenOn': [], 'selector': '(page)', 'location': 'Body'},
]
site = json.loads(redis(['GET', 'dsa:site:s1'])[0])
site.update({'findings': LEGACY, 'scan': {'state': 'complete', 'cv': 64, 'finishedAt': '2026-11-28T10:00:00.000Z', 'pages': len(ORDER)}, 'pages': [{'path': p} for p in ORDER]})
redis(['SET', 'dsa:site:s1', json.dumps(site)])
# ---- Remembered answers: only page reads that hold an old note answer are asked again ----
sha = lambda x: hashlib.sha256(x.encode()).hexdigest()
BIZ = {'name': 'Cache Co', 'city': 'Austin', 'region': 'TX'}
CK = 'dsa:aic:' + sha('|'.join([BIZ['name'], BIZ['city'], BIZ['region'], '0']))[:20]
def item(i, path, excerpt): return {'i': i, 'path': path, 'title': 'T ' + path, 'description': 'D', 'h1': ['H'], 'heads': [], 'excerpt': excerpt, 'cut': 'none', 'urlServices': [], 'urlPlace': ''}
def fkey(x): return 'f4' + sha(json.dumps([x['path'], x['title'], x['description'], x['h1'], x['heads'], x['excerpt']], separators=(',', ':'), ensure_ascii=False))[:18]
A0 = item(0, '/old-note', 'When it comes to DIY detailing costs, the initial investment is small.')
B0 = item(1, '/old-topic', 'Window tint keeps the cabin cool.')
C0 = item(2, '/new-note', 'Plus, who doesn’t love that look?')
redis(['HSET', CK, fkey(A0), json.dumps({'r': [{'type': 'editor_note', 'part': 'body', 'quote': 'When it comes to DIY detai', 'confidence': 0.9, 'reason': 'stops mid-word', 'suggestion': ''}]}),
       fkey(B0), json.dumps({'r': [{'type': 'wrong_service', 'part': 'body', 'quote': 'keeps the cabin cool', 'confidence': 0.9, 'reason': 'old answer kept', 'suggestion': ''}]}),
       fkey(C0), json.dumps({'r': [{'type': 'editor_note', 'part': 'body', 'quote': 'Pl', 'confidence': 0.9, 'reason': 'kept', 'suggestion': '', 'nv': 2}]}),
       'p2keepme', '0', 'l4keepme', '0'])
def ai_post(body):
    req = urllib.request.Request(f'http://localhost:{APORT}/api/ai', data=json.dumps(body).encode(), method='POST', headers={'Cookie': 'dsa_sess=' + TOK, 'Content-Type': 'application/json'})
    return json.loads(urllib.request.urlopen(req, timeout=60).read())
before = SEEN['fit']
r = ai_post({'op': 'pagefit', 'business': BIZ, 'pages': [], 'items': [A0, B0, C0]})
check(SEEN['fit'] == before + 1 and set(SEEN['copy']) >= {'/old-note'} and '/old-topic' not in SEEN['copy'] and '/new-note' not in SEEN['copy'], 'an old note answer is asked again; other remembered page reads (and new-style notes) are reused')
check(any(x.get('reason') == 'old answer kept' for x in r.get('results', [])), '…the remembered wrong-service answer still comes back as it was')
check(redis(['HGET', CK, 'p2keepme'])[0] == '0' and redis(['HGET', CK, 'l4keepme'])[0] == '0', 'proofreading and link answers in the same store are untouched')
SEEN['copy'].clear()

errors = []
def scan(pg, prev=None):
    pg.goto(f'http://localhost:{APORT}/#/site/s1'); pg.wait_for_selector('#sRescan:not([disabled])', timeout=300000); time.sleep(1.2)
    pg.click('#sRescan')
    for _ in range(400):
        time.sleep(1)
        S = pg.evaluate("async () => (await fetch('/api/store?op=site&id=s1')).json()")
        sc = S.get('scan') or {}
        if sc.get('state') in ('complete', 'failed') and sc.get('finishedAt') != (prev or {}).get('finishedAt') and sc.get('finishedAt') != '2026-11-28T10:00:00.000Z':
            pg.wait_for_selector('#sRescan:not([disabled])', timeout=300000); time.sleep(1); return S
    return S
try:
    with sync_playwright() as p:
        br = p.chromium.launch(); ctx = br.new_context(viewport={'width': 1440, 'height': 1000})
        ctx.add_cookies([{'name': 'dsa_sess', 'value': TOK, 'domain': 'localhost', 'path': '/'}])
        pg = ctx.new_page(); pg.on('pageerror', lambda e: errors.append(str(e))); pg.on('dialog', lambda d: d.accept())
        pg.route('**/api/**', route)
        t0 = time.time(); S = scan(pg); print(f'   first scan: {time.time() - t0:.0f}s', flush=True)
        check((S.get('scan') or {}).get('state') == 'complete', 'the scan finished')
        F = S.get('findings') or []
        for f in F:
            if re.match(r'(AI_PAGE_NOTE|TEXT_INCOMPLETE|PLACEHOLDER)', f['code']): print(f"   #{f.get('num')} {f['code']:<16} {f.get('severity'):<8} {f.get('status', '')} {f.get('path')} · {(f.get('found') or '')[:70]} {('gone:' + f['gone']['why']) if f.get('gone') else ''}", flush=True)
        live = [f for f in F if not f.get('gone')]
        # ---- What the AI was shown ----
        sysmsg = SEEN.get('system', '')
        check('audit cut' in sysmsg and 'NOT evidence that the website is unfinished' in sysmsg and '"unfinished"' in sysmsg, 'the AI is told that the audit’s cut is not unfinished copy, and has a separate "unfinished" answer')
        cut_pages = [k for k, (lab, c) in SEEN['copy'].items() if MARK in c]
        check(all(k in cut_pages for k in CASES) and len(cut_pages) >= 40, f'long pages are sent shortened, marked as cut ({len(cut_pages)} pages)')
        check(all(SEEN['copy'][k][0].startswith('Copy (FIRST PART ONLY') for k in cut_pages), '…and labelled as the first part only')
        endings = [SEEN['copy'][k][1].split(MARK)[0].rstrip() for k in cut_pages]
        check(all(re.search(r'[.!?]$', e) for e in endings), 'every shortened copy ends at the end of a sentence, never inside a word: ' + repr([e[-25:] for e in endings if not re.search(r'[.!?]$', e)][:3]))
        check(SEEN['copy'].get('/', ('', ''))[0] == 'Copy (the whole page)' and MARK not in SEEN['copy']['/'][1], 'a short page is sent whole, and says so')
        check('¶' in SEEN['copy'][DIY][1] and 'DIY detailing costs, the initial investment' in SEEN['copy'][DIY][1], 'paragraphs are marked, with link and bold words in place (no pieces cut at a link)')
        # ---- The eight reported cases, and the same mistake on every shortened page ----
        bad = [f for f in live if f['code'] in ('AI_PAGE_NOTE', 'TEXT_INCOMPLETE') and f['path'] in CASES]
        check(not bad, 'the eight reported paragraphs: no note, no unfinished item (each goes on on the page)')
        blog = [f for f in live if f['code'] in ('AI_PAGE_NOTE', 'TEXT_INCOMPLETE') and f['path'].startswith('/blog-')]
        check(not blog, f'the AI’s quote of the audit’s own cut on {len([k for k in cut_pages if k.startswith("/blog-")])} blog pages: no item ({len(blog)})')
        # ---- Real problems are still found ----
        inc = [f for f in live if f['code'] == 'TEXT_INCOMPLETE' and f['path'] == '/genuine']
        check(len(inc) == 1 and inc[0]['severity'] == 'warning' and inc[0]['selector'] not in ('(page)', '') and inc[0]['found'].endswith('wash and"'), 'a paragraph that really stops on the page is reported once, on its element: ' + (inc[0]['found'] if inc else 'none'))
        nt = [f for f in live if f['code'] == 'AI_PAGE_NOTE' and f['path'] == '/genuine']
        check(len(nt) == 1 and nt[0]['severity'] == 'critical' and nt[0]['selector'] not in ('(page)', ''), 'a real internal note is still critical, on its element')
        # ---- Earlier items ----
        old = {f['id']: f for f in F}
        d = old.get('legacy-diy') or {}
        check(d.get('gone', {}).get('why') == 'check-corrected' and d.get('status') == 'done', 'the earlier false note on a reported page is closed as the app’s mistake (checked: the paragraph goes on): ' + str((d.get('gone'), d.get('status'))))
        h = old.get('legacy-huge') or {}
        check(h and not h.get('gone') and h.get('status') in (None, '', 'open'), 'the earlier note on the page that could not be checked stays exactly as it was (not closed): ' + str((h.get('gone'), h.get('status'))))
        check(not [f for f in live if f['path'] == '/huge' and f['code'] in ('AI_PAGE_NOTE', 'TEXT_INCOMPLETE') and f['id'] != 'legacy-huge'], '…and nothing new is reported there')
        log = ' '.join((S.get('scan') or {}).get('log') or [])
        check('did not hold up against the page' in log and 'could not be checked against' in log and '/huge' in log, 'the scan notes say how many answers did not hold up, and which page could not be checked')
        fit = ((S.get('scan') or {}).get('ai') or {}).get('fit') or {}
        check(fit.get('cutOff', 0) >= 48 and fit.get('unverified') == 1, f'the scan summary counts them ({fit.get("cutOff")} not held up, {fit.get("unverified")} not checked)')
        # ---- The long evidence is shortened only on screen ----
        pg.goto(f'http://localhost:{APORT}/#/site/s1/item/1500'); pg.reload(); pg.wait_for_selector('#drawer', timeout=15000); time.sleep(0.8)
        dtext = pg.inner_text('#drawer')
        check('shortened here' in dtext and str(len(h.get('found', ''))) in dtext, 'a long quote is shortened on screen with "…", saying it was shortened')
        check(h.get('found') == '"' + LONG + '"', '…while the item keeps the whole quote')
        pg.screenshot(path=os.path.join(OUT, 'fragments-drawer.png'))
        pg.goto(f'http://localhost:{APORT}/#/site/s1'); pg.wait_for_selector('table.findings', timeout=15000); time.sleep(0.6)
        pg.screenshot(path=os.path.join(OUT, 'fragments.png'))
        # ---- A rescan asks nothing new, and gives the same answer ----
        calls = SEEN['fit']
        S2 = scan(pg, S.get('scan'))
        check(SEEN['fit'] == calls, f'a rescan asks the page read nothing new ({SEEN["fit"] - calls} new calls)')
        k = lambda X: sorted((f['code'], f['path'], f.get('found')) for f in X if not f.get('gone') and f['code'] in ('AI_PAGE_NOTE', 'TEXT_INCOMPLETE'))
        check(k(S2.get('findings') or []) == k(F), '…and the same items')
        check(not errors, 'no script errors: ' + '; '.join(errors[:3]))
        br.close()
except Exception:
    import traceback; traceback.print_exc(); ok = False
finally:
    srv.terminate()
    for pat in ['[f]ixsite.mjs', '[f]akeredis.mjs', '[d]ev-server.js']: subprocess.run(['pkill', '-f', pat])
print('ALL PASS' if ok else 'SOME FAILED')
