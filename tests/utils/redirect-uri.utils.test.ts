import { expect, test } from '../coverage/fixture.js';
import { getRedirectTarget, isAllowedRedirectUri } from '../../src/lib/utils/redirect-uri.utils';

const exact = 'https://potber.de/auth/callback';
const wildcard = 'https://*.preview.potber.de/auth/callback';
const customScheme = 'com.mde.potdroid://auth/callback';

const cases: [reason: string, allowed: string, requested: string, expected: boolean][] = [
	['the same address', exact, exact, true],
	['the default port', exact, 'https://potber.de:443/auth/callback', true],
	['another protocol', exact, 'http://potber.de/auth/callback', false],
	['another protocol on the same port', exact, 'http://potber.de:443/auth/callback', false],
	['another port', exact, 'https://potber.de:8443/auth/callback', false],
	['another host', exact, 'https://example.com/auth/callback', false],
	['a subdomain', exact, 'https://sub.potber.de/auth/callback', false],
	['the host as a prefix', exact, 'https://potber.de.example.com/auth/callback', false],
	['the host as a username', exact, 'https://potber.de@example.com/auth/callback', false],
	['an encoded host', exact, 'https://potber.de%2F@example.com/../auth/callback', false],
	['another path', exact, 'https://potber.de/other', false],
	['an additional path segment', exact, 'https://potber.de/auth/callback/other', false],
	['a query', exact, 'https://potber.de/auth/callback?next=other', false],
	['a fragment', exact, 'https://potber.de/auth/callback#other', false],
	['a relative address', exact, '/auth/callback', false],
	['malformed encoding', exact, '%', false],
	['one subdomain for a wildcard', wildcard, 'https://pr-1.preview.potber.de/auth/callback', true],
	['nested subdomains', wildcard, 'https://a.b.preview.potber.de/auth/callback', false],
	[
		'a subdomain with special characters',
		wildcard,
		'https://$`.preview.potber.de/auth/callback',
		false
	],
	['a wildcard as the subdomain', wildcard, 'https://*.preview.potber.de/auth/callback', false],
	['no subdomain for a wildcard', wildcard, 'https://preview.potber.de/auth/callback', false],
	['a wildcard on another host', wildcard, 'https://pr-1.example.com/auth/callback', false],
	['a similar wildcard host', wildcard, 'https://pr-1preview.potber.de/auth/callback', false],
	['the same custom scheme', customScheme, customScheme, true],
	['another custom scheme', customScheme, 'com.example.app://auth/callback', false]
];

for (const [reason, allowed, requested, expected] of cases) {
	test(`should ${expected ? 'accept' : 'reject'} ${reason}`, () => {
		expect(isAllowedRedirectUri(allowed, requested)).toBe(expected);
	});
}

for (const [reason, allowed, requested, expected] of [
	['the registered address', exact, 'https://user@potber.de:443/auth/callback', exact],
	['the registered host in any case', exact, 'https://example.com/other', exact],
	['a custom scheme', customScheme, customScheme, customScheme],
	[
		'the requested subdomain of a wildcard',
		wildcard,
		'https://user@pr-1.preview.potber.de/auth/callback',
		'https://pr-1.preview.potber.de/auth/callback'
	],
	[
		'the registered domain if the subdomain contains special characters',
		wildcard,
		'https://a$`b.preview.potber.de/auth/callback',
		'https://a$`b.preview.potber.de/auth/callback'
	],
	[
		'the registered domain of a wildcard in any case',
		wildcard,
		'https://pr-1.example.com/other',
		'https://pr-1.preview.potber.de/auth/callback'
	]
]) {
	test(`should redirect to ${reason}`, () => {
		expect(getRedirectTarget(allowed, requested)).toBe(expected);
	});
}
