import { sleep } from './misc.utils';

/**
 * Returns the number of seconds until the session expires.
 */
function getExpiresInSeconds(accessToken: string) {
	const payload = accessToken.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
	const { exp }: { exp: number } = JSON.parse(atob(payload));
	return Math.floor(exp - Date.now() / 1000);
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
