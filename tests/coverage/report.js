import MCR from 'monocart-coverage-reports';
import { options, serverCoverageDir } from './options.js';

/**
 * Raise these when the coverage improves.
 *
 * The real coverage is slightly higher: the browser drops its data when a page leads to another
 * site, so the code right before the redirect to a client is not counted.
 */
const MINIMUM = { lines: 95, branches: 86 };

const report = MCR(options);
await report.addFromDir(serverCoverageDir);
const results = await report.generate();
if (!results) throw new Error('There is no coverage data.');

for (const [name, minimum] of Object.entries(MINIMUM)) {
	const covered = Number(results.summary[/** @type {'lines' | 'branches'} */ (name)].pct);
	if (covered >= minimum) continue;
	console.error(`Only ${covered} % of the ${name} are covered. The minimum is ${minimum} %.`);
	process.exitCode = 1;
}
