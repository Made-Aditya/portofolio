import {
  type Env,
  deepSanitizePortfolioJson,
  jsonNoStore,
  verifyAdminSession,
} from './_shared/security';

const KV_DOC_KEY = 'portfolio:published:v1';
const MAX_DOC_BYTES = 1_800_000;

export const onRequestGet: PagesFunction<Env> = async (context) => {
  try {
    const kv = context.env.PORTFOLIO_KV;
    if (!kv) {
      return jsonNoStore({ source: 'unconfigured', document: null });
    }
    const raw = await kv.get(KV_DOC_KEY, 'json');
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
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    console.error(JSON.stringify({ event: 'portfolio_get_error', error: message }));
    return jsonNoStore({ error: 'Failed to read portfolio content' }, 500);
  }
};

export const onRequestPut: PagesFunction<Env> = async (context) => {
  try {
    const { request, env } = context;
    const isAuthed = await verifyAdminSession(request, env);
    if (!isAuthed) {
      return jsonNoStore({ error: 'Unauthorized. Please unlock Desk Control first.' }, 401);
    }

    if (!env.PORTFOLIO_KV) {
      return jsonNoStore(
        {
          error:
            'PORTFOLIO_KV binding is not configured yet. Bind a KV namespace named PORTFOLIO_KV in Cloudflare Pages Settings -> Bindings.',
        },
        503
      );
    }

    const contentLength = Number(request.headers.get('Content-Length') ?? '0');
    if (contentLength > MAX_DOC_BYTES) {
      return jsonNoStore({ error: 'Portfolio document exceeds size limit.' }, 413);
    }

    const rawText = await request.text();
    if (rawText.length > MAX_DOC_BYTES) {
      return jsonNoStore({ error: 'Portfolio document exceeds size limit.' }, 413);
    }

    const parsed = JSON.parse(rawText) as unknown;
    const sanitized = deepSanitizePortfolioJson(parsed);
    const savedAt = new Date().toISOString();

    await env.PORTFOLIO_KV.put(KV_DOC_KEY, JSON.stringify(sanitized));

    console.log(JSON.stringify({ event: 'portfolio_published', savedAt }));
    return jsonNoStore({ ok: true, savedAt });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    console.error(JSON.stringify({ event: 'portfolio_put_error', error: message }));
    return jsonNoStore({ error: 'Failed to save portfolio content' }, 500);
  }
};
