import {
  type Env,
  clearAdminSessionCookie,
  jsonNoStore,
} from '../_shared/security';

export const onRequestPost: PagesFunction<Env> = async (context) => {
  const isHttps = new URL(context.request.url).protocol === 'https:';
  return jsonNoStore(
    { ok: true },
    200,
    {
      'Set-Cookie': clearAdminSessionCookie(isHttps),
    }
  );
};
