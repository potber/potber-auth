import { delay, http, HttpResponse, passthrough } from 'msw';
import { createAccessToken, readAccessToken } from '../fixtures/session.js';

export const authHandlers = [
	// Nothing listens on this port, so the connection is refused.
	http.post('http://127.0.0.1:4999/auth/login', () => passthrough()),

	http.post('https://api.potber.de/auth/login', async ({ request }) => {
		const { username, password, lifetime } = /** @type {Record<string, string>} */ (
			await request.json()
		);
		if (username === 'TestUser' && password === 'TestPassword') {
			// The 'correct' username and password during tests is "TestUser" and "TestPassword"
			return HttpResponse.json({ access_token: createAccessToken(Number(lifetime)) });
		} else if (username === 'SlowUser') {
			// Never responds
			await delay('infinite');
		} else if (username === 'ApiError') {
			return new HttpResponse('Bad Gateway', { status: 502 });
		} else if (username === 'NoJson') {
			return new HttpResponse('<html>secret</html>');
		} else if (username === 'NoToken') {
			return HttpResponse.json({ token: 'secret' });
		} else if (username === 'InvalidToken') {
			return HttpResponse.json({ access_token: 'secret&expires_in=1' });
		} else if (username === 'LockedUser') {
			// The 'locked' username during tests is "LockedUser"
			return new HttpResponse('Forbidden', { status: 403 });
		} else {
			return new HttpResponse('Unauthorized', { status: 401 });
		}
	}),

	http.get('https://api.potber.de/auth/session', async ({ request }) => {
		const accessToken = request.headers.get('Authorization')?.replace('Bearer ', '') ?? '';
		if (accessToken === 'server-error') return new HttpResponse('Bad Gateway', { status: 502 });
		if (accessToken === 'connection-error') return HttpResponse.error();
		if (accessToken === 'no-session')
			return HttpResponse.json({ username: 'secret', exp: 'secret' });
		const session = readAccessToken(accessToken);
		if (!session) return new HttpResponse('Unauthorized', { status: 401 });
		return HttpResponse.json(session);
	})
];
