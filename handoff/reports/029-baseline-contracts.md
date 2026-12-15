# REPORT 029 — Baseline and shared contracts

**Status** DONE

**Branch / last commit** `task/029-baseline-contracts` / `main..HEAD` (single commit including this report)

## Verification

| Run            | Lint    | Typecheck | Tests passed / failed | Build   | Pack-all | Packed CLI |
| -------------- | ------- | --------- | --------------------- | ------- | -------- | ---------- |
| Main `d5e855f` | Pass 5s | Pass 6s   | 1084 / 0 in 3s        | Pass 2s | Pass     | Pass       |
| Task 029       | Pass 3s | Pass 4s   | 1110 / 0 in 120s      | Pass 2s | Pass     | Pass       |

Both packed runs passed repeated init, static and runtime checks, generated TypeScript,
personalized settings, host verification and byte-for-byte rollback.

## Files (6 created, 3 modified, 0 deleted)

- `docs/decisions/0027-two-agents-and-contracts.md`
- `handoff/reports/029-baseline-contracts.md`
- `packages/core/src/index.ts`
- `packages/core/src/interfaces/agent-adapter.ts`
- `packages/core/src/interfaces/provider-capabilities.ts`
- `packages/core/src/schemas/events.ts`
- `packages/core/test/contracts.test.ts`
- `scripts/check-deps-direction.test.ts`
- `scripts/deps-rules.ts`

## What I did

- Added 13 provider entries, cancellable agent contracts and an unwired v1 event envelope.
- Added 17 schema tests and 9 dependency tests. Proposed ADR-0027.
- Verified ESM and CommonJS exports through the existing `speeq/core` wildcard.
- Left the wizard, runtime, protocol and untracked planning files unchanged.

## Deviations from the brief

The standalone dependency checker sees package names only. Within scope, the repository
test enforces client `import type` syntax during verification. Standalone lint misses value imports.

## Decisions I had to make

- Used null for absent model settings and separate STT and TTS rows. Included Groq cloud STT.
- Reserved XAI_API_KEY, XAI_MODEL and XAI_BASE_URL. xAI remains untested.
- Restricted meta to an empty object until Phase 2. Tool execution returns a result, confirmation or error.

## Risks / unsure about

Two integration tests timed out on the first branch run. Both files passed in isolation
and the full rerun passed unchanged. Adapter coverage is offline. Live providers and microphones were not verified.

## Open questions

Should the standalone checker also invoke the client syntax rule when its file is in scope?
