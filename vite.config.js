import adapter from '@sveltejs/adapter-node';
import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vite';

export default defineConfig(({ mode }) => ({
	// The coverage report needs these. They are not part of the production build.
	build: { sourcemap: mode === 'test' },
	plugins: [
		sveltekit({
			adapter: adapter(),
			csp: {
				// SvelteKit adds a nonce for its own inline script
				directives: {
					'default-src': ['none'],
					'script-src': ['self'],
					'style-src': ['self'],
					// SvelteKit hides its screen reader announcements with a style attribute
					'style-src-attr': ['unsafe-inline'],
					'font-src': ['self'],
					'img-src': ['self'],
					'connect-src': ['self'],
					'form-action': ['self'],
					'base-uri': ['none'],
					'frame-ancestors': ['none']
				}
			}
		})
	]
}));
