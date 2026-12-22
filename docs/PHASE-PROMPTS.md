# Coding-agent prompts and handoff rules (V2.2)

## Handoff rules

1. Start every session by reading `AGENTS.md`, `STATUS.md`, `docs/DECISIONS.md`, `docs/UNVERIFIED.md` and the current phase in `docs/koko-master-plan.md`.
2. Work only on the current task and branch. Do not move to the next phase without the phase gate.
3. At task start and end, update `STATUS.md`. Before stopping, commit finished work and record the next exact step and any blocker.
4. Do not leave half-finished tasks in an uncommitted state. If time is short, stop at the last tested point.
5. Never merge to `main`; submit a pull request with gate evidence. The owner merges.
6. Never ask for, print or paste secrets. Tell the owner which settings screen needs a value; never ask them to send it in chat.
7. If platform docs, free-tier limits or account behavior are unclear, add a dated row to `docs/UNVERIFIED.md` and stop before making a costly or destructive assumption.
8. Do not read `docs/archive/v1/` as an active spec. If an archived file conflicts with V2, V2 wins.

## Standard phase prompt

Copy this prompt into a fresh coding session and replace `<N>` and `<branch>`:

```text
You are implementing Koko Traveling V2.2. Read AGENTS.md, STATUS.md, docs/DECISIONS.md, docs/UNVERIFIED.md, and the Global Constraints plus Phase <N> in docs/koko-master-plan.md. Read any linked design/data/security/deployment docs for the current task. For frontend/responsive work, always read `docs/DESIGN.md`, `docs/koko-design.md` and `docs/MOBILE-DESIGN.md` and inspect all three selected design references.

Check that the working tree is clean and use branch <branch>. Work only on Phase <N>, one task at a time. For each task: understand requirements, write or update a failing test, implement, run the exact test, inspect the diff, update STATUS.md and commit. Do not claim tests passed unless you ran them and saw the result.

The product is event-first. Keep the Island Field Journal — Dark Edition design direction. Use `mockups/v2-selected-design/02-dark-visual-theme-reference.png` for dark styling, `01-content-layout-reference.png` for desktop homepage content composition only, and `03-mobile-layout-reference.png` for mobile screen composition. Follow `docs/MOBILE-DESIGN.md` for responsive behavior and acceptance criteria; do not copy the cream palette from the desktop content reference. Keep all launch costs at US$0. Do not add booking, payment, visitor accounts, AI auto-publishing, paid APIs, paid domains or paid plans. Do not expose secrets. Do not deploy over the existing Worker until the Phase 0 inspection and owner approval are complete.

Stop at the Phase <N> gate. Provide evidence, known gaps and rollback notes. Do not merge and do not start the next phase. If blocked, write the exact blocker and stop safely.
```

## Phase guide

| Phase | Branch | Focus | Gate evidence | Model/reviewer note |
|---|---|---|---|---|
| 0 | `phase/0-spec-v2` | Docs, inspect existing Worker, verify free limits, owner MFA | Approved decisions, environment inventory, dated verification table | No code beyond doc checks |
| 1 | `phase/1-scaffold` | Astro static, Worker Static Assets/API, Supabase/RLS, CI, backup baseline | Safe preview, health endpoint, RLS tests, backup/restore | Strong reviewer for architecture/security |
| 2 | `phase/2-design-system` | Island Field Journal — Dark Edition tokens/components/styleguide plus phone screen variants | Contrast, desktop + mobile screenshots, owner sign-off | Visual QA required |
| 3 | `phase/3-event-platform` | Event data, calendar/agenda, admin, stories/videos/contact | Real event CRUD and verification, RLS and i18n tests | Strong model for auth/RLS |
| 4 | `phase/4-motion` | Dynamic hero, optional intro, calendar motion | Performance, reduced motion, no event obstruction | Strong model for frame cache only if needed |
| 5 | `phase/5-test` | Accessibility, security, resilience, desktop/mobile device testing, independent review | No open high issue, restore and real-device checks | Reviewer must differ from builder |
| 6 | `phase/6-launch` | China test, production, rollback, owner guide | Owner operates live site unaided; rollback/restore | Owner approves final deploy |
| 7 | `phase/7-zh-tw` | Traditional Chinese | Language and route QA | After launch |
| 8 | `phase/8-services` | Manual services/price catalogue | Accurate content and clear no-booking UX | After owner supplies real prices |
| 9 | `phase/9-event-research` | Optional event source research assistant | Source rights, zero-cost verification and human approval | Skip if free/terms unclear |

## Tooling conditions

- Run `npm ci` only after `package.json` and a valid lockfile exist.
- If the agent platform has a named planning/subagent skill, it may be used. If not, follow this task/test/commit workflow. Do not make a specific external skill mandatory.
- Prefer official platform CLI/documentation; record tool versions.
- A coding agent may create code, tests and a pull request, but may not merge or deploy to production without the owner's approval.
