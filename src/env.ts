import { defineEnvVars } from '@sveltejs/kit/env';

/** The defaults are part of `app.config.ts`. */
const optional = { schema: (input: string | undefined) => input };

export const variables = defineEnvVars({
	VITE_API_URL: optional,
	VITE_API_LOGIN_ENDPOINT: optional,
	VITE_API_SESSION_ENDPOINT: optional,
	VITE_API_TIMEOUT_MS: optional
});
