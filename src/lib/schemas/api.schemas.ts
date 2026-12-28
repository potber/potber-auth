import * as v from 'valibot';

/** Only contains what potber-auth uses, so that potber-api can change everything else. */
export const loginSchema = v.object({
	access_token: v.pipe(v.string(), v.jwsCompact())
});

/** Only contains what potber-auth uses, so that potber-api can change everything else. */
export const sessionSchema = v.object({
	// Only displayed, so a missing name must not prevent a login
	username: v.fallback(v.string(), ''),
	exp: v.pipe(v.number(), v.integer(), v.minValue(1))
});

export type Session = v.InferOutput<typeof sessionSchema>;
