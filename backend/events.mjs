import { readJson } from './contact.mjs';

const names = new Set(['page_view', 'task_start', 'task_complete', 'export', 'source_open', 'correction_submit']);
const paths = new Set(['/', '/contact/', '/privacy/', '/terms/']);
const propertyValues = {
  task_type: new Set(['code_lookup', 'redemption_guide']),
  result_status: new Set(['success', 'empty']),
  action_type: new Set(['copy', 'source_link', 'correction_form']),
};
const minute = 60_000;

function reply(status, headers = {}) {
  return new Response(null, { status, headers: { 'Cache-Control': 'no-store', ...headers } });
}

export async function events(request, env) {
  if (request.method !== 'POST') return reply(405, { Allow: 'POST' });
  const url = new URL(request.url);
  const origin = request.headers.get('Origin');
  if (origin && origin !== url.origin) return reply(403);
  if (request.headers.get('Content-Type')?.split(';')[0].trim().toLowerCase() !== 'application/json') return reply(400);

  let body;
  try { body = await readJson(request); } catch { return reply(400); }
  if (!body || !names.has(body.name) || !paths.has(body.path)) return reply(400);
  if (body.props !== undefined && (!body.props || typeof body.props !== 'object' || Array.isArray(body.props))) return reply(400);
  const props = { page_path: body.path };
  for (const [key, values] of Object.entries(propertyValues)) {
    if (values.has(body.props?.[key])) props[key] = body.props[key];
  }
  if (body.name === 'page_view' && body.props?.entrance === true) props.entrance = true;

  const now = Date.now();
  const windowEnd = now - now % minute + minute;
  try {
    const source = request.headers.get('x-shipsite-qa-visit') || request.headers.get('CF-Connecting-IP') || 'shared';
    const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(`${windowEnd}:${source}`));
    const key = Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, '0')).join('');
    const slot = await env.DB.prepare(`INSERT INTO shipsite_event_rate_limits (source_key, attempts, expires_at)
      VALUES (?, 1, ?) ON CONFLICT(source_key) DO UPDATE SET attempts = attempts + 1
      WHERE attempts < 120 RETURNING attempts`).bind(key, windowEnd).first();
    if (!slot) return reply(429, { 'Retry-After': String(Math.ceil((windowEnd - now) / 1000)) });
    const id = 'evt_' + Array.from(crypto.getRandomValues(new Uint8Array(8)), byte => byte.toString(16).padStart(2, '0')).join('');
    await env.DB.prepare('INSERT INTO shipsite_events (id, name, path, props, occurred_at) VALUES (?, ?, ?, ?, ?)')
      .bind(id, body.name, body.path, JSON.stringify(props), new Date(now).toISOString()).run();
    return reply(204);
  } catch {
    return reply(503);
  }
}

export async function purgeEvents(env, scheduledTime) {
  const cutoff = new Date(scheduledTime - 90 * 24 * 60 * minute).toISOString();
  await env.DB.batch([
    env.DB.prepare('DELETE FROM shipsite_events WHERE occurred_at < ?').bind(cutoff),
    env.DB.prepare('DELETE FROM shipsite_event_rate_limits WHERE expires_at <= ?').bind(scheduledTime),
  ]);
}
