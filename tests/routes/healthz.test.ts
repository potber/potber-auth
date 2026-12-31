import { expect, test } from '../coverage/fixture.js';

test('should report that the service is healthy', async ({ request }) => {
	const response = await request.get('/healthz');
	expect(response.status()).toBe(200);
	expect(await response.json()).toEqual({ status: 'OK' });
});
