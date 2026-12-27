import { AsyncLocalStorage } from 'node:async_hooks';
import { createRequestId } from '#lib/utils/misc.utils.ts';

type LogLevel = 'debug' | 'info' | 'warn' | 'error';
type LogFields = Record<string, unknown>;

const requestId = new AsyncLocalStorage<string>();

/** Adds the same `request_id` to everything that is logged while `callback` is running. */
export function withRequestId<T>(callback: () => T): T {
	return requestId.run(createRequestId(), callback);
}

interface LogOptions {
	context?: string;
	error?: unknown;
	fields?: LogFields;
	level?: LogLevel;
}

/** Returns the reason behind an error, e.g. `ECONNREFUSED` for a failed `fetch`. */
function getErrorCause({ cause }: Error): string | undefined {
	if (!(cause instanceof Error)) return undefined;
	if ('code' in cause) return String(cause.code);
	return cause.message;
}

function getErrorFields(error: unknown): LogFields {
	if (error instanceof Error) {
		return {
			error_cause: getErrorCause(error),
			error_message: error.message,
			error_type: error.name,
			stack: error.stack
		};
	}

	return {
		error_message: typeof error === 'string' ? error : 'Unknown error'
	};
}

export function log(message: string, options: LogOptions = {}) {
	const { context, error, fields = {}, level = 'info' } = options;
	const entry = {
		...fields,
		...(error === undefined ? {} : getErrorFields(error)),
		context,
		level,
		message,
		request_id: requestId.getStore(),
		service: 'potber-auth',
		timestamp: new Date().toISOString()
	};
	const output = JSON.stringify(entry);

	switch (level) {
		case 'debug':
			console.debug(output);
			break;
		case 'error':
			console.error(output);
			break;
		case 'warn':
			console.warn(output);
			break;
		default:
			console.info(output);
	}
}
