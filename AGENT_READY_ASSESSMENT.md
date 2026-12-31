# Agent-Ready Assessment: potber-auth

Assessed on 2026-12-31 at `b033ea9`, after v1.9.0. The first assessment was made at v1.7.1.

## Overall score: 77/100 (Agent-Assisted), up from 53

Most mistakes in the login are now caught automatically. Changes still need a review by a person. Scores are judgements against the `codebase-readiness` scoring guide. The evidence below was measured.

| Dimension                 | Weight | v1.7.1 | Now        | Weighted   |
| ------------------------- | ------ | ------ | ---------- | ---------- |
| Type Safety               | 20%    | 45     | 86         | 17.2       |
| Test Foundation           | 15%    | 32     | 76         | 11.4       |
| Documentation & Context   | 15%    | 35     | 62         | 9.3        |
| Code Clarity              | 15%    | 80     | 80         | 12.0       |
| Architecture Clarity      | 15%    | 70     | 72         | 10.8       |
| Feedback Loops            | 10%    | 55     | 88         | 8.8        |
| Consistency & Conventions | 5%     | 62     | 86         | 4.3        |
| Change Safety             | 5%     | 58     | 72         | 3.6        |
| **Total**                 | 100%   | **53** | **77/100** | **77/100** |

## Codebase Snapshot: potber-auth

- **Primary language/framework**: TypeScript, SvelteKit 3
- **Language tier**: statically-typed (`strict: true`, including Svelte components)
- **Commit count**: 326
- **Contributors**: 9
- **Source files**: 24 (1,243 lines)
- **Test files**: 8 (ratio: 33%)
- **CI/CD**: GitHub Actions
- **Agent instructions**: `AGENTS.md`, 53 lines
- **Domain context**: absent, no ADRs
- **Linting config**: ESLint, Prettier
- **Quality gates**: L2 -- CI runs structural checks (complexity duplication dead-code) against fixed thresholds; no baseline or merge-base comparison
- **README**: present, 157 lines

## Quality Gate Maturity: L2

**Quality gates**: L2 -- CI runs structural checks (complexity duplication dead-code) against fixed thresholds; no baseline or merge-base comparison

A baseline would only help if there were old problems to tolerate. There are none, so the fixed limits are enough here.

## Evidence

### Test Foundation: 32 → 76

- 82 tests cover the login up to the redirect, including the cookie, sign-out, logs and security headers.
- **All 12 faults of the first assessment are caught, up from 2.** 15 of 16 new faults are caught as well. The missed one: the login button can be used again while a login is running.
- In CI, 95 % of the lines and 88 % of the branches are covered. The minimums are 92 % and 84 %.
- There are no property-based or mutation tests.

### Type Safety: 45 → 86

- TypeScript files and Svelte components are type-checked and linted. There is no `any`, and the only ignored type error is in a test.
- The responses of potber-api are validated at runtime.

### Documentation & Context: 35 → 62

- `AGENTS.md` describes the login, security rules, pitfalls and releases.
- Decisions, such as staying with the implicit flow, are not recorded with their reasons in one place.

### Code Clarity: 80

- The longest source file has 156 lines. There is no duplicated or dead code, and the complexity is limited to 10 per function.
- The guide caps this score at 80 without a baseline (L3).

### Architecture Clarity: 70 → 72

- The structure is clear, and the API schemas have their own folder.
- Redirect address matching, the most security-relevant code, is still in the general `utils` folder.

### Feedback Loops: 55 → 88

- PR checks usually take about a minute and run on Node 24, like production.
- CodeQL, Dependabot and secret scanning are on. There are no open alerts.
- A hook checks formatting, lint, types and dead code before each commit.

### Consistency & Conventions: 62 → 86

- Formatting and lint are enforced for all code. Svelte warnings fail the type check.

### Change Safety: 58 → 72

- `main` requires passing `lint`, `test`, `quality`, `image` and `analyze` checks.
- PRs do not have to be up to date with `main`, so two PRs that pass on their own can still break each other.
- There are no feature flags. A problem is rolled back by deploying an older release.

## Verification Cost Profile

| Signal                                     | v1.7.1 | Now    |
| ------------------------------------------ | ------ | ------ |
| Tests run in under 10 minutes              | ✓      | ✓      |
| Security scanning automated                | ✗      | ✓      |
| Property-based tests                       | ✗      | ✗      |
| Reproducible test state                    | ✓      | ✓      |
| Coverage reported on PRs                   | ✗      | CI log |
| Structural debt gate blocks new debt (L3+) | ✗      | L2     |

**Verification bottleneck:** a successful login with a real forum account can only be tested by hand on staging.

## Next steps

1. Require PRs to be up to date with `main` before merging.
2. Test that the login button is blocked while a login is running.
3. Record the main decisions: the implicit flow, the forum cookie in the token, and the strict session cookie.
4. Move the redirect address matching out of `utils`.
5. Limit login attempts, together with potber-api.
