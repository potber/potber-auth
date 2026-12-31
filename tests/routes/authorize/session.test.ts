import { expect, test, type Page } from '../../coverage/fixture.js';
import { createAccessToken, readAccessToken } from '../../msw/fixtures/session.js';

const redirectUri = 'https://potber.de/auth/callback';
const authorizePath = `/authorize?client_id=45a14ddc-e3d3-4b5b-a45a-a04946974adc&response_type=token&redirect_uri=${encodeURIComponent(redirectUri)}`;
const cookieName = 'potber-auth-session';
const day = 24 * 60 * 60;

async function login(page: Page, path = authorizePath) {
	await page.goto(path);
	await page.getByLabel('Username').fill('TestUser');
	await page.getByLabel('Passwort').fill('TestPassword');
	await page.getByLabel('Sitzungsdauer').selectOption({ label: 'Ein Tag' });
	await page.getByRole('button', { name: 'Anmelden' }).click();
}

/** Waits for the client's callback page and checks everything that has been handed over to it. */
async function expectHandover(page: Page) {
	await page.waitForURL(`${redirectUri}#**`);
	const url = new URL(page.url());
	expect(url.origin + url.pathname + url.search).toBe(redirectUri);

	const params = new URLSearchParams(url.hash.slice(1));
	expect([...params.keys()]).toEqual(['access_token', 'token_type', 'expires_in']);
	// Some clients use the forum cookie inside the token to call forum.mods.de directly.
	expect(readAccessToken(params.get('access_token')!)).toMatchObject({
		username: 'TestUser',
		cookie: 'test-cookie'
	});
	expect(params.get('token_type')).toBe('bearer');
	expect(Number(params.get('expires_in'))).toBeGreaterThan(day - 60);
	expect(Number(params.get('expires_in'))).toBeLessThanOrEqual(day);
}

test.beforeEach(async ({ page }) => {
	// Stands in for the client's callback page.
	await page.route('https://potber.de/**', (route) => route.fulfill({ body: 'callback' }));
});

test('should hand the token over to the client after signing in', async ({ page }) => {
	await login(page);
	await expectHandover(page);
});

test('should store the session in a protected cookie', async ({ page, context }) => {
	await login(page);
	await expectHandover(page);

	const cookie = (await context.cookies()).find(({ name }) => name === cookieName);
	// `secure` is missing here because SvelteKit turns it off for http://localhost.
	expect(cookie).toMatchObject({
		domain: 'localhost',
		path: '/',
		httpOnly: true,
		sameSite: 'Strict'
	});
	// The browser adjusts the expiry by fractions of a second
	const { exp } = readAccessToken(cookie!.value);
	expect(Math.abs(cookie!.expires - exp)).toBeLessThan(2);
});

test('should continue with an existing session', async ({ page }) => {
	await login(page);
	await expectHandover(page);

	await page.goto(authorizePath);
	await expect(page.getByText('Du bist angemeldet als: TestUser')).toBeVisible();
	await page.getByRole('button', { name: 'Fortfahren' }).click();
	await expectHandover(page);
});

test('should delete the session when signing out', async ({ page, context }) => {
	await login(page);
	await expectHandover(page);

	await page.goto(authorizePath);
	await page.getByRole('button', { name: 'Abmelden' }).click();
	await expect(page.getByLabel('Username')).toBeVisible();
	expect((await context.cookies()).map(({ name }) => name)).not.toContain(cookieName);
});

test('should discard an invalid session and ask to sign in again', async ({ page, context }) => {
	await context.addCookies([
		{ name: cookieName, value: 'invalid', domain: 'localhost', path: '/' }
	]);
	await page.goto(authorizePath);
	await expect(page.getByLabel('Username')).toBeVisible();
	expect((await context.cookies()).map(({ name }) => name)).not.toContain(cookieName);
});

test('should only expose the required data to a signed-in user', async ({ page, context }) => {
	const accessToken = createAccessToken(day);
	await context.addCookies([
		{ name: cookieName, value: accessToken, domain: 'localhost', path: '/' }
	]);
	const response = await page.goto(authorizePath);
	expect(response!.headers()['cache-control']).toBe('no-store');

	const html = await response!.text();
	expect(html).toContain(accessToken);
	expect(html).toContain('TestUser');
	expect(html).not.toContain('test-cookie');
});

test('should use the registered address instead of the requested one', async ({ page }) => {
	// Allowed, but not written exactly like the registered address
	const requested = encodeURIComponent('https://user@potber.de:443/auth/callback#');
	await login(page, authorizePath.replace(/redirect_uri=.*/, `redirect_uri=${requested}`));
	await expectHandover(page);
});

for (const problem of ['server-error', 'connection-error']) {
	test(`should keep the session if the API has a problem: ${problem}`, async ({
		page,
		context
	}) => {
		await context.addCookies([
			{ name: cookieName, value: problem, domain: 'localhost', path: '/' }
		]);
		const response = await page.goto(authorizePath);
		expect(response!.status()).toBe(503);
		await expect(page.getByText('Die Anmeldung ist gerade nicht verfügbar.')).toBeVisible();
		expect((await context.cookies()).map(({ name }) => name)).toContain(cookieName);
	});
}
