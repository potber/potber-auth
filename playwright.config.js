import { devices } from '@playwright/test';

/** @type {import('@playwright/test').PlaywrightTestConfig} */
const config = {
	webServer: {
		command: 'npm run serve-tests',
		port: 4173,
		gracefulShutdown: { signal: 'SIGTERM', timeout: 5000 }
	},
	projects: [
		// { name: 'setup', testMatch: 'tests/setup.ts' },
		{
			name: 'chromium',
			use: {
				...devices['Desktop Chrome'],
				// Tests must never reach a real site.
				launchOptions: { args: ['--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE localhost'] }
			}
			// dependencies: ['setup']
		}
	],
	testDir: 'tests',
	testMatch: /(.+\.)?(test|spec)\.[jt]s/i
};

export default config;
