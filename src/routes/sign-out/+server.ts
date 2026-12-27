import { appConfig } from '#lib/config/app.config.ts';

/**
 * Terminates the current session if there is one.
 * @type {import('./$types').RequestHandler}
 * */
export function POST({ cookies }) {
	cookies.delete(appConfig.sessionCookieName, { ...appConfig.sessionCookieOptions });
	return new Response();
}
