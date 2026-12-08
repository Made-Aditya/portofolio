import {
  type Env,
  jsonNoStore,
  verifyAdminSession,
} from './_shared/security';

const ALLOWED_TYPES = new Set(['image/webp', 'image/png', 'image/jpeg', 'image/svg+xml']);
const MAX_UPLOAD_BYTES = 2 * 1024 * 1024; // 2 MB

export const onRequestPost: PagesFunction<Env> = async (context) => {
  try {
    const { request, env } = context;
    const isAuthed = await verifyAdminSession(request, env);
    if (!isAuthed) {
      return jsonNoStore({ error: 'Unauthorized' }, 401);
    }

    const contentType = (request.headers.get('Content-Type') ?? '').split(';')[0].trim();
    if (!ALLOWED_TYPES.has(contentType)) {
      return jsonNoStore({ error: 'Unsupported image format. Use WebP, PNG, or JPEG.' }, 415);
    }

    const contentLength = Number(request.headers.get('Content-Length') ?? '0');
    if (contentLength > MAX_UPLOAD_BYTES) {
      return jsonNoStore({ error: 'Image must be 2 MB or smaller.' }, 413);
    }

    const buffer = await request.arrayBuffer();
    if (buffer.byteLength === 0 || buffer.byteLength > MAX_UPLOAD_BYTES) {
      return jsonNoStore({ error: 'Invalid image size.' }, 413);
    }

    const ext =
      contentType === 'image/png'
        ? 'png'
        : contentType === 'image/jpeg'
          ? 'jpg'
          : contentType === 'image/svg+xml'
            ? 'svg'
            : 'webp';
    const key = `${crypto.randomUUID()}.${ext}`;

    if (env.PORTFOLIO_MEDIA) {
      await env.PORTFOLIO_MEDIA.put(key, buffer, {
        httpMetadata: { contentType },
      });
      return jsonNoStore({ ok: true, url: `/api/media/${key}`, storage: 'r2' });
    }

    if (env.PORTFOLIO_KV) {
      await env.PORTFOLIO_KV.put(`media:${key}`, buffer, {
        metadata: { contentType },
      });
      return jsonNoStore({ ok: true, url: `/api/media/${key}`, storage: 'kv' });
    }

    return jsonNoStore(
      { error: 'Neither PORTFOLIO_MEDIA (R2) nor PORTFOLIO_KV is bound yet.' },
      503
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    console.error(JSON.stringify({ event: 'media_upload_error', error: message }));
    return jsonNoStore({ error: 'Upload failed' }, 500);
  }
};
