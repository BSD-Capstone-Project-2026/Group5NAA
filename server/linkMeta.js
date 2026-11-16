/* ==============================
   linkMeta.js — URL validation + page metadata (title, favicon)
   Server-side fetch is guarded against SSRF: only http/https, public IPs only,
   redirects re-checked, short timeout, small body cap.
   ============================== */
const dns = require('dns').promises;
const net = require('net');

const ERR_INVALID = 'That doesn’t look like a valid link. Enter a full web address such as https://example.com/page.';
const ERR_PROTOCOL = 'Only http:// and https:// links can be saved.';

/** Validate/normalise user input. Returns { url } or { error }. */
function normaliseUrl(input) {
  let raw = String(input ?? '').trim();
  if (!raw || raw.length > 2048 || /\s/.test(raw)) return { error: ERR_INVALID };
  if (!/^[a-z][a-z0-9+.-]*:/i.test(raw)) raw = 'https://' + raw;      // "example.com/x" → https://
  let u;
  try { u = new URL(raw); } catch { return { error: ERR_INVALID }; }
  if (u.protocol !== 'http:' && u.protocol !== 'https:') return { error: ERR_PROTOCOL };
  if (u.username || u.password) return { error: ERR_INVALID };
  const host = u.hostname;
  // need a real hostname (dotted domain or IP literal) — rejects "http://abc", "https://."
  if (!net.isIP(host.replace(/^\[|\]$/g, '')) && !/^[^.]+(\.[^.]+)+$/.test(host.replace(/\.$/, ''))) return { error: ERR_INVALID };
  return { url: u.toString() };
}

function isPrivateIp(ip) {
  if (net.isIPv4(ip)) {
    const [a, b] = ip.split('.').map(Number);
    return a === 0 || a === 10 || a === 127 || (a === 169 && b === 254) ||
           (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168) ||
           (a === 100 && b >= 64 && b <= 127) || a >= 224;
  }
  if (net.isIPv6(ip)) {
    const l = ip.toLowerCase();
    if (l === '::1' || l === '::') return true;
    if (l.startsWith('::ffff:')) return isPrivateIp(l.slice(7));
    return /^f[cd]/.test(l) || /^fe[89ab]/.test(l) || l.startsWith('ff');
  }
  return true;
}

async function assertPublicHost(hostname) {
  if (process.env.ALLOW_PRIVATE_URLS === 'true') return;   // local testing only
  const bare = hostname.replace(/^\[|\]$/g, '');
  const addrs = net.isIP(bare) ? [{ address: bare }] : await dns.lookup(bare, { all: true });
  if (!addrs.length || addrs.some(a => isPrivateIp(a.address))) throw new Error('private');
}

async function readCapped(res, max) {
  const reader = res.body.getReader();
  const chunks = []; let total = 0;
  while (total < max) {
    const { done, value } = await reader.read();
    if (done) break;
    chunks.push(value); total += value.length;
  }
  try { await reader.cancel(); } catch {}
  return Buffer.concat(chunks).toString('utf8');
}

const decode = (s) => s.replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>')
  .replace(/&quot;/g, '"').replace(/&#0?39;/g, "'").replace(/\s+/g, ' ').trim();

function parseHtml(html, baseUrl) {
  const t = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  const title = t ? decode(t[1]).slice(0, 200) : '';
  let favicon = '';
  for (const m of html.matchAll(/<link\b[^>]*>/gi)) {
    const tag = m[0];
    if (!/rel\s*=\s*["']?[^"'>]*\bicon\b/i.test(tag)) continue;
    const h = tag.match(/href\s*=\s*["']([^"']+)["']/i);
    if (h) { try { favicon = new URL(decode(h[1]), baseUrl).toString(); } catch {} break; }
  }
  if (!favicon) { try { favicon = new URL('/favicon.ico', baseUrl).toString(); } catch {} }
  if (!/^https?:/i.test(favicon)) favicon = '';
  return { title, favicon };
}

/** Best-effort metadata; never throws. Falls back to hostname / /favicon.ico. */
async function fetchMeta(url) {
  const fallback = () => {
    const u = new URL(url);
    return { title: u.hostname.replace(/^www\./, ''), favicon: u.origin + '/favicon.ico' };
  };
  try {
    let current = url;
    for (let hop = 0; hop < 4; hop++) {
      await assertPublicHost(new URL(current).hostname);
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 5000);
      let res;
      try {
        res = await fetch(current, { redirect: 'manual', signal: ctrl.signal,
          headers: { 'User-Agent': 'StudyFlowBot/1.0', Accept: 'text/html' } });
        if (res.status >= 300 && res.status < 400 && res.headers.get('location')) {
          current = new URL(res.headers.get('location'), current).toString();
          if (!/^https?:/i.test(current)) break;
          continue;
        }
        if (!res.ok || !/html/i.test(res.headers.get('content-type') || '')) break;
        const meta = parseHtml(await readCapped(res, 262144), current);
        const fb = fallback();
        return { title: meta.title || fb.title, favicon: meta.favicon || fb.favicon };
      } finally { clearTimeout(timer); }
    }
  } catch { /* fall through */ }
  return fallback();
}

module.exports = { normaliseUrl, fetchMeta, parseHtml, isPrivateIp };
