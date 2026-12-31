# AGENTS.md

Guidance for AI agents working in **potber-auth**, the sign-in service for apps around the German forum [forum.mods.de](https://forum.mods.de). It implements the OAuth implicit flow with SvelteKit. The [README](README.md) covers setup and how clients integrate.

## How a login works

1. A client app sends the user to `/authorize` with its `client_id` and a `redirect_uri`.
2. `load` in `src/routes/authorize/+page.server.ts` checks both against `src/lib/config/clients.config.ts`.
3. The `login` action passes the credentials to potber-api, which signs in to the forum and returns a JWT.
4. The JWT is stored in the `potber-auth-session` cookie, and the browser hands it to the client in the URL fragment (`#access_token=…`).

potber-auth has no database. potber-api (`github.com/potber/potber-api`) creates and verifies the tokens.

## Commands

| Task                                                | Command                                    |
| --------------------------------------------------- | ------------------------------------------ |
| Formatting, lint and types                          | `npm run lint`                             |
| All tests (needs `npx playwright install chromium`) | `npm test`                                 |
| Some tests                                          | `npx playwright test session`              |
| Duplicated code, dead code                          | `npm run duplication`, `npm run dead-code` |

`main` only accepts PRs with passing `lint`, `test`, `quality`, `image` and `analyze` checks. Open every PR directly against `main`: PRs are squashed, so a PR based on another branch does not reach `main`.

## Security rules

The access token gives full access to a user's forum session. Treat every change to the login as security-relevant.

- **Keep the forum cookie inside the token.** Some clients read it to call forum.mods.de directly.
- **Send the token only to the address from `getRedirectTarget`**, which is built from the allowlist. Validate `redirect_uri` exactly as `searchParams.get()` returns it; decoding it again can change the host.
- **Log outcomes, not input.** Usernames, passwords, tokens and query strings stay out of the logs; `tests/logging.test.ts` checks this. For a rejected address, log `getRedirectOrigin`.
- **Give pages only the data they show.** Everything returned by `load` ends up in the HTML.
- **Sign users out only if potber-api answers 401.** Any other error says nothing about the session.

## Gotchas

- **Bunny CDN is in front of the service.** It replaces `Cache-Control: no-store` with `no-cache`. The connecting IP address is not the visitor's. Bunny documents `X-Real-IP` for that, which has not been verified here yet.
- **`ORIGIN` must match the public address** if it is set. SvelteKit rejects every login otherwise.
- **The session cookie is `SameSite=Strict`.** Users coming from another domain, such as mods-mpe.de, therefore have to sign in again. This is intended.
- **Two TypeScript versions are installed.** `typescript` (6) is for ESLint, because `typescript-eslint` does not support 7 yet. `@typescript/native` (7) is for `svelte-check`.
- **`@types/node` follows the Node version** in `.nvmrc` and the `Dockerfile`. Upgrade all three together.
- **Components use Svelte 4 syntax** (`export let`, slots). `svelte-check` reports this as warnings.
- **In PRs, CodeQL only reports problems in changed lines.** The full result appears on `main`.

## Testing

- Tests run in a real browser against the production build. MSW answers in place of potber-api (`tests/msw`), and requests to any other server are blocked.
- Follow a login through to the client's callback page, as in `tests/routes/authorize/session.test.ts`. A test that stops at the success message misses a broken redirect.
- Check that a new test fails without the change.
- CI runs `npm run test:ui`, which also measures the coverage of server and browser code. The minimum is in `tests/coverage/report.js`. Import `test` from `tests/coverage/fixture.ts`, otherwise browser code is not counted.

## Releases

Merging to `main` deploys to `test-auth.potber.de`. Publishing a GitHub release with a `v*` tag deploys to `auth.potber.de`, so only do this when the maintainer asks for it. Before that, a PR updates the version in `package.json` and `CHANGELOG.md`.
