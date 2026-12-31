import { expect, test } from '../coverage/fixture.js';

test('index page has expected header', async ({ page }) => {
	await page.goto('/');
	await expect(page.getByRole('heading', { name: 'potber' })).toBeVisible();
	await expect(page.getByRole('heading', { name: 'AUTH' })).toBeVisible();
});

test('should lead to more information and back', async ({ page }) => {
	await page.goto(
		'/authorize?client_id=45a14ddc-e3d3-4b5b-a45a-a04946974adc&response_type=token&redirect_uri=https://potber.de/auth/callback'
	);
	await page.getByRole('link', { name: 'Mehr Informationen' }).click();
	await expect(page.getByText('zentraler Authentifizierungsdienst')).toBeVisible();
	await page.getByRole('button', { name: 'Zurück' }).click();
	await expect(page.getByLabel('Username')).toBeVisible();
});
