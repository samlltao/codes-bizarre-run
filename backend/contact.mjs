const limit = 32768;
const windowSeconds = 600;
const reply = (status, data, headers = {}) => Response.json(data, {
  status, headers: { 'Cache-Control': 'no-store', ...headers },
});
const invalid = () => reply(400, { error: 'invalid_request' });

export async function readJson(request) {
  if (!request.body || Number(request.headers.get('Content-Length')) > limit) throw new Error('size');
  const reader = request.body.getReader();
  const bytes = new Uint8Array(limit);
  let length = 0;
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      if (length + value.byteLength > limit) {
        await reader.cancel();
        throw new Error('size');
      }
      bytes.set(value, length);
      length += value.byteLength;
    }
  } finally {
    reader.releaseLock();
  }
  return JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(bytes.subarray(0, length)));
}

export async function contact(request, env) {
  if (request.method !== 'POST') return reply(405, { error: 'invalid_request' }, { Allow: 'POST' });
  const url = new URL(request.url);
  const origin = request.headers.get('Origin');
  if (origin !== null && origin !== url.origin) return reply(403, { error: 'forbidden_origin' });
  const now = Math.floor(Date.now() / 1000);
  const start = now - now % windowSeconds;
  const expires = start + windowSeconds;
  try {
    const visit = env.SHIPSITE_ENVIRONMENT === 'preview' && request.headers.get('x-shipsite-qa-visit');
    const source = visit ? `qa:${visit}` : request.headers.get('CF-Connecting-IP') || 'shared';
    const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(`${start}:${source}`));
    const key = Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, '0')).join('');
    const slot = await env.DB.prepare(`INSERT INTO shipsite_contact_rate_limits (source_key, attempts, expires_at)
      VALUES (?, 1, ?) ON CONFLICT(source_key) DO UPDATE SET attempts = attempts + 1
      WHERE attempts < 5 RETURNING attempts`).bind(key, expires).first();
    if (!slot) return reply(429, { error: 'rate_limited' }, { 'Retry-After': String(Math.max(1, expires - Math.floor(Date.now() / 1000))) });
    if (url.search || request.headers.get('Content-Type')?.split(';')[0].trim().toLowerCase() !== 'application/json') return invalid();
    let body;
    try { body = await readJson(request); } catch { return invalid(); }
    if (!body || typeof body !== 'object' || Array.isArray(body) || Object.keys(body).some(k => k !== 'message' && k !== 'email')) return invalid();
    if (typeof body.message !== 'string' || (Object.hasOwn(body, 'email') && typeof body.email !== 'string')) return invalid();
    const message = body.message.trim();
    const email = body.email?.trim() || null;
    if (!message || [...message].length > 4000 || (email && (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)))) return invalid();
    const id = `msg_${crypto.randomUUID().replaceAll('-', '').slice(-16)}`;
    const payload = JSON.stringify({ name: null, email, message });
    const confirmation = await env.DB.prepare('INSERT INTO shipsite_contact_messages (id, path, payload, created_at, message, email) VALUES (?, ?, ?, ?, ?, ?)')
      .bind(id, '/contact/', payload, new Date(now * 1000).toISOString(), message, email).run();
    if (!confirmation.success || confirmation.meta.changes !== 1) throw new Error('storage');
    return reply(201, { ok: true });
  } catch {
    return reply(503, { error: 'storage_unavailable' });
  }
}

export async function purgeContact(env, scheduledTime) {
  const now = Math.floor(scheduledTime / 1000);
  await env.DB.batch([
    env.DB.prepare('DELETE FROM shipsite_contact_messages WHERE created_at <= ?').bind(new Date((now - 2592000) * 1000).toISOString()),
    env.DB.prepare('DELETE FROM shipsite_contact_rate_limits WHERE expires_at <= ?').bind(now),
  ]);
}
