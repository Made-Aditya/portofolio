export interface OptionalBindings {
  PORTFOLIO_KV?: KVNamespace;
  PORTFOLIO_MEDIA?: R2Bucket;
  ADMIN_SECRET?: string;
  ADMIN_TOTP_SECRET?: string;
}

export type WorkerEnv = Env & OptionalBindings;

const SESSION_COOKIE_NAME = 'desk_session';
const SESSION_TTL_SECONDS = 60 * 60 * 8; // 8 hours

const encoder = new TextEncoder();

function bytesToHex(bytes: Uint8Array): string {
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

/**
 * Constant-time string comparison using SHA-256 + crypto.subtle.timingSafeEqual
 * so secret lengths and characters never leak via timing differences.
 */
export async function timingSafeEqualStrings(
  provided: string,
  expected: string
): Promise<boolean> {
  const [providedHash, expectedHash] = await Promise.all([
    crypto.subtle.digest('SHA-256', encoder.encode(provided)),
    crypto.subtle.digest('SHA-256', encoder.encode(expected)),
  ]);
  return crypto.subtle.timingSafeEqual(providedHash, expectedHash);
}

async function hmacSha256Hex(secret: string, message: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    'raw',
    encoder.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const sig = await crypto.subtle.sign('HMAC', key, encoder.encode(message));
  return bytesToHex(new Uint8Array(sig));
}

function decodeBase32(base32: string): Uint8Array {
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
  const clean = base32.toUpperCase().replace(/[^A-Z2-7]/g, '');
  let bits = 0;
  let value = 0;
  const output: number[] = [];

  for (let i = 0; i < clean.length; i++) {
    const idx = alphabet.indexOf(clean[i]);
    if (idx === -1) continue;
    value = (value << 5) | idx;
    bits += 5;
    if (bits >= 8) {
      output.push((value >>> (bits - 8)) & 0xff);
      bits -= 8;
    }
  }
  return new Uint8Array(output);
}

/**
 * RFC 6238 6-digit TOTP verification (+/- 1 step tolerance for minor phone clock skew).
 */
export async function verifyTotpCode(
  base32Secret: string,
  code: string
): Promise<boolean> {
  const cleanCode = code.trim();
  if (!/^\d{6}$/.test(cleanCode)) return false;

  const keyBytes = decodeBase32(base32Secret);
  if (keyBytes.length === 0) return false;

  const keyBuffer = keyBytes.buffer.slice(
    keyBytes.byteOffset,
    keyBytes.byteOffset + keyBytes.byteLength
  ) as ArrayBuffer;

  const key = await crypto.subtle.importKey(
    'raw',
    keyBuffer,
    { name: 'HMAC', hash: 'SHA-1' },
    false,
    ['sign']
  );

  const currentCounter = Math.floor(Date.now() / 1000 / 30);

  for (const offset of [-1, 0, 1]) {
    const counter = currentCounter + offset;
    const counterBuf = new ArrayBuffer(8);
    const view = new DataView(counterBuf);
    view.setUint32(0, Math.floor(counter / 0x100000000), false);
    view.setUint32(4, counter >>> 0, false);

    const hmac = new Uint8Array(
      await crypto.subtle.sign('HMAC', key, counterBuf)
    );
    const dynamicOffset = hmac[hmac.length - 1] & 0x0f;
    const binary =
      ((hmac[dynamicOffset] & 0x7f) << 24) |
      ((hmac[dynamicOffset + 1] & 0xff) << 16) |
      ((hmac[dynamicOffset + 2] & 0xff) << 8) |
      (hmac[dynamicOffset + 3] & 0xff);
    const otp = (binary % 1_000_000).toString().padStart(6, '0');
    if (await timingSafeEqualStrings(cleanCode, otp)) {
      return true;
    }
  }
  return false;
}

export async function createAdminSessionCookie(
  secret: string,
  isHttps: boolean
): Promise<string> {
  const exp = Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS;
  const nonce = crypto.randomUUID();
  const payload = `${exp}.${nonce}`;
  const sig = await hmacSha256Hex(secret, payload);
  const token = `${payload}.${sig}`;
  const secureAttr = isHttps ? ' Secure;' : '';
  return `${SESSION_COOKIE_NAME}=${token}; HttpOnly;${secureAttr} SameSite=Strict; Path=/api; Max-Age=${SESSION_TTL_SECONDS}`;
}

export function clearAdminSessionCookie(isHttps: boolean): string {
  const secureAttr = isHttps ? ' Secure;' : '';
  return `${SESSION_COOKIE_NAME}=; HttpOnly;${secureAttr} SameSite=Strict; Path=/api; Max-Age=0`;
}

export async function verifyAdminSession(
  request: Request,
  env: WorkerEnv
): Promise<boolean> {
  if (!env.ADMIN_SECRET) return false;
  const cookieHeader = request.headers.get('Cookie') ?? '';
  const match = new RegExp(`(?:^|;\\s*)${SESSION_COOKIE_NAME}=([^;]+)`).exec(
    cookieHeader
  );
  if (!match) return false;

  const parts = match[1].split('.');
  if (parts.length !== 3) return false;
  const [expStr, nonce, providedSig] = parts;
  const exp = Number(expStr);
  if (!Number.isFinite(exp) || exp < Math.floor(Date.now() / 1000)) {
    return false;
  }

  const expectedSig = await hmacSha256Hex(env.ADMIN_SECRET, `${expStr}.${nonce}`);
  return timingSafeEqualStrings(providedSig, expectedSig);
}

export function sanitizeServerRichHtml(input: string): string {
  const allowedFonts = new Set([
    'syne',
    'bricolage',
    'poster',
    'instrument',
    'editorial',
    'sans',
    'display',
    'mono',
    'pixel',
    'handwritten',
  ]);
  const allowedAccents = new Set(['green', 'blue', 'pink', 'amber', 'coral']);

  return input.replace(
    /<\/?([a-zA-Z0-9]+)(\s[^>]*)?\/?>/g,
    (fullTag, rawName: string, rawAttrs?: string) => {
      const name = rawName.toLowerCase();
      const closing = fullTag.startsWith('</');
      if (name === 'br') return closing ? '' : '<br>';
      if (name === 'b' || name === 'strong') return closing ? '</b>' : '<b>';
      if (name === 'i' || name === 'em') return closing ? '</i>' : '<i>';
      if (name === 'u') return closing ? '</u>' : '<u>';
      if (name === 'span') {
        if (closing) return '</span>';
        const attrs: string[] = [];
        const fm = /data-font=["']?([a-z]+)["']?/i.exec(rawAttrs ?? '');
        if (fm && allowedFonts.has(fm[1].toLowerCase())) {
          attrs.push(`data-font="${fm[1].toLowerCase()}"`);
        }
        const am = /data-accent=["']?([a-z]+)["']?/i.exec(rawAttrs ?? '');
        if (am && allowedAccents.has(am[1].toLowerCase())) {
          attrs.push(`data-accent="${am[1].toLowerCase()}"`);
        }
        return attrs.length > 0 ? `<span ${attrs.join(' ')}>` : '<span>';
      }
      return '';
    }
  );
}

export function deepSanitizePortfolioJson(value: unknown, depth = 0): unknown {
  if (depth > 12) return null;
  if (typeof value === 'string') {
    return value.slice(0, 350_000);
  }
  if (typeof value === 'number' || typeof value === 'boolean' || value === null) {
    return value;
  }
  if (Array.isArray(value)) {
    return value
      .slice(0, 40)
      .map((item) => deepSanitizePortfolioJson(item, depth + 1));
  }
  if (typeof value === 'object') {
    const obj = value as Record<string, unknown>;
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(obj)) {
      if (k === 'html' && typeof v === 'string') {
        out[k] = sanitizeServerRichHtml(v.slice(0, 12_000));
      } else {
        out[k] = deepSanitizePortfolioJson(v, depth + 1);
      }
    }
    return out;
  }
  return null;
}

export function jsonNoStore(
  body: unknown,
  status = 200,
  extraHeaders?: HeadersInit
): Response {
  const headers = new Headers(extraHeaders);
  headers.set('Content-Type', 'application/json; charset=utf-8');
  headers.set('Cache-Control', 'no-store');
  headers.set('X-Robots-Tag', 'noindex, nofollow');
  return new Response(JSON.stringify(body), { status, headers });
}

