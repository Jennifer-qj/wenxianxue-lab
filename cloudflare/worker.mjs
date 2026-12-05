const MAX_BODY = 750000;
const TOKEN = /^wxa_[A-Za-z0-9_-]{43}$/;
const encoder = new TextEncoder();

export async function archiveId(token) {
  const digest = await crypto.subtle.digest('SHA-256', encoder.encode(token));
  return [...new Uint8Array(digest)].map(value => value.toString(16).padStart(2, '0')).join('');
}

function reply(status, body, origin) {
  return new Response(JSON.stringify(body), {status, headers: {
    'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff', 'Vary': 'Origin',
    ...(origin ? {'Access-Control-Allow-Origin': origin} : {}),
  }});
}

export default {
  async fetch(request, env) {
    const origin = request.headers.get('Origin');
    const allowed = (env.ALLOWED_ORIGINS || '').split(',').includes(origin);
    if (origin && !allowed) return reply(403, {error: 'origin_not_allowed'}, null);
    const cors = allowed ? origin : null;
    if (request.method === 'OPTIONS') return new Response(null, {status: 204, headers: {
      ...(cors ? {'Access-Control-Allow-Origin': cors} : {}), 'Vary': 'Origin',
      'Access-Control-Allow-Methods': 'GET, PUT, DELETE, POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Authorization, Content-Type, If-Match',
      'Access-Control-Max-Age': '600',
    }});
    const path = new URL(request.url).pathname;
    if (path === '/health') return reply(200, {ok: true, service: 'wenxianxue-records', version: 1, configured: !!env.DB}, cors);
    if (!env.DB) return reply(503, {error: 'database_not_configured'}, cors);
    try {
      if (path === '/v1/stats' && request.method === 'GET') {
        const archives = await env.DB.prepare('SELECT count(*) AS count FROM learning_archives').first();
        const visits = await env.DB.prepare('SELECT coalesce(sum(views),0) AS count FROM public_visits').first();
        return reply(200, {archives: archives.count, views: visits.count, since: env.STATS_STARTED, scope: 'opt_in_page_views'}, cors);
      }
      if (path === '/v1/visit' && request.method === 'POST') {
        if (!allowed) return reply(403, {error: 'origin_required'}, cors);
        const day = new Date().toISOString().slice(0,10);
        await env.DB.prepare('INSERT INTO public_visits(day,views) VALUES(?1,1) ON CONFLICT(day) DO UPDATE SET views=min(views+1,100000)').bind(day).run();
        return reply(200, {ok:true}, cors);
      }
      if (path !== '/v1/archive') return reply(404, {error:'not_found'}, cors);
      const token = request.headers.get('Authorization')?.replace(/^Bearer /, '') || '';
      if (!TOKEN.test(token)) return reply(401, {error:'invalid_credential'}, cors);
      const id = await archiveId(token);
      if (env.ARCHIVE_LIMIT && !(await env.ARCHIVE_LIMIT.limit({key:id})).success) return reply(429,{error:'please_wait_before_retry'},cors);
      if (request.method === 'GET') {
        const row = await env.DB.prepare('SELECT ciphertext,revision,updated_at FROM learning_archives WHERE id=?1').bind(id).first();
        return row ? reply(200, row, cors) : reply(404, {error:'archive_not_found'}, cors);
      }
      const expectedRaw = request.headers.get('If-Match');
      if (!expectedRaw || !/^\d{1,10}$/.test(expectedRaw)) return reply(428, {error:'revision_required'}, cors);
      const expected = Number(expectedRaw);
      if (expected === 0 && request.method === 'PUT' && env.CREATE_LIMIT && !(await env.CREATE_LIMIT.limit({key:'new-learning-archives'})).success) return reply(429,{error:'please_wait_before_creating_archive'},cors);
      if (request.method === 'DELETE') {
        const result = await env.DB.prepare('DELETE FROM learning_archives WHERE id=?1 AND revision=?2').bind(id, expected).run();
        return result.meta.changes === 1 ? reply(200, {ok:true}, cors) : reply(409, {error:'revision_conflict'}, cors);
      }
      if (request.method !== 'PUT') return reply(405, {error:'method_not_allowed'}, cors);
      if (!request.headers.get('Content-Type')?.startsWith('application/json')) return reply(415, {error:'json_required'}, cors);
      if (Number(request.headers.get('Content-Length')) > MAX_BODY) return reply(413, {error:'archive_too_large'}, cors);
      const reader = request.body?.getReader();
      if (!reader) return reply(400, {error:'empty_body'}, cors);
      const chunks = []; let size = 0;
      while (true) {
        const {done,value} = await reader.read(); if (done) break;
        size += value.byteLength;
        if (size > MAX_BODY) {await reader.cancel(); return reply(413, {error:'archive_too_large'}, cors);}
        chunks.push(value);
      }
      const bytes = new Uint8Array(size); let offset = 0;
      for (const chunk of chunks) {bytes.set(chunk, offset); offset += chunk.byteLength;}
      let body;
      try {body = JSON.parse(new TextDecoder().decode(bytes));} catch {return reply(400, {error:'invalid_json'}, cors);}
      if (typeof body.ciphertext !== 'string' || !/^v1\.[A-Za-z0-9_-]{16}\.[A-Za-z0-9_-]{22,}$/.test(body.ciphertext)) return reply(400, {error:'encrypted_payload_required'}, cors);
      const now = new Date().toISOString();
      let result;
      if (expected === 0) {
        result = await env.DB.prepare('INSERT OR IGNORE INTO learning_archives(id,ciphertext,revision,updated_at) SELECT ?1,?2,1,?3 WHERE (SELECT count(*) FROM learning_archives)<2000').bind(id, body.ciphertext, now).run();
      } else {
        result = await env.DB.prepare('UPDATE learning_archives SET ciphertext=?1, revision=revision+1, updated_at=?2 WHERE id=?3 AND revision=?4').bind(body.ciphertext, now, id, expected).run();
      }
      if (result.meta.changes !== 1) return reply(409, {error:'revision_conflict_or_capacity'}, cors);
      return reply(200, {revision: expected+1, updated_at:now}, cors);
    } catch {
      // Never log request headers, bearer credentials or personal content.
      return reply(503, {error:'service_temporarily_unavailable'}, cors);
    }
  },
};
