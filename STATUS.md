Phase: 1 scaffold and platform foundation | Task: 1.1 | Branch: phase/1-scaffold | Spec: V2.2
Next: inspect the existing repository contents and working tree, preserve all existing work, then establish lockfile, strict TypeScript, code quality scripts and lean CI.

# Status

| Phase | Branch | State |
|---|---|---|
| 0 Specification and environment verification | `phase/0-spec-v2` | Owner-approved partial deferral: existing Worker deployment inspection is postponed. Other free-tier/account security checks remain tracked and must be completed before launch. |
| 1 Scaffold and platform foundation | `phase/1-scaffold` | **Started by owner instruction on 22 December 2026.** Repository is `hungryfriend/koko-traveling` (private; created by Freebuff). Implementation state must be verified in that repository before editing. |
| 2 Visual system and components | `phase/2-design-system` | Not started |
| 3 Event platform and owner console | `phase/3-event-platform` | Not started |
| 4 Hero, calendar interaction and motion | `phase/4-motion` | Not started |
| 5 Test, security and performance | `phase/5-test` | Not started |
| 6 Launch and operations | `phase/6-launch` | Not started |
| 7 Traditional Chinese (`zh-Hant`) | `phase/7-zh-tw` | After launch |
| 8 Services and price catalogue | `phase/8-services` | After launch; schema reserved |
| 9 Event-source research assistant | `phase/9-event-research` | Optional after launch; only if a genuinely free approach is verified |

## Current environment facts (owner-confirmed 22 December 2026)

- GitHub repository: private `https://github.com/hungryfriend/koko-traveling`, created by Freebuff. Treat this repository as the source of truth. Do not create another repository. Inspect its files and working tree before making changes.
- Existing Cloudflare Worker: `koko` at `https://koko.yoursmileistheremedy.workers.dev/`. It is deployed. Owner elected to defer inspection of its deployment history/configuration and proceed with Phase 1. **Do not overwrite or deploy to this Worker during Phase 1.** Use a separate preview Worker named `koko-v2-preview` for the first deployment.
- The existing `koko` Worker dashboard previously showed no bindings. Owner later added/updated `SUPABASE_URL` and `SUPABASE_PUBLISHABLE_KEY` after creating the new Supabase project. Do not copy values or assume those settings are present on a separate preview Worker.
- Supabase: dedicated new project created directly on Supabase Free in Singapore (`ap-southeast-1`); database is empty. The project URL and publishable key were updated in the existing `koko` Worker. Never copy credential values into this repository.
- V2.2 source package is a blueprint and design package, not an application implementation. The repository may already contain Freebuff-generated files; inspect before scaffolding or replacing anything.
- Owner budget remains absolute US$0. Do not enable paid services, trials, paid plans or payment methods. Check GitHub Actions included allowance for this private repository before using frequent workflows.
- Visual decision confirmed: Island Field Journal — Dark Edition, combining dark visual reference 02 with desktop content composition reference 01 and mobile reference 03. `docs/MOBILE-DESIGN.md` is authoritative for mobile behavior.

## Phase 0 deferral boundary

The owner explicitly chose to defer the screenshot-based inspection of the existing Worker and start Phase 1. This is permission to scaffold and test locally, not permission to replace production. The deferred Worker inspection/replaceability decision must be completed before any production deployment. Remaining Phase 0 checks (free-tier quotas, owner MFA, backup capabilities and account security) remain tracked; document any unknowns in `docs/UNVERIFIED.md`.

## Phase gates

Update this file at the start and end of every task. Each pull request must include commands run, actual test output, screenshots where applicable, known gaps and rollback notes. The owner merges each phase after reviewing its evidence. Never merge to `main` or deploy to the existing `koko` Worker without explicit approval.
