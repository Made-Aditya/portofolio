import type { Env } from '../_shared/security';

export const onRequestGet: PagesFunction<Env> = async (context) => {
  const rawKey = context.params.key;
  const key = Array.isArray(rawKey) ? rawKey.join('/') : rawKey;
  if (!key || !/^[a-zA-Z0-9._-]+$/.test(key)) {
    return new Response('Not found', { status: 404 });
  }

  if (context.env.PORTFOLIO_MEDIA) {
    const obj = await context.env.PORTFOLIO_MEDIA.get(key);
    if (obj) {
      const headers = new Headers();
      obj.writeHttpMetadata(headers);
      headers.set('Cache-Control', 'public, max-age=31536000, immutable');
      headers.set('X-Content-Type-Options', 'nosniff');
      return new Response(obj.body, { status: 200, headers });
    }
  }

  if (context.env.PORTFOLIO_KV) {
    const { value, metadata } = await context.env.PORTFOLIO_KV.getWithMetadata<{
      contentType?: string;
    }>(`media:${key}`, 'stream');
    if (value) {
      return new Response(value, {
        status: 200,
        headers: {
          'Content-Type': metadata?.contentType ?? 'image/webp',
          'Cache-Control': 'public, max-age=31536000, immutable',
          'X-Content-Type-Options': 'nosniff',
        },
      });
    }
  }

  return new Response('Not found', { status: 404 });
};
