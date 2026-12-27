# Agent-Ready Assessment: potber-auth

Assessed on 2026-12-27 at v1.7.1 (`487f78f`). This is a baseline; later changes are not reflected here.

## Overall score: 53/100 (Agent-Supervised)

The code is small and easy to navigate, but most mistakes would pass the automated checks, so changes need careful review. Scores are judgements against the `codebase-readiness` scoring guide. The evidence below was measured.

| Dimension                 | Weight | Score  | Weighted   |
| ------------------------- | ------ | ------ | ---------- |
| Type Safety               | 20%    | 45/100 | 9.0        |
| Test Foundation           | 15%    | 32/100 | 4.8        |
| Documentation & Context   | 15%    | 35/100 | 5.3        |
| Code Clarity              | 15%    | 80/100 | 12.0       |
| Architecture Clarity      | 15%    | 70/100 | 10.5       |
| Feedback Loops            | 10%    | 55/100 | 5.5        |
| Consistency & Conventions | 5%     | 62/100 | 3.1        |
| Change Safety             | 5%     | 58/100 | 2.9        |
| **Total**                 | 100%   |        | **53/100** |

## Codebase Snapshot: potber-auth

- **Primary language/framework**: TypeScript, SvelteKit 2
- **Language tier**: statically-typed (`strict: true`, but Svelte components are not checked)
- **Commit count**: 300
- **Contributors**: 9
- **Source files**: 23 (1,057 lines)
- **Test files**: 3 (ratio: 13%)
- **CI/CD**: GitHub Actions
- **Agent instructions**: absent
- **Domain context**: absent, no ADRs
- **Linting config**: ESLint, Prettier
- **Quality gates**: L0 -- no complexity, duplication, or dead-code tooling detected
- **README**: present, 154 lines

## Quality Gate Maturity: L0

**Quality gates**: L0 -- no complexity, duplication, or dead-code tooling detected

Nothing stops a change from adding complexity, duplication or dead code. There is little of it today, so strict limits would be easy to introduce.

## Critical Findings

### Test Foundation: 32

- 17 Playwright tests run against the production build, with the API mocked by MSW. All pass in about 6 seconds.
- Only 2 of 12 deliberately introduced faults were noticed. A redirect to the wrong site, a missing redirect, a script-readable cookie and a broken sign-out all went unnoticed.
- The mocked token was not a valid JWT. The page crashed before redirecting, and the login test still passed.
- There is no coverage measurement.

### Documentation & Context: 35

- The README explains client integration and local setup well.
- There is no `AGENTS.md`, architecture overview or decision record.
- The README calls the accessible data "not sensitive", but the token contains the user's forum session.

## Other Findings

**Type Safety: 45**

- `strict` is on, and `svelte-check` runs in CI.
- `checkJs` is off and none of the 9 Svelte components use `lang="ts"`, so their scripts are not type-checked. Turning the check on reports 10 errors in `src`: 8 about icon types and 2 in the login page state.
- Responses from potber-api are not validated at runtime.

**Code Clarity: 80**

- The longest source file has 163 lines, and the highest function complexity is 9.
- `jscpd` finds no duplicated code. `src/lib/index.js` is unused.
- The guide caps this score at 80 without complexity and duplication gates.

**Architecture Clarity: 70**

- Routes, features, components and configuration are clearly separated.
- Security-relevant logic, such as redirect address matching, sits in a general `utils` folder.

**Feedback Loops: 55**

- PR checks take under a minute, with npm caching and parallel lint and test jobs.
- CI uses Node 20, while `.nvmrc` and the container use Node 24.
- There are no pre-commit hooks or coverage reports. Dependabot, secret scanning and CodeQL are off.

**Consistency & Conventions: 62**

- Prettier and ESLint both run in CI.
- ESLint does not check any TypeScript file.

**Change Safety: 58**

- `main` requires a PR, but no passing checks. Deployments do wait for lint and tests.
- Modules are loosely coupled. Dependency files account for most changes.

## Verification Cost Profile

| Signal                                     | Status |
| ------------------------------------------ | ------ |
| Tests run in under 10 minutes              | ✓      |
| Security scanning automated                | ✗      |
| Property-based tests                       | ✗      |
| Reproducible test state                    | ✓      |
| Coverage reported on PRs                   | ✗      |
| Structural debt gate blocks new debt (L3+) | ✗      |

**Verification bottleneck:** the tests do not notice most faults in the login flow.

## Improvement Roadmap

### Quick wins

1. Test the login flow through to the redirect, including the cookie, sign-out and address matching.
2. Run CI on Node 24.
3. Require passing checks on `main`.
4. Re-enable Dependabot, and turn on secret scanning and CodeQL.
5. Correct the README and add `AGENTS.md`.

### High-value investments

1. Extend ESLint and type checking to all TypeScript and Svelte code.
2. Validate potber-api responses at runtime.
3. Measure coverage and set a minimum.
4. Add complexity, duplication and dead-code gates.
