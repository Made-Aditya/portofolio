import {
  type WorkerEnv,
  clearAdminSessionCookie,
  createAdminSessionCookie,
  deepSanitizePortfolioJson,
  jsonNoStore,
  timingSafeEqualStrings,
  verifyAdminSession,
  verifyTotpCode,
} from './security';

const KV_DOC_KEY = 'portfolio:published:v1';
const MAX_DOC_BYTES = 1_800_000;
const MAX_UPLOAD_BYTES = 2 * 1024 * 1024;
const ALLOWED_IMAGE_TYPES = new Set([
  'image/webp',
  'image/png',
  'image/jpeg',
  'image/svg+xml',
]);

interface LoginBody {
  passphrase?: string;
  totpCode?: string;
}

async function handleApiRequest(
  request: Request,
  env: WorkerEnv
): Promise<Response> {
  const url = new URL(request.url);
  const { pathname } = url;
  const method = request.method.toUpperCase();
  const isHttps = url.protocol === 'https:';

  // GET /api/auth/session
  if (pathname === '/api/auth/session' && method === 'GET') {
    const authenticated = await verifyAdminSession(request, env);
    return jsonNoStore({
      authenticated,
      secretConfigured: Boolean(env.ADMIN_SECRET),
      totpRequired: Boolean(env.ADMIN_TOTP_SECRET),
      kvConfigured: Boolean(env.PORTFOLIO_KV),
      r2Configured: Boolean(env.PORTFOLIO_MEDIA),
    });
  }

  // POST /api/auth/login
  if (pathname === '/api/auth/login' && method === 'POST') {
    if (!env.ADMIN_SECRET) {
      return jsonNoStore(
        {
          error:
            'ADMIN_SECRET is not set yet in Cloudflare Worker Settings -> Variables and Secrets.',
        },
        503
      );
    }

    const contentLength = Number(request.headers.get('Content-Length') ?? '0');
    if (contentLength > 8_192) {
      return jsonNoStore({ error: 'Payload too large' }, 413);
    }

    const body = (await request.json()) as LoginBody;
    const passphrase =
      typeof body.passphrase === 'string' ? body.passphrase : '';

    const passValid = await timingSafeEqualStrings(passphrase, env.ADMIN_SECRET);
    if (!passValid) {
      return jsonNoStore({ error: 'Invalid passphrase.' }, 401);
    }

    if (env.ADMIN_TOTP_SECRET) {
      const totpCode = typeof body.totpCode === 'string' ? body.totpCode : '';
      const totpValid = await verifyTotpCode(env.ADMIN_TOTP_SECRET, totpCode);
      if (!totpValid) {
        return jsonNoStore(
          { error: 'Invalid 6-digit authenticator code.' },
          401
        );
      }
    }

    const cookie = await createAdminSessionCookie(env.ADMIN_SECRET, isHttps);
    return jsonNoStore({ ok: true }, 200, { 'Set-Cookie': cookie });
  }

  // POST /api/auth/logout
  if (pathname === '/api/auth/logout' && method === 'POST') {
    return jsonNoStore({ ok: true }, 200, {
      'Set-Cookie': clearAdminSessionCookie(isHttps),
    });
  }

  // GET /api/portfolio
  if (pathname === '/api/portfolio' && method === 'GET') {
    if (!env.PORTFOLIO_KV) {
      return jsonNoStore({ source: 'unconfigured', document: null });
    }
    const raw = await env.PORTFOLIO_KV.get(KV_DOC_KEY, 'json');
    if (!raw) {
      return jsonNoStore({ source: 'cloudflare-kv', document: null });
    }
    return new Response(
      JSON.stringify({ source: 'cloudflare-kv', document: raw }),
      {
        status: 200,
        headers: {
          'Content-Type': 'application/json; charset=utf-8',
          'Cache-Control': 'public, max-age=10, stale-while-revalidate=60',
        },
      }
    );
  }

  // PUT /api/portfolio
  if (pathname === '/api/portfolio' && method === 'PUT') {
    const isAuthed = await verifyAdminSession(request, env);
    if (!isAuthed) {
      return jsonNoStore(
        { error: 'Unauthorized. Please unlock Desk Control first.' },
        401
      );
    }

    if (!env.PORTFOLIO_KV) {
      return jsonNoStore(
        {
          error:
            'PORTFOLIO_KV binding is not configured yet. Bind a KV namespace named PORTFOLIO_KV in Cloudflare Settings -> Bindings.',
        },
        503
      );
    }

    const contentLength = Number(request.headers.get('Content-Length') ?? '0');
    if (contentLength > MAX_DOC_BYTES) {
      return jsonNoStore(
        { error: 'Portfolio document exceeds size limit.' },
        413
      );
    }

    const rawText = await request.text();
    if (rawText.length > MAX_DOC_BYTES) {
      return jsonNoStore(
        { error: 'Portfolio document exceeds size limit.' },
        413
      );
    }

    const parsed = JSON.parse(rawText) as unknown;
    const sanitized = deepSanitizePortfolioJson(parsed);
    const savedAt = new Date().toISOString();

    await env.PORTFOLIO_KV.put(KV_DOC_KEY, JSON.stringify(sanitized));
    console.log(
      JSON.stringify({ message: 'portfolio_published', savedAt })
    );
    return jsonNoStore({ ok: true, savedAt });
  }

  // POST /api/upload
  if (pathname === '/api/upload' && method === 'POST') {
    const isAuthed = await verifyAdminSession(request, env);
    if (!isAuthed) {
      return jsonNoStore({ error: 'Unauthorized' }, 401);
    }

    const contentType = (request.headers.get('Content-Type') ?? '')
      .split(';')[0]
      .trim();
    if (!ALLOWED_IMAGE_TYPES.has(contentType)) {
      return jsonNoStore(
        { error: 'Unsupported image format. Use WebP, PNG, or JPEG.' },
        415
      );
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
  }

  // GET /api/media/:key
  if (pathname.startsWith('/api/media/') && method === 'GET') {
    const key = pathname.slice('/api/media/'.length);
    if (!key || !/^[a-zA-Z0-9._-]+$/.test(key)) {
      return jsonNoStore({ error: 'Not found' }, 404);
    }

    if (env.PORTFOLIO_MEDIA) {
      const obj = await env.PORTFOLIO_MEDIA.get(key);
      if (obj) {
        const headers = new Headers();
        obj.writeHttpMetadata(headers);
        headers.set('Cache-Control', 'public, max-age=31536000, immutable');
        headers.set('X-Content-Type-Options', 'nosniff');
        return new Response(obj.body, { status: 200, headers });
      }
    }

    if (env.PORTFOLIO_KV) {
      const { value, metadata } = await env.PORTFOLIO_KV.getWithMetadata<{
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

    return jsonNoStore({ error: 'Not found' }, 404);
  }

  return jsonNoStore({ error: 'API route not found' }, 404);
}

export default {
  async fetch(request: Request, env: WorkerEnv): Promise<Response> {
    const url = new URL(request.url);
    if (url.pathname.startsWith('/api/')) {
      try {
        return await handleApiRequest(request, env);
      } catch (error) {
        const message =
          error instanceof Error ? error.message : 'Unknown error';
        console.error(
          JSON.stringify({
            message: 'unhandled_api_error',
            error: message,
            path: url.pathname,
          })
        );
        return jsonNoStore({ error: 'Internal server error' }, 500);
      }
    }

    // Fallback to static SPA assets binding
    return env.ASSETS.fetch(request);
  },
} satisfies ExportedHandler<WorkerEnv>;
