const DEFAULT_PORTS = {
	http: '80',
	https: '443'
} as const;

function safeParseUrl(uri: string): URL | null {
	try {
		return new URL(uri);
	} catch {
		return null;
	}
}

function getNormalizedPort(url: URL): string {
	if (url.port) {
		return url.port;
	}

	return DEFAULT_PORTS[url.protocol.replace(':', '') as keyof typeof DEFAULT_PORTS] ?? '';
}

function matchesWildcardHostname(hostname: string, wildcardSuffix: string): boolean {
	const normalizedHostname = hostname.toLowerCase();
	const normalizedSuffix = wildcardSuffix.toLowerCase();

	if (!normalizedHostname.endsWith(`.${normalizedSuffix}`)) {
		return false;
	}

	const label = normalizedHostname.slice(
		0,
		normalizedHostname.length - normalizedSuffix.length - 1
	);

	// URLs allow more characters in a hostname than real domains, for example `$`
	return /^[a-z0-9-]+$/.test(label);
}

/** Returns the part of the address that is safe to log, without credentials, path or query. */
export function getRedirectOrigin(uri: string): string | undefined {
	const url = safeParseUrl(uri);
	if (!url) return undefined;
	return `${url.protocol}//${url.host}`;
}

/**
 * Returns the address the user is sent to. It is built from the allowlist instead of the request.
 * Only the subdomain of a wildcard address is taken from the request.
 */
export function getRedirectTarget(allowedUri: string, requestedUri: string): string {
	const target = new URL(allowedUri);
	if (!target.hostname.startsWith('*.')) return allowedUri;

	const [subdomain] = new URL(requestedUri).hostname.split('.');
	target.hostname = `${subdomain}${target.hostname.slice(1)}`;
	return target.href;
}

export function isAllowedRedirectUri(allowedUri: string, requestedUri: string): boolean {
	const allowed = safeParseUrl(allowedUri);
	// `searchParams.get()` has already decoded this value, and the client redirects to it as is.
	const requested = safeParseUrl(requestedUri);

	if (!allowed || !requested) {
		return false;
	}

	if (
		allowed.protocol !== requested.protocol ||
		getNormalizedPort(allowed) !== getNormalizedPort(requested) ||
		allowed.pathname !== requested.pathname ||
		allowed.search !== requested.search ||
		allowed.hash !== requested.hash
	) {
		return false;
	}

	if (allowed.hostname.startsWith('*.')) {
		return matchesWildcardHostname(requested.hostname, allowed.hostname.slice(2));
	}

	return allowed.hostname === requested.hostname;
}
