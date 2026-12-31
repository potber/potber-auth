/** Written by the test servers when they stop, see `NODE_V8_COVERAGE`. */
export const serverCoverageDir = 'coverage/server';

/** @type {import('monocart-coverage-reports').CoverageReportOptions} */
export const options = {
	name: 'potber-auth',
	outputDir: 'coverage/report',
	reports: ['console-details', 'v8', 'lcovonly'],
	// The logging tests start their own servers, whose files are no longer available for the report
	entryFilter: ({ url }) =>
		!url.includes('node_modules') && (!url.startsWith('http') || url.includes('localhost:4173')),
	sourceFilter: (path) => /(^|\/)src\//.test(path) && !path.includes('node_modules'),
	// Source maps contain different relative paths for the same file
	sourcePath: (path) =>
		path.includes('node_modules')
			? path
			: path.replace(/^.*?(?=src\/(lib|routes|hooks|env|app))/, ''),
	// Also lists files that are not used by any test
	all: { dir: 'src', filter: { '**/*.{ts,svelte}': true } }
};
