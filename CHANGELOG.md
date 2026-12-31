# Change Log

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](http://keepachangelog.com/).

## [1.9.1] - 2026-12-31

### Fixed

- If `potber-api` is not available, the login says so instead of blaming the password.
- Responses of `potber-api` are checked before they are used.
- Preview addresses with special characters in the subdomain are rejected.

### Chores

- All components use the Svelte 5 syntax.
- All code is linted and type-checked, including Svelte components.
- CI limits complexity, duplicated and dead code, requires a minimum test coverage and scans the code with CodeQL.
- Added `AGENTS.md`.

## [1.9.0] - 2026-12-28

### Changed

- Upgraded to SvelteKit 3 and Vite 8. This fixes the remaining known vulnerabilities.
- Failed logins respond with status 401 or 403 instead of 200.

### Chores

- Upgraded TypeScript, ESLint and the other development tools to their latest versions.

## [1.8.1] - 2026-12-27

### Fixed

- Users stay signed in when `potber-api` has a problem.
- Logins stop with an error after 30 seconds if `potber-api` does not respond.
- After signing in, users are always sent to the registered address of the client.
- Only the session durations offered by the login form are accepted.

### Chores

- Updated dependencies, which fixes most known vulnerabilities.
- The container image only contains the files needed to run the service.
- Dependabot is active again.

## [1.8.0] - 2026-12-27

### Added

- Security headers: pages only load their own content, cannot be embedded in other sites, and are always opened via HTTPS.
- Failed logins and rejected authorization requests are logged with a reason.

### Changed

- Logs are now written as JSON, one object per line. Query strings are no longer logged.
- The README explains that the access token contains the user's forum session.

### Fixed

- The login page no longer receives a separate copy of the forum session cookie. The access token has not changed.

### Chores

- Lint and tests run on Node 24, like the service itself.
- The tests cover the whole login, including the redirect to the client.

## [1.7.1] - 2026-12-27

### Fixed

- `redirect_uri` is validated exactly as it is used. Addresses that are encoded twice are rejected.
- The session duration "Ein Monat" lasts 30 days instead of 7.

### Chores

- Releases are deployed to Bunny Magic Containers.

## [1.7.0] - 2026-04-12

### Added

- Added support for preview deployments of `potber-client`.

## [1.6.0] - 2026-03-08

### Chores

- Move API to new Repository

## [1.5.0] - 2025-12-24

### Added

- Added `imgpot` as a client.

### Chores

- Maintenance.

## [1.4.0] - 2024-10-16

### Chores

- Images now support arm64.

## [1.3.0] - 2024-09-06

### Added

- Added `bbdb` as a client.

### Fixed

- Fixed a bug that would cause `expires_in` to be undefined in the token response.

## [1.2.1] - 2024-07-15

### Fixed

- Fixed an async statement that would sometimes break during tests.
- Fixed an issue where an invalid session would not be terminated.

### Chores

- Updated dependencies.

## [1.2.0] - 2024-04-28

### Added

- Login requests that are turned down by potber-api due to the user being locked permanently are now being displayed properly.

## [1.1.1] - 2024-04-05

### Added

- Added reference to [https://mods-mpe.de](https://mods-mpe.de) to the about page.

## [1.1.0] - 2024-03-11

### Added

- Implemented client-side tests with `playwright`.
- Dependabot can now merge non-major version changes automatically.
- Added `mpe` as a known client.

### Chores

- chore(deps-dev): bump vite from 5.0.10 to 5.1.6
- chore(deps-dev): bump @sveltejs/adapter-auto from 3.0.0 to 3.1.1
- chore(deps-dev): bump svelte-fa from 3.0.4 to 4.0.2
- chore(deps-dev): bump @sveltejs/kit from 2.0.1 to 2.5.3
- chore(deps-dev): bump @sveltejs/adapter-node from 2.0.0 to 5.0.1

## [1.0.1] - 2023-12-21

### Fixed

- Fixed environment variables not being adressed properly.

### Added

- Provided a `staging` build at https://test-auth.potber.de.

## [1.0.0] - 2023-12-19

Initial release.
