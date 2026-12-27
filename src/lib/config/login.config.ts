/** @type {Select.Option[]} */
export const lifetimeOptions = [
	{
		label: 'Ein Jahr',
		value: 31536000
	},
	{
		label: 'Ein Monat',
		value: 2592000
	},
	{
		label: 'Ein Tag',
		value: 86400
	},
	{
		label: 'Eine Stunde',
		value: 3600
	}
];

/** Checks a value that has been submitted by the login form. */
export function isAllowedLifetime(lifetime: unknown) {
	return lifetimeOptions.some(({ value }) => String(value) === lifetime);
}

export const defaultLifetimeOption = lifetimeOptions[0];
