# Koko Traveling — V2 project brief

**Version:** 2.1  
**Spec date:** 21 December 2026  
**Status:** Blueprint only. The supplied ZIP contains specifications and mockups, not the application source code.

## Product in one sentence

Koko Traveling is an event-first Bali and Indonesia discovery journal: people should immediately understand what is happening, when, and where; later it can also present the owner's travel services and prices, while all enquiries, booking arrangements and payments remain manual and outside the website.

## Current deployment reference

Owner-supplied URL: <https://koko.yoursmileistheremedy.workers.dev/>. It was checked during the V2 review on 21 December 2026 and returned `Hello World!`, not the supplied mockup. Treat it as an existing Cloudflare Worker endpoint to inspect, not as proof that the application or Static Assets are already configured. Do not overwrite or delete it until the owner confirms the Cloudflare account, Worker name, and whether it is safe to replace.

## Read order for every coding session

1. `AGENTS.md` — non-negotiable coding, security, product and design rules.
2. `STATUS.md` — current phase, task, branch and next action.
3. `docs/DECISIONS.md` — decisions already approved by the owner. Do not reopen them without asking.
4. `docs/UNVERIFIED.md` — current facts that must be checked before relying on them.
5. `docs/PHASE-PROMPTS.md` — agent workflow and phase prompt.
6. `docs/koko-master-plan.md` — read the global constraints and only the current phase.
7. Read `docs/koko-design.md`, `docs/DESIGN.md`, `docs/DATA-MODEL.md`, `docs/SECURITY.md` and `docs/DEPLOYMENT.md` when the current task points to them.

`docs/archive/v1/`, `mockups/v1-reference/` and `mockups/archive/v2-low-fidelity-wireframe/` are preserved for history only. They are **not active instructions**. In particular, the old scroll-lock gate, Pages deployment, password day-prefix, AI helper and old dashboard requirements are superseded by V2. The prior light/cream homepage concept is not the selected palette: use the two references in `mockups/v2-selected-design/` for their separate purposes.

## What is in this package

- Product and experience design, including the selected **Island Field Journal — Dark Edition** visual direction.
- Selected high-fidelity concept references: dark visual theme from reference 02, homepage content composition from reference 01.
- A revised full-stack architecture and phase plan.
- Event-first database and admin workflow specification.
- Authentication, RLS, backup, deployment, privacy and mainland-China testing requirements.
- Retired low-fidelity SVG wireframes retained under `mockups/archive/v2-low-fidelity-wireframe/` for history only. They are not approved visual references.
- Original V1 documents and mockups retained in an archive for comparison.

## Selected visual references (V2.1)

The owner selected a combination of two references. Use them only for their assigned role:

- `mockups/v2-selected-design/02-dark-visual-theme-reference.png` — **visual skin**: dark/black jungle palette, cinematic imagery, gold/brass accents, dark enamel controls and dark calendar surfaces.
- `mockups/v2-selected-design/01-content-layout-reference.png` — **content composition**: left headline, right featured-event card, functional date rail, category strip and “Up next” event cards. Do not copy its cream palette.
- `mockups/v2-selected-design/REFERENCE-GUIDE.md` — exact reconciliation rules.

All event names, dates, venues and prices displayed in those generated images are illustrative, not verified facts. The older SVG/PNG wireframes under `mockups/archive/v2-low-fidelity-wireframe/` are retired and must not be used as visual guidance.

## First action

Start Phase 0, Task 0.1 in `docs/koko-master-plan.md`. First inspect the Cloudflare account's existing Worker and deployment configuration without exposing secrets. Do not assume the current `workers.dev` endpoint is already configured for Static Assets. No application code should be built until the Phase 0 specification gate is accepted.
