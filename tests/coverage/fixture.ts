import { test as base } from '@playwright/test';
import MCR from 'monocart-coverage-reports';
import { options } from './options.js';

export { expect, type Page } from '@playwright/test';

/** Records which code runs in the browser if `COVERAGE` is set. Otherwise the same as Playwright's `test`. */
export const test = base.extend<{ browserCoverage: void }>({
	browserCoverage: [
		async ({ page }, use) => {
			await page.coverage.startJSCoverage({ resetOnNavigation: false });
			await use();
			const coverage = await page.coverage.stopJSCoverage();
			if (coverage.length > 0) await MCR(options).add(coverage);
		},
		{ auto: Boolean(process.env.COVERAGE) }
	]
});
