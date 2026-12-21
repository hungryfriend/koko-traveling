# Phase prompts and handoff (for Freebuff and any other free agent)

Goal: any fresh chat can pick up the build with no memory of earlier chats. The state lives in git and `STATUS.md`, never in chat.

## Fork or new chat?

- A **chat fork** copies the conversation so far and continues from it. It keeps the old context, so it fills up fast and can carry old mistakes. How Freebuff handles a fork is UNVERIFIED (no official doc found on 19 Dec).
- Rule: **one new chat per phase**. Do not fork from a finished phase. Fork only inside a phase, to try something risky; delete the fork if it fails.
- Switching model or hitting the 5 hour limit in the middle of a phase: open a new chat and paste the Phase prompt below. Do not rely on the old chat.

## Handoff rules (every agent, every session)

1. Before stopping (limit near, task done, or about to switch model): commit what works with a one-line message; update the first line of `STATUS.md` (`Phase | Task | Branch`); under it add a `Next:` line with the one next step and a `Blocked:` line if something is stuck.
2. Never leave half a task uncommitted. If a task is too big for the time left, stop at the last finished step and write which step number is next.
3. Never start a task that is not in the current phase of `docs/koko-master-plan.md`.
4. Never merge to `main`. When the last task passes, write the gate evidence in the pull request and stop. The owner merges.
5. If something in the plan is wrong or unclear, write it in `STATUS.md` under `Blocked:` and stop. Do not guess on login, secrets or deletion.
6. Never paste a key or a secret into chat. Ask the owner to set it in Cloudflare, GitHub or Supabase settings.

## The prompt (replace `<N>` and `<branch>`; paste into a new chat)

```
You are building Koko Traveling. Read, in this order: AGENTS.md, STATUS.md, docs/DECISIONS.md, docs/UNVERIFIED.md.
Then read only "Phase <N>" in docs/koko-master-plan.md and the Global Constraints at its top.
Check out branch <branch> (create it from main if it does not exist).
Work through the tasks of Phase <N> in order, one step at a time: test first, see it fail, implement, see it pass, commit.
Update the first line of STATUS.md at the start and end of every task.
Stop at the Phase <N> gate. Show the gate evidence. Do not merge. Do not start Phase <N+1>.
If you must stop early, follow the handoff rules in docs/PHASE-PROMPTS.md.
```

## Per phase

| Phase | Branch | Tasks | Gate (short) | Model strength | Watch out |
| :--- | :--- | :--- | :--- | :--- | :--- |
| 0 Spec | `phase/0-spec` | 0.1 to 0.3 | Owner approves decisions and palette; owner confirms 2FA | Any | No code. Palette is the owner's pick. |
| 1 Scaffold | `phase/1-scaffold` | 1.1 to 1.6 | Empty site live on preview; CI green; RLS tests pass; keepalive ran once; prod build fails while the stand-in exists | Mid or strong | RLS and headers must be tested, not assumed. Heartbeat has two schedules. |
| 2 Design system | `phase/2-design-system` | 2.1 to 2.3 | `/styleguide` at all widths, both languages; contrast green | Any | No hard-coded colours. No `backdrop-filter` on the public site. |
| 3 Build | `phase/3-build` | 3.1 to 3.12 | Lighthouse mobile 90+ perf, 100 SEO and accessibility; admin works by keyboard and at 390 px | **Strong** for 3.7 (login), 3.8 (AI helper), 3.12 (integrity) | Split into three sessions: 3.1 to 3.6 (public), 3.7 to 3.9 and 3.10 to 3.12 (admin). Secrets never in git or chat. |
| 4 Motion | `phase/4-motion` | 4.1 to 4.7 | 30 fps on a mid phone, hero JS under 60 KB gzipped, LCP under 2.5 s, reduced-motion check | **Strong** for 4.1 (frame engine) and 4.2 (gate, scroll lock) | Canvas frames, not `video.currentTime`. One large moving block at a time. |
| 5 Test | `phase/5-test` | 5.1 to 5.2 | Audit with no open high item; owner real-device check | Strong, and a **different** model or agent than the builder | The reviewer must not be the author. Use the cleanup-audit prompt. |
| 6 Deploy | `phase/6-deploy` | 6.1 to 6.2 | Live passes Phase 5 checks; owner publishes one real story alone; backup restored once | Mid | China test must not be `PENDING`. Real contact IDs go in `src/config/site.ts`, never in chat. |
| 7 zh-TW | `phase/7-zh-tw` | see plan, After launch | see plan | Mid | After launch only. |
| 8 AI discovery | `phase/8-ai-discovery` | see plan, After launch | see plan | Mid | Never auto-publish. Skip blocked sources. |
| 9 Change request | `phase/9-change-request` | see plan, After launch | see plan | Strong | Branch, preview, owner merge. No live code editor. |

A phase may take several chats. Each new chat uses the same prompt; `STATUS.md` says where to continue.

## Owner checklist per phase

- Before: previous phase merged, `STATUS.md` says the new phase.
- During: read the pull request, not the chat.
- After: check the gate evidence yourself (screens, numbers), then merge.
