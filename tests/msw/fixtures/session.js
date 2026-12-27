const SIGNATURE = 'test-signature';

/** @param {object} value */
const encode = (value) => Buffer.from(JSON.stringify(value)).toString('base64url');

/**
 * Creates a token with the same structure as the ones issued by potber-api.
 * @param {number} lifetime The lifetime in seconds.
 */
export function createAccessToken(lifetime) {
	const iat = Math.floor(Date.now() / 1000);
	const session = { userId: '1', username: 'TestUser', avatarUrl: '', cookie: 'test-cookie' };
	const payload = { ...session, iat, exp: iat + lifetime };
	return `${encode({ alg: 'HS256', typ: 'JWT' })}.${encode(payload)}.${SIGNATURE}`;
}

/**
 * Returns the session of a token created by `createAccessToken`, or `null` for any other token.
 * @param {string} accessToken
 */
export function readAccessToken(accessToken) {
	const [, payload, signature] = accessToken.split('.');
	if (signature !== SIGNATURE) return null;
	return JSON.parse(Buffer.from(payload, 'base64url').toString());
}
