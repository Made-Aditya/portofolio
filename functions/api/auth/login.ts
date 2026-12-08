import {
  type Env,
  createAdminSessionCookie,
  jsonNoStore,
  timingSafeEqualStrings,
  verifyTotpCode,
} from '../_shared/security';

interface LoginBody {
  passphrase?: string;
  totpCode?: string;
}

export const onRequestPost: PagesFunction<Env> = async (context) => {
  try {
    const { env, request } = context;
    if (!env.ADMIN_SECRET) {
      return jsonNoStore(
        {
          error:
            'ADMIN_SECRET is not set yet in Cloudflare Pages -> Settings -> Environment variables.',
        },
        503
      );
    }

    const contentLength = Number(request.headers.get('Content-Length') ?? '0');
    if (contentLength > 8_192) {
      return jsonNoStore({ error: 'Payload too large' }, 413);
    }

    const body = (await request.json()) as LoginBody;
    const passphrase = typeof body.passphrase === 'string' ? body.passphrase : '';

    const passValid = await timingSafeEqualStrings(passphrase, env.ADMIN_SECRET);
    if (!passValid) {
      return jsonNoStore({ error: 'Invalid passphrase.' }, 401);
    }

    if (env.ADMIN_TOTP_SECRET) {
      const totpCode = typeof body.totpCode === 'string' ? body.totpCode : '';
      const totpValid = await verifyTotpCode(env.ADMIN_TOTP_SECRET, totpCode);
      if (!totpValid) {
        return jsonNoStore({ error: 'Invalid 6-digit authenticator code.' }, 401);
      }
    }

    const isHttps = new URL(request.url).protocol === 'https:';
    const cookie = await createAdminSessionCookie(env.ADMIN_SECRET, isHttps);

    return jsonNoStore(
      { ok: true },
      200,
      {
        'Set-Cookie': cookie,
      }
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    console.error(JSON.stringify({ event: 'auth_login_error', error: message }));
    return jsonNoStore({ error: 'Login failed' }, 500);
  }
};
