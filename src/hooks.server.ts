import type { Handle, HandleServerError } from '@sveltejs/kit/hooks';
import { log, withRequestId } from '#lib/logging/index.ts';

// The Content-Security-Policy is part of vite.config.js.
const SECURITY_HEADERS = {
	'Referrer-Policy': 'strict-origin-when-cross-origin',
	'Strict-Transport-Security': 'max-age=31536000',
	'X-Content-Type-Options': 'nosniff',
	'X-Frame-Options': 'DENY'
};

export const handle: Handle = async ({ event, resolve }) => {
	if (event.url.pathname === '/healthz') return resolve(event);

	return withRequestId(async () => {
		const startedAt = Date.now();
		const response = await resolve(event);
		for (const [name, value] of Object.entries(SECURITY_HEADERS)) {
			response.headers.set(name, value);
		}
		log('Request fulfilled.', {
			context: 'Response',
			fields: {
				method: event.request.method,
				path: event.url.pathname,
				duration_ms: Date.now() - startedAt,
				status_code: response.status
			},
			level: response.status >= 500 ? 'error' : 'info'
		});
		return response;
	});
};

export const handleError: HandleServerError = ({ error, event, kind }) => {
	// Expected errors, such as unknown pages, are covered by the response log.
	if (kind !== 'unknown') return;

	log('Unhandled request error.', {
		context: 'Response',
		error,
		fields: {
			method: event.request.method,
			path: event.url.pathname,
			status_code: 500
		},
		level: 'error'
	});
};
