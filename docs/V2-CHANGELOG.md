# V1 → V2 revision summary

**Date:** 21 December 2026

## Product changes

- Repositioned Koko Traveling from a personal travel blog to an event-first Bali/Indonesia discovery website.
- Promoted calendar, agenda, filters, event verification and event detail pages to the core product.
- Kept stories and videos as supporting editorial content.
- Reserved a later services and price catalogue; all enquiries/booking/payment arrangements remain manual and off-site.

## Visual and interaction changes

- Selected **Island Field Journal**: neo-skeuomorphic tactile UI + editorial brutalism + cartographic UI + analog instrument details + kinetic typography.
- Set a dark jungle / warm paper / terracotta / aged brass palette.
- Replaced the V1 plain/light look with a distinctive tactile editorial system.
- Removed the forced full-screen intro and scroll lock. Visitors see event information immediately.
- Kept cinematic motion as an optional, skippable experience.
- Removed the requirement for WebGL/3D dashboard widgets and auto-moving marquees.

## Architecture and security changes

- Replaced Cloudflare Pages as the default new deployment target with Cloudflare Workers Static Assets + a small Worker API/Cron handler.
- Kept Astro, TypeScript, React islands only where needed, Supabase and GitHub Actions.
- Added an explicit warning not to overwrite the owner's current `workers.dev` Worker before inspecting it.
- Replaced day-prefix password idea with strong password + mandatory Supabase TOTP MFA and AAL2 enforcement.
- Added detailed RLS/grant matrix, owner allowlist, storage policies and secret-handling requirements.
- Expanded database model for events, places, categories, sources, statuses, timezones, translations, verification and services.

## Operations and zero-cost corrections

- Confirmed Supabase Free has no automatic database backups and database backups do not include Storage object bytes.
- Corrected the paused-project restoration note to one year (current Supabase documentation).
- Removed artificial dual keepalive writes intended to defeat inactivity pausing.
- Added a practical database + Storage backup/restore policy and explicitly noted that GitHub artifacts are temporary, not a permanent archive.
- Made mainland-China accessibility a best-effort test under a strict $0 budget; no paid domain or China Network exception.
- Removed AI features as launch dependencies. Any future event-research automation remains draft-only and must be verified as genuinely free.


## V2.1 — Dark theme and content-layout reconciliation

**Date:** 21 December 2026

- Owner clarified that the preferred visual skin is the second, dark/black-jungle concept, while the preferred content composition is the first concept.
- Replaced the prior warm-paper-main-canvas direction with **Island Field Journal — Dark Edition**: near-black/night-jungle foundations, dark enamel cards, ivory typography, restrained brass/gold and cinematic Bali imagery.
- Preserved the first concept's homepage structure: large left headline, featured event panel, functional date rail, category strip and upcoming-event card row.
- Kept the main calendar and event listings central; added explicit dark-first calendar component guidance.
- Moved earlier low-fidelity SVG previews into `mockups/archive/v2-low-fidelity-wireframe/`; they are historical only and must not guide styling.
- Added two separate high-fidelity visual references with explicit responsibilities: visual skin versus content layout. All event names/dates shown are illustrative only.


## V2.2 — mobile reference design and responsive specification

**Date:** 22 December 2026

- Added `mockups/v2-selected-design/03-mobile-layout-reference.png`, a four-screen phone concept for Home, Events/Agenda, Event Detail and Menu.
- Added `docs/MOBILE-DESIGN.md` as the canonical mobile behavior, layout, accessibility and performance specification.
- Added `mockups/v2-selected-design/MOBILE-REFERENCE-GUIDE.md` to clarify how the mobile reference works with the selected desktop content and dark visual references.
- Updated `AGENTS.md`, README, design documents, phase prompts and master plan with mobile-specific implementation and screenshot gates.
- Made Agenda the explicit default mobile event view; added requirements for bottom navigation, safe areas, thumb-friendly date controls, filter sheets, Chinese text wrapping and mobile image art direction.
- The generated reference contains illustrative sample event facts only; it is not a flattened UI or source of production content.
