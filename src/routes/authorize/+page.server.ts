import { appConfig } from '#lib/config/app.config.ts';
import { clients } from '#lib/config/clients.config.ts';
import { isAllowedLifetime } from '#lib/config/login.config.ts';
import { loginSchema } from '#lib/schemas/api.schemas.ts';
import { fetchApi, getSession, parseResponse } from '#lib/utils/server.utils.ts';
import { createExpiryDate } from '#lib/utils/misc.utils.ts';
import {
	getRedirectOrigin,
	getRedirectTarget,
	isAllowedRedirectUri
} from '#lib/utils/redirect-uri.utils.ts';
import { error, fail } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import { log } from '#lib/logging/index.ts';

/** Translates the status of potber-api into the one of the login form. */
function getLoginFailure(status: number) {
	// Usually wrong credentials, but also used if the forum session could not be created
	if (status === 401) return { status, reason: 'unauthorized' };
	if (status === 403) return { status, reason: 'account_locked' };
	return { status: 503, reason: 'api_error' };
}

function findClient(clientId: unknown) {
	return clients.find(({ id }) => id === clientId);
}

/** Logs why an authorization request is invalid and responds with an error page. */
function rejectRequest(reason: string, message: string, fields?: Record<string, unknown>): never {
	log('Authorization request rejected.', {
		context: 'Authorize',
		fields: { ...fields, reason },
		level: 'warn'
	});
	error(400, message);
}

export const load: PageServerLoad = async ({ cookies, url, setHeaders }) => {
	// The page may contain an access token
	setHeaders({ 'cache-control': 'no-store' });

	const clientId = url.searchParams.get('client_id');
	if (!clientId)
		rejectRequest('missing_client_id', 'Missing client_id. Did you forget to include it?');
	const client = findClient(clientId);
	if (!client)
		rejectRequest(
			'invalid_client_id',
			"Invalid client_id. Did you forget to include your client into 'src/lib/config/clients.config.ts'?"
		);
	const fields = { client: client.name };
	const responseType = url.searchParams.get('response_type');
	if (!responseType)
		rejectRequest(
			'missing_response_type',
			'Missing response_type. Did you forget to include it?',
			fields
		);
	if (responseType !== 'token')
		rejectRequest(
			'invalid_response_type',
			"Invalid response_type. response_type must be 'token'.",
			fields
		);
	const redirectUri = url.searchParams.get('redirect_uri');
	if (!redirectUri)
		rejectRequest(
			'missing_redirect_uri',
			'Missing redirect_uri. Did you forget to include it?',
			fields
		);
	const allowedUri = client.allowedRedirectUris.find((uri) =>
		isAllowedRedirectUri(uri, redirectUri)
	);
	if (!allowedUri)
		rejectRequest(
			'invalid_redirect_uri',
			"Invalid redirect_uri. Did you forget to specify that URI in 'src/lib/config/clients.config.ts'?",
			{ ...fields, redirect_origin: getRedirectOrigin(redirectUri) }
		);

	const page = { clientId, redirectUri: getRedirectTarget(allowedUri, redirectUri) };

	// In case the user is currently signed in, we need to validate the session
	const accessToken = cookies.get(appConfig.sessionCookieName);
	if (!accessToken) return page;

	const session = await getSession(accessToken).catch((cause) => {
		// The session may still be valid, so we keep it
		log('Unable to check the session.', { context: 'Authorize', error: cause, level: 'error' });
		error(503, 'Die Anmeldung ist gerade nicht verfügbar. Bitte versuche es später noch einmal.');
	});
	if (!session) {
		// If the session is invalid, we terminate it
		cookies.delete(appConfig.sessionCookieName, { ...appConfig.sessionCookieOptions });
		return page;
	}

	// If the session is valid, there's no need for them to sign in again
	return { ...page, session: { username: session.username }, accessToken };
};

export const actions: Actions = {
	login: async ({ request, cookies }) => {
		const data = await request.formData();
		const username = data.get('username');
		const password = data.get('password');
		const lifetime = data.get('lifetime');

		if (!username || !password || !isAllowedLifetime(lifetime)) return fail(400);

		try {
			const response = await fetchApi(appConfig.apiLoginEndpoint, {
				request: { method: 'POST', body: JSON.stringify({ username, password, lifetime }) }
			});
			if (!response.ok) {
				const { status, reason } = getLoginFailure(response.status);
				log('Login failed.', {
					context: 'Login',
					fields: { client: findClient(data.get('client_id'))?.name, reason },
					level: 'warn'
				});
				return fail(status);
			}

			const { access_token } = await parseResponse(response, loginSchema);
			const session = await getSession(access_token);
			if (!session) throw new Error('potber-api rejected the session it has just created.');
			cookies.set(appConfig.sessionCookieName, access_token, {
				...appConfig.sessionCookieOptions,
				expires: createExpiryDate(session.exp)
			});
			return { accessToken: access_token };
		} catch (error) {
			log('Unable to establish authenticated session.', {
				context: 'Login',
				error,
				level: 'error'
			});
			return fail(503);
		}
	}
};
