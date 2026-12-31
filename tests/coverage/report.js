import MCR from 'monocart-coverage-reports';
import { options, serverCoverageDir } from './options.js';

/**
 * Raise these when the coverage improves. Leave some room: the results vary between runs, and they
 * are up to two points lower in CI than on a fast computer.
 *
 * The real coverage is slightly higher: the browser drops its data when a page leads to another
 * site, so the code right before the redirect to a client is not counted.
 */
const MINIMUM = { lines: 92, branches: 84 };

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
