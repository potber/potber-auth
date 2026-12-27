import { appConfig } from '#lib/config/app.config.ts';
import type { RequestHandler } from './$types';

/**
 * Terminates the current session if there is one.
 */
export const POST: RequestHandler = ({ cookies }) => {
	cookies.delete(appConfig.sessionCookieName, { ...appConfig.sessionCookieOptions });
	return new Response();
};
