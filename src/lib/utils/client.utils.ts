import { sleep } from './misc.utils';

/**
 * Parses the access token.
 * @param accessToken The access token.
 * @returns The session object.
 */
export function parseAccessToken(accessToken: string) {
	var base64Url = accessToken.split('.')[1];
	var base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
	var jsonPayload = decodeURIComponent(
		window
			.atob(base64)
			.split('')
			.map(function (c) {
				return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
			})
			.join('')
	);
	return JSON.parse(jsonPayload);
}

/**
 * Returns the number of seconds until the session expires.
 */
export function getExpiresInSeconds(accessToken: string) {
	const { exp } = parseAccessToken(accessToken);
	const now = new Date().getTime();
	const expiresIn = Math.floor((exp * 1000 - now) / 1000);
	return expiresIn;
}

/**
 * Redirects the user agent to the client and hands over the `access_token`.
 * @param redirectUri The address provided by the server. Never use the one from the URL.
 * @param accessToken The access token.
 * @param delay The delay after which the redirect will be performed.
 */
export async function redirect(redirectUri: string, accessToken: string, delay: number) {
	const expiresIn = getExpiresInSeconds(accessToken);
	await sleep(delay);
	const url = `${redirectUri}#access_token=${accessToken}&token_type=bearer&expires_in=${expiresIn}`;
	location.href = url;
}
