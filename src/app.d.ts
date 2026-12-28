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

		/** The part of the session that potber-auth uses, see `sessionSchema`. */
		interface Session {
			username: string;
			exp: number;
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
