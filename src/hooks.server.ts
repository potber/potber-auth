import { log, withRequestId } from '$lib/logging';
import type { Handle, HandleServerError } from '@sveltejs/kit';

// The Content-Security-Policy is part of svelte.config.js.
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

export const handleError: HandleServerError = ({ error, event, status }) => {
	// Unknown pages end up here as well. They are covered by the response log.
	if (status < 500) return;

	log('Unhandled request error.', {
		context: 'Response',
		error,
		fields: {
			method: event.request.method,
			path: event.url.pathname,
			status_code: status
		},
		level: 'error'
	});
};
