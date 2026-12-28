// See https://kit.svelte.dev/docs/types#app
// for information about these interfaces
declare global {
	namespace App {
		// interface Error {}
		// interface Locals {}
		// interface PageData {}
		// interface PageState {}
		// interface Platform {}
		interface Client {
			name: string;
			id: string;
			allowedRedirectUris: string[];
		}
	}

	namespace Login {
		type State = {
			status: 'active' | 'pending' | 'success' | 'failed' | 'none';
			code?: number;
		};
	}

	namespace Select {
		interface Option {
			label: string;
			value: string | number;
		}
	}
}

export {};
