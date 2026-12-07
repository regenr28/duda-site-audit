// Notes and "unfinished" answers from the page read (op 'pagefit') checked against the page's own text.
// The eight reported cases (audits #1472–#1475, #1478, #1484, #1745, #1746) are kept here as fixtures:
// the AI was shown a shortened excerpt and called the audit's own cut a writer's note left in the text.
// The IDs and the website live only in this test, never in the app's code.
// Usage: node fragment_unit.mjs <app>
const APP = process.argv[2];
await import(APP + '/public/engine.js');
const A = globalThis.DudaAudit;
let ok = true;
const check = (c, label, extra) => { console.log((c ? 'PASS ' : 'FAIL ') + label + (c || extra === undefined ? '' : ' :: ' + JSON.stringify(extra).slice(0, 400))); ok = ok && !!c; };

// ---- The eight reported paragraphs, whole, as the page has them ----
const CASES = [
  { id: 1472, path: '/choosing-the-right-auto-detailing-service-a-comprehensive-guide',
    para: "Eco-Friendly and Biodegradable Options: Detailers who use eco-friendly and biodegradable products demonstrate a commitment to both your vehicle's well-being and the environment. These sustainable practices are safer for your car and reduce the ecological footprint of the detailing process. Ask any detailer you are considering which products they use and why.",
    quote: "Eco-Friendly and Biodegradable Options: Detailers who use eco-friendly and biodegradable products demonstrate a commitment to both your vehicle's well-being and the environment. These sustainable practices are safer for you",
    reason: 'The text ends at “safer for you” without punctuation or continuation.' },
  { id: 1473, path: '/diy-vs-professional-full-auto-detailing-which-is-better-a-comparison-of-costs-and-results',
    para: 'When it comes to DIY detailing costs, the initial investment involves purchasing equipment such as microfiber cloths, car shampoo, wax, and interior cleaners.',
    quote: 'When it comes to DIY detai', reason: 'The sentence stops mid-word.' },
  { id: 1474, path: '/full-detailing-vs-basic-wash-understanding-the-key-differences',
    para: 'Additionally, understanding the long-term effects of each service can guide owners in making their choice.',
    quote: 'Additionally, understanding the long-te', reason: 'The sentence is cut off mid-word and never finished.' },
  { id: 1475, path: '/long-lasting-ceramic-coating-essential-maintenance-tips-for-vehicle-protection',
    para: 'Plus, who doesn’t love that freshly cleaned look? A quick rinse every week keeps the coating doing its job for years.',
    quote: 'Pl', reason: 'A stray fragment "Pl" is left in the copy, likely an unfinished edit.' },
  { id: 1478, path: '/the-top-benefits-of-vehicle-window-tinting-heat-reduction-and-uv-protection',
    para: "Consider when you step into a luxury car with dark, even tint. The privacy, the cooler cabin and the clean lines all add up, creating an allure that goes beyond what's under the hood. It is the kind of first impression that lasts a long time.",
    quote: "Consider when you step into a luxury car with dark, even tint. The privacy, the cooler cabin and the clean lines all add up, creating a",
    reason: 'The text stops at “tim” and the thought is never completed.' },
  { id: 1484, path: '/window-tinting-for-vehicle-owners-why-its-essential-for-uv-protection',
    para: 'Many car owners notice that their interiors remain in better condition for longer with tinted windows.',
    quote: 'Many car owners notice that t', reason: 'The sentence breaks off after "that t".' },
  { id: 1745, path: '/how-full-detailing-services-remove-tough-stains-and-odors-from-your-car',
    para: 'Leather is a natural material, and harsh cleaners strip the oils that keep it supple, so using appropriate conditioners helps restore its natural luster while preventing further deterioration.',
    quote: 'Leather is a natural material, and harsh cleaners strip the oils that keep it supple, so using appropr',
    reason: 'Unfinished sentence ending "so using appropr".', suggestion: 'so using appropriate leather conditioners is essential.' },
  { id: 1746, path: '/the-ultimate-guide-to-ppf-how-it-guards-against-chips-scratches-and-uv-damage',
    para: 'One of the primary objectives of paint protection film is to keep chips and scratches off the paint you paid for. Just imagine having a protective shield around your car at all times, quietly taking the hits from gravel and road debris.',
    quote: 'One of the primary objectives of paint protection film is to keep chips and scratches off the paint you paid for. Just imagi',
    reason: 'The text stops at “shiel”, mid-word.' },
];
// Filler paragraphs, so the excerpt the AI reads is cut before the reported paragraph ends.
const filler = (n, tag) => Array.from({ length: n }, (_, k) => ({ sel: `#${tag}-f${k}`, text: `Paragraph ${k + 1} about ${tag}: regular care, the right products and a little time each month keep a vehicle looking its best for longer.` }));

const pageOf = (c, opts = {}) => {
  const blocks = (opts.before ? filler(opts.before, 'p' + c.id) : []).concat([{ sel: `#p${c.id}`, text: c.para }], filler(3, 'after' + c.id));
  const fs = A.fitSource({ blocks, srcCapped: !!opts.capped });
  return Object.assign({ path: c.path, title: 'T', description: 'D', h1: ['H'], heads: [] }, fs);
};
// The excerpt the old code sent: a fixed length, cut wherever it fell (inside a word).
const oldStyle = (c) => {
  const blocks = [{ sel: `#p${c.id}`, text: c.para }].concat(filler(2, 'after' + c.id));
  const at = c.para.indexOf(c.quote.replace(/^.*?(\S+)$/, '$1').slice(0, 1)) >= 0 ? c.quote.length : c.para.length;
  return { path: c.path, title: 'T', description: 'D', h1: ['H'], heads: [], excerpt: c.para.slice(0, at), src: blocks, srcCapped: false };
};

// ---- 1. The excerpt: whole paragraphs, never part of a word, and the same text as before for short pages ----
{
  const small = [{ sel: '#a', text: 'Short first paragraph.' }, { sel: '#b', text: 'Second one, also short.' }];
  const ex = A.fitExcerpt(small);
  check(ex.excerpt === small.map((x) => x.text).join(' \n ') && ex.cut === '', 'a page that fits is sent exactly as before (same text, so remembered answers stay valid)');
  const long = filler(30, 'long');
  const lx = A.fitExcerpt(long);
  check(lx.excerpt.length <= 2400 && lx.cut === 'page' && long.some((b) => lx.excerpt.endsWith(b.text)), 'a long page is cut after a whole paragraph and says so', { len: lx.excerpt.length, cut: lx.cut, end: lx.excerpt.slice(-40) });
  const one = [{ sel: '#x', text: 'This opening sentence sets the scene for the reader. '.repeat(60).trim() }];
  const ox = A.fitExcerpt(one);
  check(ox.cut === 'para' && /[.!?]$/.test(ox.excerpt) && ox.excerpt.length <= 2400 && ox.segs[0].cut, 'one very long paragraph is cut at the end of a sentence, marked as cut inside the paragraph', { cut: ox.cut, end: ox.excerpt.slice(-30) });
  const words = [{ sel: '#y', text: 'word '.repeat(700).trim() }];
  const wx = A.fitExcerpt(words);
  check(/(^| )word$/.test(wx.excerpt) && wx.cut === 'para', 'with no sentence end in reach it is cut between words, never inside one', wx.excerpt.slice(-12));
  const mapOk = lx.segs.every((s) => lx.excerpt.slice(s.start, s.end) === long[s.b].text.slice(s.from, s.to));
  check(mapOk, 'every part of the excerpt maps back to its paragraph (source identifier, boundaries, full length)');
}

// ---- 2. The eight reported cases: no website item, whether the AI saw a new or an old-style excerpt ----
for (const c of CASES) {
  for (const [label, pg] of [['new excerpt', pageOf(c, { before: 14 })], ['old excerpt cut mid-word', oldStyle(c)], ['excerpt starts at the paragraph', pageOf(c)]]) {
    const rep = {};
    const v = { i: 0, type: 'editor_note', part: 'body', quote: c.quote, confidence: 0.9, reason: c.reason, suggestion: c.suggestion || '' };
    const out = A.applyPageFit([], [pg], [v], {}, null, rep);
    check(!out.length && rep.rejected === 1 && !rep.unverified.length, `#${c.id} (${label}): the paragraph goes on on the page → no item`, { out: out.map((f) => [f.code, f.found]), rep });
  }
}
// The same answers typed "unfinished" (the new answer type) are rejected the same way.
{
  const fit = CASES.map((c) => pageOf(c, { before: 5 }));
  const rep = {};
  const out = A.applyPageFit([], fit, CASES.map((c, i) => ({ i, type: 'unfinished', part: 'body', quote: c.quote, confidence: 0.95, reason: c.reason })), {}, null, rep);
  check(!out.length && rep.rejected === CASES.length, 'all eight as "unfinished" answers: none becomes an item', out.map((f) => f.found));
}

// ---- 3. #1478 and #1746: the explanation's stopping point is checked too ----
{
  const c = CASES[4];
  const chk = A.cutoffInSource(pageOf(c), c.quote);
  check(chk.state === 'continues' && chk.midWord, '#1478: the quote ends inside "an" (its last word is the start of a longer one)', chk);
  check(A.claimedCutoff(c.reason) === 'tim' && A.claimedCutoff(CASES[7].reason) === 'shiel', 'the stopping point an explanation names is read ("tim", "shiel")');
}

// ---- 4. Short quotes are settled by the page, not by a blanket rule ----
{
  const c = CASES[3];
  const chk = A.cutoffInSource(pageOf(c), 'Pl');
  check(chk.state === 'continues' && chk.midWord && chk.sel === '#p1475', '"Pl" is the start of "Plus," in that paragraph', chk);
  const tbd = { path: '/pricing', title: 'Pricing', description: '', h1: ['Pricing'], heads: [], ...A.fitSource({ blocks: [{ sel: '#price', text: 'Full detail packages: TBD' }, { sel: '#more', text: 'Call us for a quote today.' }] }) };
  const out = A.applyPageFit([], [tbd], [{ i: 0, type: 'editor_note', part: 'body', quote: 'TBD', confidence: 0.9, reason: 'A placeholder price was left in', suggestion: '' }], {});
  check(out.length === 1 && out[0].code === 'AI_PAGE_NOTE' && out[0].severity === 'critical' && out[0].selector === '#price', 'a real three-letter placeholder ("TBD") is still a critical note, on its paragraph', out.map((f) => [f.code, f.severity, f.selector]));
}

// ---- 5. Real problems are still reported ----
{
  const blocks = [
    { sel: '#intro', text: 'Welcome to our shop. We detail cars, trucks and boats.' },
    { sel: '#pkg', text: 'Our ceramic coating packages start at $499 and include a full decontamination wash and' },
    { sel: '#mix', text: 'We offer full detailing for every vehicle that comes through our doors. Our ceramic coating lasts for' },
    { sel: '#note', text: 'Window tint shades from 5% to 70%. Waiting on photos from the shop for this section.' },
    { sel: '#end', text: 'Book online or call us today.' },
  ];
  const pg = { path: '/ceramic-coating', title: 'Ceramic Coating', description: 'x', h1: ['Ceramic Coating'], heads: [], ...A.fitSource({ blocks }) };
  const rep = {};
  const out = A.applyPageFit([], [pg], [
    { i: 0, type: 'unfinished', part: 'body', quote: 'include a full decontamination wash and', confidence: 0.9, reason: 'The sentence stops after "and".', suggestion: 'and a clay bar treatment.' },
    { i: 0, type: 'editor_note', part: 'body', quote: 'Waiting on photos from the shop for this section.', confidence: 0.9, reason: 'An internal note to the team', suggestion: '' },
  ], {}, null, rep);
  const inc = out.find((f) => f.code === 'TEXT_INCOMPLETE');
  check(inc && inc.selector === '#pkg' && inc.severity === 'warning' && /decontamination wash and"$/.test(inc.found) && /clay bar/.test(inc.expected) && inc.ai.checked === 'source', 'a sentence that really stops on the page is reported (unfinished, on its paragraph, in the page’s words)', inc);
  const note = out.find((f) => f.code === 'AI_PAGE_NOTE');
  check(note && note.severity === 'critical' && note.selector === '#note', 'a real internal note is still a critical "note left in the text", on its paragraph', note && [note.severity, note.selector]);
  // A long quote: its first sentence is finished, the sentence after it is not. Only the end counts.
  const long = A.applyPageFit([], [pg], [{ i: 0, type: 'editor_note', part: 'body', quote: 'We offer full detailing for every vehicle that comes through our doors. Our ceramic coating lasts for', confidence: 0.9, reason: 'The text is unfinished', suggestion: '' }], {});
  check(long.some((f) => f.code === 'TEXT_INCOMPLETE' && f.selector === '#mix'), 'a complete opening sentence does not hide the unfinished one after it (the quote is checked at its end, not its first 80 characters)', long.map((f) => [f.code, f.selector]));
  // The AI points at the paragraph's start; the paragraph itself, shown whole, stops mid-sentence.
  const start = A.applyPageFit([], [pg], [{ i: 0, type: 'unfinished', part: 'body', quote: 'We offer full detailing for every vehicle', confidence: 0.9, reason: 'This paragraph is unfinished', suggestion: 'something' }], {});
  const st = start.find((f) => f.code === 'TEXT_INCOMPLETE');
  check(st && st.selector === '#mix' && /lasts for"$/.test(st.found) && !/something/.test(st.expected), '…also when the quote points at the paragraph’s start: the item names the words where it really stops, without the AI’s guess', st && [st.found, st.expected]);
  // Inline formatting and curly quotes in the page do not make the words "missing".
  const fm = { path: '/f', title: 'F', description: '', h1: ['F'], heads: [], ...A.fitSource({ blocks: [{ sel: '#lnk', text: 'Ask about our ceramic coating — it doesn’t just shine, it protects and' }] }) };
  const fo = A.applyPageFit([], [fm], [{ i: 0, type: 'unfinished', part: 'body', quote: "ceramic coating - it doesn't just shine, it protects and", confidence: 0.9, reason: 'stops after and', suggestion: '' }], {});
  check(fo.some((f) => f.code === 'TEXT_INCOMPLETE' && f.selector === '#lnk'), 'punctuation, dashes and curly apostrophes do not stop the words being found', fo.map((f) => f.code));
}

// ---- 5b. A note stays a note whatever the explanation says; plain copy at the audit's cut is the cut ----
{
  const pg = { path: '/n', title: 'N', description: '', h1: ['N'], heads: [], ...A.fitSource({ blocks: [{ sel: '#n1', text: 'Ceramic coating from $899. [Dana: confirm the price before this goes live] Call for details.' }] }) };
  const out = A.applyPageFit([], [pg], [{ i: 0, type: 'editor_note', part: 'body', quote: '[Dana: confirm the price before this goes live]', confidence: 0.9, reason: 'An editor’s note that stops the sentence mid-thought', suggestion: '' }], {});
  check(out.some((f) => f.code === 'AI_PAGE_NOTE' && f.severity === 'critical' && f.selector === '#n1'), 'a real note is still a critical note when the explanation says it "stops" the sentence', out.map((f) => f.code));
  const long = { path: '/l', title: 'L', description: '', h1: ['L'], heads: [], ...A.fitSource({ blocks: filler(30, 'cutpage') }) };
  const lastWords = long.excerpt.split(' ').slice(-6).join(' ').replace(/[.]$/, '');
  const rep = {};
  const o2 = A.applyPageFit([], [long], [{ i: 0, type: 'editor_note', part: 'body', quote: lastWords, confidence: 0.9, reason: 'Leftover text from the template', suggestion: '' }], {}, null, rep);
  check(long.cut === 'page' && !o2.length && rep.rejected === 1, 'ordinary copy quoted right up to where the audit shortened the page is the audit’s cut, not a note', { cut: long.cut, out: o2.map((f) => f.found), rep });
}

// ---- 6. Links and bold words inside a paragraph never make a fragment ----
{
  // The paragraph as the page has it (link and bold words in place) vs the pieces the old fallback had.
  const para = 'This includes hydrophobic paint enhancements with our ceramic coating packages, so water beads off.';
  const pg = { path: '/p', title: 'P', description: '', h1: ['P'], heads: [], ...A.fitSource({ blocks: [{ sel: '#para', text: para }] }) };
  const out = A.applyPageFit([], [pg], [{ i: 0, type: 'editor_note', part: 'body', quote: 'This includes hydrophobic paint enhancements with our', confidence: 0.9, reason: 'The sentence ends abruptly with "with our"', suggestion: '' }], {});
  check(!out.length, 'words that run on into a link in the same paragraph are not unfinished', out.map((f) => f.found));
}

// ---- 7. The whole quote is used: a display limit never changes the evidence ----
{
  const para = 'Window film is graded by how much visible light it lets through, and the law in most states sets a different limit for the front side windows than for the rear ones, which is why we always check the rules before we cut any film for your car, truck or SUV, and why we keep a chart of every state at the front desk for customers who travel and';
  const pg = { path: '/law', title: 'Law', description: '', h1: ['Law'], heads: [], ...A.fitSource({ blocks: [{ sel: '#law', text: para }, { sel: '#next', text: 'Call us with any question.' }] }) };
  const quote = para; // 330+ characters: past where the old answer was cut (240)
  const out = A.applyPageFit([], [pg], [{ i: 0, type: 'unfinished', part: 'body', quote, confidence: 0.9, reason: 'Ends with "travel and"', suggestion: '' }], {});
  const f = out.find((x) => x.code === 'TEXT_INCOMPLETE');
  check(quote.length > 240 && f && f.ai.quote === quote, 'a long quote is kept whole on the item and checked at its real end (past 240 characters)', f && f.ai.quote.length);
  // The same paragraph, finished: a quote shortened at 240 characters would have looked unfinished.
  const done = para.replace(/ and$/, ' across state lines.');
  const pg2 = { path: '/law2', title: 'Law', description: '', h1: ['Law'], heads: [], ...A.fitSource({ blocks: [{ sel: '#law2', text: done }] }) };
  const out2 = A.applyPageFit([], [pg2], [{ i: 0, type: 'unfinished', part: 'body', quote: done.slice(0, 240), confidence: 0.9, reason: 'stops mid-sentence', suggestion: '' }], {});
  check(!out2.length, 'a quote that was shortened before it reached us is checked against the page, which goes on (no item)');
}

// ---- 8. No page text to check: an internal "not checked", never a website item ----
{
  const c = CASES[1];
  const bare = { path: c.path, title: 'T', description: '', h1: ['H'], heads: [], excerpt: c.para.slice(0, 26) };
  const rep = {};
  const out = A.applyPageFit([], [bare], [{ i: 0, type: 'editor_note', part: 'body', quote: c.quote, confidence: 0.9, reason: c.reason, suggestion: '' }], {}, null, rep);
  check(!out.length && rep.unverified.length === 1 && rep.unverified[0].path === c.path, 'no source for the page: nothing reported, the page is recorded as not checked', rep);
  const capped = Object.assign(pageOf(CASES[0]), { srcCapped: true });
  const rep2 = {};
  const out2 = A.applyPageFit([], [capped], [{ i: 0, type: 'unfinished', part: 'body', quote: 'Words that the page as read does not contain and', confidence: 0.9, reason: 'stops', suggestion: '' }], {}, null, rep2);
  check(!out2.length && rep2.unverified.length === 1, 'words not found on a page whose text was not read in full: not checked (not a confirmed error, not a dismissal)', rep2);
  const rep3 = {};
  const out3 = A.applyPageFit([], [pageOf(CASES[0])], [{ i: 0, type: 'editor_note', part: 'body', quote: '[Dana: swap this photo]', confidence: 0.9, reason: 'note', suggestion: '' }], {}, null, rep3);
  check(!out3.length && rep3.rejected === 1, 'a "note" the page (read in full) does not contain is not reported', rep3);
  // The website-wide list as a fallback (a caller without the page's own text): the same check.
  const res = { prose: [{ text: c.para, selector: '#diy', location: 'Body', pages: [c.path] }] };
  const locate = (path, quote, mode) => (mode === 'cutoff' ? A.cutoffInSource({ src: res.prose.filter((b) => b.pages.includes(path)).map((b) => ({ sel: b.selector, text: b.text })), srcCapped: true }, quote) : null);
  const out4 = A.applyPageFit([], [bare], [{ i: 0, type: 'editor_note', part: 'body', quote: c.quote, confidence: 0.9, reason: c.reason, suggestion: '' }], {}, locate);
  check(!out4.length, 'with only the website-wide list to go on, the paragraph is still found and goes on (no item)');
}

// ---- 9. Other checks are untouched ----
{
  const pg = { path: '/locations/belton-tx/window-tint', title: 'Window Tint in Belton, TX', description: '', h1: ['Window Tint in Belton'], heads: [], ...A.fitSource({ blocks: [{ sel: '#c', text: 'Our team will keep your paint glossy for years in Belton.' }] }), urlServices: ['window_tint'], urlPlace: 'belton' };
  const keep = { code: 'PLACEHOLDER', severity: 'critical', category: 'Content', selector: '#x', path: '/x', pages: ['/x'], found: 'Lorem ipsum', id: 'keep1' };
  const out = A.applyPageFit([keep], [pg], [{ i: 0, type: 'wrong_service', part: 'body', quote: 'keep your paint glossy for years', confidence: 0.9, reason: 'The copy describes ceramic coating, not window tint', suggestion: '' }], {});
  check(out.some((f) => f.id === 'keep1') && out.some((f) => f.code === 'AI_PAGE_TOPIC' && f.severity === 'warning'), 'a wrong-service answer and existing items are handled exactly as before', out.map((f) => f.code));
  const rel = A.CHECK_RELEASES.find((r) => r.v === 65);
  check(rel && rel.v <= A.CHECKS_VERSION && rel.fixes.includes('AI_PAGE_NOTE') && rel.scope.ai && !rel.scope.adds, 'a check release closes old false notes as the app’s mistake on the next scan, and adds no new check');
  check(A.fixedSince(rel.v - 1).has('AI_PAGE_NOTE') && !A.fixedSince(rel.v - 1).has('TEXT_INCOMPLETE'), '…only notes; proofreading’s unfinished-text items are not part of it');
}
console.log(ok ? 'ALL PASS' : 'SOME FAILED'); process.exit(ok ? 0 : 1);
