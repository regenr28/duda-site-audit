// Fake Duda API + fake live websites for the opt-in form check.  node fakeoptin.mjs <port>
// localhost:<port> is "Tint Factory" (forms like the 586 Tint Factory case), 127.0.0.1:<port> has no Business Info.
import http from 'node:http';
const port = Number(process.argv[2] || 8099);
const b64 = (o) => Buffer.from(JSON.stringify(o)).toString('base64');
const PF = `<div data-widget-config="${b64({ trackforms: [{ formclass: 'quoteform ', track_utm_source: true, track_utm_campaign: true }, { formclass: 'footerform', track_utm_source: true }] })}"></div>`;
const form = ({ id, cls, title, trapped, submit = true, required = true }) => `<div class="dmform ${cls}" id="${id}"><h3 class="dmform-title">${title}</h3><form>
  <div class="dmforminput required"><input name="name"></div>
  <div class="dmforminput${required ? ' required' : ''}"><div class="optinwrapper"><input type="checkbox"> I agree to texts${trapped && submit ? '<div class="dmformsubmit"><input type="submit"></div>' : ''}</div></div>
  ${!trapped && submit ? '<div class="dmformsubmit"><input type="submit"></div>' : ''}</form></div>`;
const quote = form({ id: 'quote-1', cls: 'quoteform', title: 'Get a Free Quote', trapped: true });
const footer = form({ id: 'footer-9', cls: 'footerform', title: 'Join our list', trapped: true, required: false });
const html = (body, extra = '') => `<!doctype html><html><head><title>Tint Factory</title></head><body>${body}${PF}${extra}</body></html>`;
const TINT = {
  '/': '<h1>Tint Factory</h1>' + footer,
  '/residential-window-tinting': '<h1>Residential</h1>' + quote + footer,
  '/commercial-window-tinting': '<h1>Commercial</h1>' + quote + footer,
  '/commercial-vinyl-wrap': '<h1>Vinyl wrap</h1>' + form({ id: 'quote-2', cls: 'quoteform', title: 'Wrap Quote', trapped: true }),
  '/dealership': '<h1>Dealership</h1>' + form({ id: 'deal-3', cls: 'dealform', title: 'Dealer Program', trapped: true }),
  '/contact-us': '<h1>Contact</h1>' + form({ id: 'contact-4', cls: 'quoteform', title: 'Contact Us', trapped: false }),
  '/no-button': '<h1>Broken</h1>' + form({ id: 'nobtn-5', cls: 'otherform', title: 'Callback', trapped: false, submit: false }),
  '/blog/tint-tips': '<h1>Tips</h1>' + form({ id: 'blog-6', cls: 'quoteform', title: 'Blog form', trapped: true }),
};
const SITES = { tint1: { name: 'Tint Factory', phone: '586-555-0100', email: 'hi@tintfactory.com' }, nobi1: null };
http.createServer((req, res) => {
  const u = new URL(req.url, 'http://x'); const host = String(req.headers.host || '');
  const m = u.pathname.match(/^\/api\/sites\/multiscreen\/([^/]+)(\/content)?$/);
  if (m) {
    res.setHeader('Content-Type', 'application/json');
    if (!(m[1] in SITES)) { res.statusCode = 404; return res.end('{}'); }
    const s = SITES[m[1]];
    if (!s) return res.end(JSON.stringify(m[2] ? { business_data: {}, location_data: {} } : { site_name: m[1], site_business_info: {} }));
    return res.end(JSON.stringify(m[2] ? { business_data: { name: s.name }, location_data: { phones: [{ phoneNumber: s.phone }], emails: [{ emailAddress: s.email }] } } : { site_name: m[1], site_business_info: { business_name: s.name } }));
  }
  const tint = host.startsWith('localhost');
  if (u.pathname === '/sitemap.xml') {
    res.setHeader('Content-Type', 'application/xml');
    const paths = tint ? Object.keys(TINT).concat(['/server-error']) : ['/', '/about'];
    return res.end(`<urlset>${paths.map((p) => `<url><loc>http://${host}${p}</loc></url>`).join('')}</urlset>`);
  }
  if (u.pathname === '/server-error') { res.statusCode = 500; return res.end('oops'); }
  res.setHeader('Content-Type', 'text/html');
  if (tint) { const b = TINT[u.pathname]; if (!b) { res.statusCode = 404; return res.end('nope'); } return res.end(html(b, u.pathname === '/blog/tint-tips' ? '' : '')); }
  if (u.pathname === '/' || u.pathname === '/about') return res.end(html('<h1>No info</h1>' + form({ id: 'nb-1', cls: 'quoteform', title: 'Quote', trapped: true })));
  res.statusCode = 404; res.end('nope');
}).listen(port, () => console.log('READY'));
