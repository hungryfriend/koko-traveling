Phase: 0 specification | Task: 0.2 | Branch: phase/0-spec-v2 | Spec: V2.2
Next: record remaining `koko` Worker facts (bindings, routes, Cron Triggers, compatibility date, deployment history, rollback/export), then Task 0.3 free-tier inventory and Task 0.4 owner MFA confirmation.

# Status

| Phase | Branch | State |
|---|---|---|
| 0 Specification and environment verification | `phase/0-spec-v2` | V2.2 docs and mobile reference applied; Task 0.1 not started; Task 0.2 in progress (`koko` confirmed as Worker on Free plan; bindings, routes and Cron pending) |
| 1 Scaffold and platform foundation | `phase/1-scaffold` | Not started |
| 2 Visual system and components | `phase/2-design-system` | Not started |
| 3 Event platform and owner console | `phase/3-event-platform` | Not started |
| 4 Hero, calendar interaction and motion | `phase/4-motion` | Not started |
| 5 Test, security and performance | `phase/5-test` | Not started |
| 6 Launch and operations | `phase/6-launch` | Not started |
| 7 Traditional Chinese (`zh-Hant`) | `phase/7-zh-tw` | After launch |
| 8 Services and price catalogue | `phase/8-services` | After launch; schema reserved |
| 9 Event-source research assistant | `phase/9-event-research` | Optional after launch; only if a genuinely free approach is verified |

## Current environment facts

- Owner-supplied endpoint: `https://koko.yoursmileistheremedy.workers.dev/`.
- Checked 21 December 2026: endpoint returned `Hello World!`.
- The supplied ZIP contains documents and visual mockups only. It does not contain a working Astro app, Worker source, database migrations, package manifest or lockfile.
- Owner dashboard check (22 December 2026): `koko` is a **Worker** (not a Pages project). The Cloudflare account is on the **Free** plan.
- Remaining to confirm for the `koko` Worker: bindings (for example `ASSETS`), variable and secret names, routes and custom domains, Cron Triggers, compatibility date, deployment history and method, rollback/export, and account limits.
- No deployment or Cloudflare setting change has been made.
- Spec updated to **V2.2** (22 December 2026): mobile reference `03-mobile-layout-reference.png`, `docs/MOBILE-DESIGN.md` and `mockups/v2-selected-design/MOBILE-REFERENCE-GUIDE.md` added. Desktop references 01 and 02 keep their roles.
- Visual decision confirmed: dark/black-jungle theme from reference 02 + desktop homepage content composition from reference 01. Mobile reference 03 added for Home, Events/Agenda, Event Detail and Menu; `docs/MOBILE-DESIGN.md` is the mobile authority. Earlier V2 wireframe previews are archived, not approved visual references.

## Phase gates

Update this file at the start and end of every task. Each pull request must include commands run, test output, screenshots where applicable, known gaps and rollback notes. The owner merges each phase after reviewing its evidence.
