import { expect, test } from '../../coverage/fixture.js';
// import { testWithMsw } from '../_msw';

const validRoutePath =
	'/authorize?client_id=45a14ddc-e3d3-4b5b-a45a-a04946974adc&response_type=token&redirect_uri=https://potber.de/auth/callback';

test('should properly validate the form', async ({ page }) => {
	await page.goto(validRoutePath);
	const usernameField = page.getByLabel('Username');
	let isValid = await usernameField.evaluate((node: HTMLInputElement) => node.validity.valid);
	expect(isValid).toBe(false);
	await usernameField.fill('Foo');
	isValid = await usernameField.evaluate((node: HTMLInputElement) => node.validity.valid);
	expect(isValid).toBe(true);

	const passwordField = page.getByLabel('Passwort');
	isValid = await passwordField.evaluate((node: HTMLInputElement) => node.validity.valid);
	expect(isValid).toBe(false);
	await passwordField.fill('Bar');
	isValid = await passwordField.evaluate((node: HTMLInputElement) => node.validity.valid);
	expect(isValid).toBe(true);
});

test('should fail to log in', async ({ page }) => {
	await page.goto(validRoutePath);
	await page.getByLabel('Username').fill('Foo');
	await page.getByLabel('Passwort').fill('Bar');
	await page.getByLabel('Sitzungsdauer').selectOption({ label: 'Ein Tag' });
	const responsePromise = page.waitForResponse((res) => {
		return res.url().includes('authorize?/login');
	});
	await page.getByText('Anmelden').click();
	const response = await responsePromise;
	const json = await response.json();
	const { type, status } = json;
	expect(type).toBe('failure');
	expect(status).toBe(401);
	await expect(page.getByText('Das hat leider nicht geklappt. Versuche es nochmal.')).toBeVisible();
});

test('should succeed to log in', async ({ page }) => {
	await page.goto(validRoutePath);
	await page.getByLabel('Username').fill('TestUser');
	await page.getByLabel('Passwort').fill('TestPassword');
	await page.getByLabel('Sitzungsdauer').selectOption({ label: 'Ein Tag' });
	const responsePromise = page.waitForResponse((res) => {
		return res.url().includes('authorize?/login');
	});
	await page.getByText('Anmelden').click();
	const response = await responsePromise;
	const json = await response.json();
	const { type, status } = json;
	expect(type).toBe('success');
	expect(status).toBe(200);
	await expect(page.getByText('Du wirst gleich weitergeleitet...')).toBeVisible();
});

test("should fail due to the user's account being locked", async ({ page }) => {
	await page.goto(validRoutePath);
	await page.getByLabel('Username').fill('LockedUser');
	await page.getByLabel('Passwort').fill('Bar');
	await page.getByLabel('Sitzungsdauer').selectOption({ label: 'Ein Tag' });
	const responsePromise = page.waitForResponse((res) => {
		return res.url().includes('authorize?/login');
	});
	await page.getByText('Anmelden').click();
	const response = await responsePromise;
	const json = await response.json();
	const { type, status } = json;
	expect(type).toBe('failure');
	expect(status).toBe(403);
	await expect(
		page.getByText(
			'Dein Account ist permanent gesperrt. Permanent gesperrte Accounts können sich bei potber-auth nicht anmelden.'
		)
	).toBeVisible();
});

test('should offer session lifetimes that match their labels', async ({ page }) => {
	await page.goto(validRoutePath);
	const day = 24 * 60 * 60;
	const select = page.locator('select[name="lifetime"]');
	for (const [label, seconds] of [
		['Ein Jahr', 365 * day],
		['Ein Monat', 30 * day],
		['Ein Tag', day],
		['Eine Stunde', 60 * 60]
	] as const) {
		await select.selectOption({ label });
		await expect(select).toHaveValue(String(seconds));
	}
});

for (const [reason, form] of [
	['a duration that is not offered', { lifetime: '999999999' }],
	['a missing duration', {}],
	['a missing password', { lifetime: '3600', password: '' }]
] as const) {
	test(`should reject a login with ${reason}`, async ({ request, baseURL }) => {
		const response = await request.post('/authorize?/login', {
			headers: { accept: 'application/json', origin: baseURL! },
			form: { username: 'TestUser', password: 'TestPassword', ...form }
		});
		expect(await response.json()).toMatchObject({ type: 'failure', status: 400 });
	});
}

test('should not blame the password if the API has a problem', async ({ page }) => {
	await page.goto(validRoutePath);
	await page.getByLabel('Username').fill('ApiError');
	await page.getByLabel('Passwort').fill('TestPassword');
	const responsePromise = page.waitForResponse((res) => res.url().includes('authorize?/login'));
	await page.getByRole('button', { name: 'Anmelden' }).click();
	expect((await responsePromise).status()).toBe(503);
	await expect(page.getByText('Die Anmeldung ist gerade nicht verfügbar.')).toBeVisible();
});
