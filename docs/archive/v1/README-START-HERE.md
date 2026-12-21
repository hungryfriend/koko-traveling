# Koko Traveling: start here

Personal Bali travel blog. English first, Simplified Chinese second. Free tiers only. One owner.
This folder is the starting repo. It holds documents only. No site code exists yet.

## Reading order for the coding agent

Read in this order, every new session:

1. `AGENTS.md` : rules. What is forbidden, what is required, where things live.
2. `STATUS.md` : first line says the current phase, task and branch. Start there.
3. `docs/DECISIONS.md` : 28 final decisions. Do not reopen them.
4. `docs/UNVERIFIED.md` : facts that are not yet confirmed. Empty until Task 0.2 fills it.
5. `docs/PHASE-PROMPTS.md` : the standard prompt, handoff rules, and a table per phase.
6. `docs/koko-master-plan.md` : read ONLY "Phase N" for the current phase, plus "Global Constraints" at the top. Do not read the whole file.

Read only when a task points to it:

- `docs/koko-design.md` : the full spec. Tasks cite section numbers like "design 9.1".
- `mockups/` : four PNG pictures of the intended look. Drawn in code, not photos.
- `docs/DESIGN.md` : palette and type choices (filled in Task 0.3).
- `docs/runbook.md` and `docs/OWNER-GUIDE.md` : filled in later phases.

Do NOT read: any old prompt or file from before this folder. They may contradict the plan.

## What is a stub?

A file that starts with `STUB:` exists only so the folder is complete. It says what the file will contain and which task fills it. Replace the whole stub when you do that task. Never leave a `STUB:` line in a finished file.

## Folders that do not exist yet

Created by the tasks, not by hand: `src/`, `functions/`, `supabase/`, `scripts/`, `hero/`, `public/`, `workers/`, `tests/`, `.github/workflows/`, `config/`. The tree is in `docs/koko-master-plan.md`, section "File Structure".

## First action

Open a new chat and paste the prompt in `docs/PHASE-PROMPTS.md` with `<N>` = 0 and branch `phase/0-spec`.
Task 0.1 Step 2 (copying the documents) is already done by this folder. Only write `scripts/check-docs.mjs`, run it, and commit.

## Owner to-do (not for the agent)

- Turn on 2FA for GitHub, Cloudflare and Supabase, then tell the agent in chat that it is done (no codes in chat).
- Put contact IDs (WhatsApp, WeChat, LINE, Telegram) in `src/config/site.ts` when the file exists. Never in chat.
- Decide the China test: who tests, yearly domain budget, pass rule. Fill `docs/china-test.md`.
- Final film: date and format (landscape 16:9, at least 1920 x 1080). Pick a music track from the licensed list.
- Keep the repo private. Merge each phase yourself, only after reading the gate evidence in the pull request.
