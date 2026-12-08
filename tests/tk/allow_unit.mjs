// "Correct for this website" approvals (update 245): an approved name covers the AI's items that quote it,
// and is one of the business's names for the scan and the AI.
// Usage: node allow_unit.mjs <app>
const APP = process.argv[2];
await import(APP + '/public/engine.js');
const A = globalThis.DudaAudit;
let ok = true;
const check = (c, label) => { console.log((c ? 'PASS ' : 'FAIL ') + label); ok = ok && !!c; };
const hqd = { key: A.allowKey('name', 'HQD'), type: 'name', value: 'HQD', mode: 'allow' };
const ai = (code, quote, extra) => Object.assign({ code, severity: 'critical', category: 'Business name', found: `"${quote}"`, ai: { verdict: 'other_business', quote }, id: code + quote }, extra || {});
const f1 = ai('AI_TEXT_OTHER_BUSINESS', 'At HQD, we go beyond basic services to offer');   // the reported item (#15)
const f2 = ai('AI_TEXT_NAME_VARIANT', 'Call HQD today');
const f3 = ai('AI_ALT_OTHER_BUSINESS', "HQD's ceramic coating bay");
const f4 = ai('AI_TEXT_OTHER_BUSINESS', 'At Joe’s Detailing, we go beyond');                // another business: kept
const f5 = ai('AI_TEXT_OTHER_BUSINESS', 'Ask HQDetail Pros for a quote');                          // HQD is not a word of its own here
const f6 = Object.assign(ai('AI_TEXT_LOCATION', 'HQD in Phoenix'), { category: 'Location' });     // not a name item
const f7 = { code: 'TEXT_OTHER_BUSINESS', severity: 'critical', category: 'Business name', found: 'HQD', foreignName: 'HQD', id: 'r1' };
check(A.allowCovers(f1, hqd), 'approving "HQD" covers "At HQD, we go beyond basic services to offer" (AI: text names a different business)');
check(A.allowCovers(f2, hqd) && A.allowCovers(f3, hqd), '…and the AI’s name-variant and alt-text items that quote it');
check(A.allowCovers(f7, hqd), '…and the rule item about the same name, as before');
check(!A.allowCovers(f4, hqd), 'an item naming another business is not covered');
check(!A.allowCovers(f5, hqd), 'a longer word that only starts with HQD is not covered');
check(!A.allowCovers(f6, hqd), 'a location item that happens to quote the name is not covered');
check(!A.allowCovers(f1, Object.assign({}, hqd, { mode: 'deny' })), 'an exception ("NOT correct for this website") covers nothing');
const kept = A.filterAllowed([f1, f2, f4, f5, f6], [hqd]);
check(kept.length === 3 && kept.includes(f4) && kept.includes(f5) && kept.includes(f6), 'a scan drops the covered items and keeps the rest');
const email = { key: A.allowKey('email', 'a@b.com'), type: 'email', value: 'a@b.com', mode: 'allow' };
check(A.filterAllowed([{ code: 'EMAIL_MISMATCH', found: 'a@b.com', id: 'e' }], [email]).length === 0, 'an approved email still closes its item');
const truth = { businessName: 'Hyer Quality Detail', names: ['Hyer Quality Detail'], emails: [], phones: [], socials: {}, socialLinks: {} };
const t1 = A.truthWithout(truth, [hqd]);
check(t1.names.includes('HQD') && t1.names[0] === 'Hyer Quality Detail' && t1.businessName === 'Hyer Quality Detail', 'an approved name is one of the business’s names for the scan (and the AI), after the official one');
check(!truth.names.includes('HQD'), '…without changing Duda’s copy');
check(A.matchesBusiness('At HQD, we go beyond', t1), 'so a sentence using it is the business’s own');
const t2 = A.truthWithout(truth, [hqd, { key: A.allowKey('email', 'x@agency.com'), type: 'email', value: 'x@agency.com', mode: 'deny' }]);
check(t2.names.includes('HQD'), '…also when the website has exceptions');
check(A.truthWithout(truth, []) === truth, 'no approvals: the reference is used as it is');
console.log(ok ? 'ALL PASS' : 'SOME FAILED'); process.exit(ok ? 0 : 1);
