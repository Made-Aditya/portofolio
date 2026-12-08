import {
  type Env,
  jsonNoStore,
  verifyAdminSession,
} from '../_shared/security';

export const onRequestGet: PagesFunction<Env> = async (context) => {
  try {
    const authenticated = await verifyAdminSession(context.request, context.env);
    return jsonNoStore({
      authenticated,
      secretConfigured: Boolean(context.env.ADMIN_SECRET),
      totpRequired: Boolean(context.env.ADMIN_TOTP_SECRET),
      kvConfigured: Boolean(context.env.PORTFOLIO_KV),
      r2Configured: Boolean(context.env.PORTFOLIO_MEDIA),
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    console.error(JSON.stringify({ event: 'auth_session_error', error: message }));
    return jsonNoStore({ error: 'Session check failed' }, 500);
  }
};
