# AGENTS.md: rules for AI in this project

<!-- HOW TO FILL THIS FILE
Write short, clear rules. AI reads this file before every task.
Replace every "Write here" line. Look at the assignment, Part 6, for examples.
Write rules about HOW to work. Do not write features here: features go in specs. -->

## 1. About the project
<!-- 2 or 3 lines: what is this app, and who uses it? -->
- A web app for a welfare ration desk in Karachi.
- Volunteers register families, manage stock, and give monthly ration; a supervisor reviews borderline cases.

## 2. Tech and folders
<!-- Which tools? Which folder holds what? -->
- Next.js (App Router) with TypeScript. Tests with Vitest.
- Business rules only in `lib/`. Pages, UI, and persistence (`localStorage`) only in `app/`.
- Tests in `*.test.ts` / `__tests__/`.

## 3. Commands
- Install: `npm install`
- Run the app: `npm run dev`, then open http://localhost:3000
- Run tests: `npm test`
- Check the build: `npm run build`

## 4. How we work
<!-- The order AI must follow. Example: read the spec first, one task at a time, stop after each task. -->
- Read `AGENTS.md`, `lib/ration-desk.ts`, and the feature’s spec, plan, and tasks first.
- Do one task at a time, then stop and wait for review.
- If a detail in `CLIENT-BRIEF.md` is missing or unclear, ask before guessing.


## 5. Code rules
<!-- Example: keep business rules in lib/ only. Small functions. Simple names. -->
- Keep all business rules in `lib/` only; `app/` must only call `lib/` and handle UI/storage.
- Small functions with clear, simple names; return `Result` (`{ ok: true, ... }` or `{ ok: false, error }`) instead of throwing or printing.
- Keep each `createRationDesk()` instance isolated—no shared/global mutable state.
- No new libraries without asking.

## 6. Testing rules
<!-- Example: every rule in the spec has a test. Never delete or skip a test to make it pass. -->
- Every acceptance criterion has a test named with its ID (e.g., `R1`, `R2`).
- Test both valid flows and invalid/no-op failures.
- Never delete, skip, or weaken a test to make it pass.

## 7. Git rules
<!-- Example: one branch per feature. Never push straight to main. Commit message style. -->
- One branch per feature (e.g., `feature/families`); never commit or push straight to `main`.
- Commit after every completed task using a short message (e.g., `feat: add family registration`).

## 8. Safety and data
<!-- Example: made-up data only. Never show a full CNIC. Ask before installing a package or deleting a file. -->
- Use only made-up names, CNICs, and phone numbers—never real people's details.
- Never show a full CNIC on screen or in logs; always format with `maskCnic()`.
- Ask before installing a package, deleting a file, or changing public contracts.

## 9. A task is done when
<!-- Your checklist. Example: tests pass, build passes, tasks.md ticked. -->
- `npm test` and `npm run build` pass with no errors.
- `lib/ration-desk.ts` contract names/types are intact.
- The task is ticked in `tasks.md` and committed on the feature branch.

## 10. Function names (do not change)
The lead's tests use these. They are written in `lib/ration-desk.ts`.
- Keep every name, input and output in `lib/ration-desk.ts`. Build the insides only.
- `lib/ration-desk.ts` holds the rules only. No React, no localStorage, no database code in it.
- If a change card adds a new input, add it to `lib/ration-desk.ts` and to this list.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
