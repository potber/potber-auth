import { spawn, type ChildProcess } from 'node:child_process';
import { once } from 'node:events';
import { createServer } from 'node:http';
import { expect, test } from './coverage/fixture.js';
import { createAccessToken } from './msw/fixtures/session.js';

// Every parallel worker needs its own port.
const port = 4174 + Number(process.env.TEST_PARALLEL_INDEX);
const origin = `http://localhost:${port}`;
const authorizeUrl = `${origin}/authorize?client_id=45a14ddc-e3d3-4b5b-a45a-a04946974adc&response_type=token&redirect_uri=https://potber.de/auth/callback`;

let server: ChildProcess;
let output = '';

/** Starts a separate server, because the output of the shared one is not accessible. */
async function startServer(env: Record<string, string> = {}) {
	server = spawn('node', ['tests/server.js'], {
		env: { ...process.env, TEST_PORT: String(port), ORIGIN: origin, ...env }
	});
	server.stdout!.on('data', (chunk) => (output += chunk));
	server.stderr!.on('data', (chunk) => (output += chunk));
	await expect.poll(() => output).toContain('listening');
	output = '';
}

async function stopServer() {
	const exited = once(server, 'exit');
	server.kill();
	await exited;
	output = '';
}

/** Returns the log entries that have been written during the current test. */
function getEntries(): Record<string, unknown>[] {
	return output
		.trim()
		.split('\n')
		.map((line) => JSON.parse(line));
}

function login(username: string, password: string) {
	return fetch(authorizeUrl.replace('?', '?/login&'), {
		method: 'POST',
		headers: { origin, accept: 'application/json' },
		body: new URLSearchParams({ username, password, lifetime: '3600' })
	});
}

test.describe.configure({ mode: 'serial' });

test.afterEach(stopServer);

test('should not log credentials, tokens or query parameters', async () => {
	await startServer();
	const accessToken = createAccessToken(3600);
	expect(await (await login('TestUser', 'TestPassword')).json()).toMatchObject({ type: 'success' });
	await fetch(authorizeUrl, { headers: { cookie: `potber-auth-session=${accessToken}` } });

	await expect.poll(() => output.match(/Request fulfilled/g)?.length).toBe(2);
	for (const secret of ['TestUser', 'TestPassword', 'test-cookie', 'test-signature', 'client_id']) {
		expect(output).not.toContain(secret);
	}
	const entries = getEntries();
	expect(entries).toContainEqual(
		expect.objectContaining({ level: 'info', path: '/authorize', status_code: 200 })
	);
	// The login with its two API requests, and the page view with one.
	const ids = entries.map(({ request_id }) => request_id);
	expect(ids.every(Boolean)).toBe(true);
	expect(new Set(ids).size).toBe(2);
});

test('should log unknown pages without an error', async () => {
	await startServer();
	await fetch(`${origin}/unknown`);
	await expect.poll(() => output).toContain('Request fulfilled');
	const entries = getEntries();
	expect(entries.filter(({ level }) => level === 'error')).toEqual([]);
	expect(entries).toContainEqual(expect.objectContaining({ path: '/unknown', status_code: 404 }));
});

test('should log the reason for an unreachable API', async () => {
	await startServer({ VITE_API_URL: 'http://127.0.0.1:4999' });
	await login('TestUser', 'TestPassword');
	await expect.poll(() => output).toContain('Request fulfilled');
	expect(getEntries()).toContainEqual(
		expect.objectContaining({
			level: 'error',
			message: 'API request failed.',
			error_cause: 'ECONNREFUSED'
		})
	);
});

test('should stop waiting for an API that does not respond', async ({ page }) => {
	await startServer({ VITE_API_TIMEOUT_MS: '500' });
	await page.goto(authorizeUrl);
	await page.getByLabel('Username').fill('SlowUser');
	await page.getByLabel('Passwort').fill('TestPassword');
	await page.getByRole('button', { name: 'Anmelden' }).click();
	await expect(page.getByText('Die Anmeldung ist gerade nicht verfügbar.')).toBeVisible();
	await expect(page.getByRole('button', { name: 'Anmelden' })).toBeEnabled();
	expect(getEntries()).toContainEqual(
		expect.objectContaining({
			level: 'error',
			message: 'API request failed.',
			error_type: 'TimeoutError'
		})
	);
});

test('should not log health checks', async () => {
	await startServer();
	await fetch(`${origin}/healthz`);
	await fetch(`${origin}/about`);
	await expect.poll(() => output).toContain('Request fulfilled');
	expect(getEntries().map(({ path }) => path)).not.toContain('/healthz');
});

for (const [username, reason] of [
	['WrongUser', 'unauthorized'],
	['LockedUser', 'account_locked']
]) {
	test(`should log a failed login: ${reason}`, async ({ page }) => {
		await startServer();
		await page.goto(authorizeUrl);
		await page.getByLabel('Username').fill(username);
		await page.getByLabel('Passwort').fill('WrongPassword');
		await page.getByRole('button', { name: 'Anmelden' }).click();
		await expect.poll(() => output).toContain('Login failed');
		expect(getEntries()).toContainEqual(
			expect.objectContaining({ level: 'warn', message: 'Login failed.', client: 'potber', reason })
		);
		expect(output).not.toContain(username);
		expect(output).not.toContain('WrongPassword');
	});
}

test('should log why an authorization request has been rejected', async () => {
	await startServer();
	const redirectUri = encodeURIComponent('https://name:secret@example.com/private?token=secret');
	await fetch(authorizeUrl.replace(/redirect_uri=.*/, `redirect_uri=${redirectUri}`));
	await expect.poll(() => output).toContain('Request fulfilled');
	expect(getEntries()).toContainEqual(
		expect.objectContaining({
			level: 'warn',
			message: 'Authorization request rejected.',
			client: 'potber',
			reason: 'invalid_redirect_uri',
			redirect_origin: 'https://example.com'
		})
	);
	expect(output).not.toContain('secret');
	expect(output).not.toContain('private');
});

test('should never reach a server that is not mocked', async () => {
	let requests = 0;
	const realServer = createServer((_, response) => {
		requests++;
		response.end();
	});
	await once(realServer.listen(0, '127.0.0.1'), 'listening');
	const address = realServer.address();
	if (!address || typeof address === 'string') throw new Error('Unexpected address');

	await startServer({ VITE_API_URL: `http://127.0.0.1:${address.port}` });
	await login('TestUser', 'TestPassword');
	await expect.poll(() => output).toContain('Request fulfilled');
	realServer.close();
	expect(requests).toBe(0);
});

for (const [username, message] of [
	['NoJson', 'potber-api sent a response that is not valid JSON.'],
	['NoToken', 'potber-api sent an unexpected response (access_token).'],
	['InvalidToken', 'potber-api sent an unexpected response (access_token).']
]) {
	test(`should explain an unexpected login response: ${username}`, async () => {
		await startServer();
		const response = await login(username, 'TestPassword');
		expect(await response.json()).toMatchObject({ type: 'failure', status: 503 });
		await expect.poll(() => output).toContain('Request fulfilled');
		expect(getEntries()).toContainEqual(
			expect.objectContaining({ level: 'error', error_message: message })
		);
		expect(output).not.toContain('secret');
	});
}

test('should explain an unexpected session response', async () => {
	await startServer();
	const response = await fetch(authorizeUrl, {
		headers: { cookie: 'potber-auth-session=no-session' }
	});
	expect(response.status).toBe(503);
	expect(response.headers.has('set-cookie')).toBe(false);
	await expect.poll(() => output).toContain('Request fulfilled');
	expect(getEntries()).toContainEqual(
		expect.objectContaining({
			level: 'error',
			error_message: 'potber-api sent an unexpected response (exp).'
		})
	);
	expect(output).not.toContain('secret');
});
