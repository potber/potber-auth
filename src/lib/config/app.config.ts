import {
	VITE_API_URL,
	VITE_API_LOGIN_ENDPOINT,
	VITE_API_SESSION_ENDPOINT,
	VITE_API_TIMEOUT_MS
} from '$app/env/private';

export const appConfig = {
	apiUrl: VITE_API_URL ?? 'https://api.potber.de',
	apiLoginEndpoint: VITE_API_LOGIN_ENDPOINT ?? '/auth/login',
	apiSessionEndpoint: VITE_API_SESSION_ENDPOINT ?? '/auth/session',
	/** Matches the time potber-api allows for a single request to the forum. */
	apiTimeoutMs: Number(VITE_API_TIMEOUT_MS ?? 30_000),
	sessionCookieName: `potber-auth-session`,
	sessionCookieOptions: {
		path: '/',
		sameSite: 'strict' as 'strict'
	}
};
