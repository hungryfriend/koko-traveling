Phase: 0 specification | Task: 0.2 | Branch: phase/0-spec-v2
Next: owner confirms whether the `koko` entry in Workers & Pages is a Worker or a Pages project, and records its bindings, routes, Cron Triggers, compatibility date and deployment method.

# Status

| Phase | Branch | State |
|---|---|---|
| 0 Specification and environment verification | `phase/0-spec-v2` | Docs imported to repo; Task 0.1 not started; Task 0.2 in progress (`koko` entry confirmed in dashboard; type, bindings and Cron pending) |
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
- Dashboard check (owner, 21 December 2026): **Workers & Pages contains an entry named `koko`**. Whether it is a Worker or a Pages project, and its bindings, routes, Cron Triggers, compatibility date, script source and deployment method, are still to be confirmed by the owner.
- Read-only endpoint check (21 December 2026, 08:57 GMT): `GET https://koko.yoursmileistheremedy.workers.dev/` returned HTTP 200, `Content-Type: text/plain;charset=UTF-8`, 12 bytes, body `Hello World!`, `Server: cloudflare`, `CF-RAY: ...-SIN`. No asset or API headers seen. This matches the default Worker template, but it is not proof of the product type.
- No deployment or Cloudflare setting change has been made.
- Visual decision confirmed: dark/black-jungle theme from reference 02 + homepage content composition from reference 01. Earlier V2 wireframe previews are archived, not approved visual references.

## Phase gates

Update this file at the start and end of every task. Each pull request must include commands run, test output, screenshots where applicable, known gaps and rollback notes. The owner merges each phase after reviewing its evidence.
