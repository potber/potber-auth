import { expect, test } from './coverage/fixture.js';

const authorizePath =
	'/authorize?client_id=45a14ddc-e3d3-4b5b-a45a-a04946974adc&response_type=token&redirect_uri=https://potber.de/auth/callback';

for (const [name, path] of [
	['login', authorizePath],
	['start', '/'],
	['about', '/about'],
	['error', '/authorize']
]) {
	test(`should protect the ${name} page without blocking its own content`, async ({ page }) => {
		const violations: string[] = [];
		await page.exposeFunction('reportViolation', (violation: string) => violations.push(violation));
		await page.addInitScript(() => {
			document.addEventListener('securitypolicyviolation', (event) => {
				// @ts-expect-error Added by `exposeFunction`
				window.reportViolation(`${event.violatedDirective} ${event.blockedURI}`);
			});
		});

		const response = await page.goto(path, { waitUntil: 'networkidle' });
		expect(response!.headers()).toMatchObject({
			'referrer-policy': 'strict-origin-when-cross-origin',
			'strict-transport-security': 'max-age=31536000',
			'x-content-type-options': 'nosniff',
			'x-frame-options': 'DENY'
		});

		const policy = response!.headers()['content-security-policy'];
		expect(policy).toContain("default-src 'none'");
		expect(policy).toContain("frame-ancestors 'none'");
		expect(policy).toMatch(/script-src 'self' 'nonce-[^' ]+'(;|$)/);
		expect(violations).toEqual([]);
	});
}

test('should block injected scripts', async ({ page }) => {
	await page.goto(authorizePath);
	const hasRun = await page.evaluate(() => {
		const script = document.createElement('script');
		script.textContent = 'window.injected = true';
		document.body.append(script);
		return 'injected' in window;
	});
	expect(hasRun).toBe(false);
});

test('should not be displayed inside another page', async ({ page }) => {
	await page.route('/embedding-page', (route) =>
		route.fulfill({
			contentType: 'text/html',
			body: `<iframe src="${authorizePath}"></iframe>`
		})
	);
	// Resolves once the frame has been loaded or blocked as well
	await page.goto('/embedding-page', { waitUntil: 'load' });
	await expect(page.locator('iframe')).toBeVisible();
	await expect(page.frameLocator('iframe').getByLabel('Username')).toBeHidden();
});
