# Koko Traveling — dark cinematic editorial design system

**Design direction:** Owner-approved on 21 December 2026  
**Working name:** Island Field Journal — Dark Edition  
**Reference rule:** use `mockups/v2-selected-design/02-dark-visual-theme-reference.png` for the visual skin, `01-content-layout-reference.png` for desktop homepage composition only, and `03-mobile-layout-reference.png` for phone screen composition. `docs/MOBILE-DESIGN.md` is the canonical mobile behavior specification.

## 1. Design thesis

Build a premium Bali-and-Indonesia event discovery experience that feels like a cinematic travel journal crossed with a finely made expedition instrument. The site should feel immersive, tactile and memorable, but the calendar and event facts must remain immediately legible and easy to use.

The selected combination is:

- **Visual theme from reference 02:** near-black / deep-jungle surfaces, rich cinematic photography, restrained gold/brass trim, luminous ivory typography, dark raised controls, and a dramatic night-jungle atmosphere.
- **Content composition from reference 01:** large headline on the left; featured-event card on the right; a compact date/timeline rail; an experience-category strip; and a row of upcoming event cards with image, date, location and category.
- **Product priority:** real events and calendar information first. Visual effects are a supporting layer, never the reason a visitor has to wait or work harder.

This is a dark-first system. Warm parchment is an occasional accent for a small paper slip, ticket edge or editorial note only. It is **not** the main page background and must not turn the site into the light/cream design shown in the content reference.

## 2. Design influences

1. **Dark neo-skeuomorphism:** tactile enamel controls, inset calendar tiles, restrained metal rims, physical pressed states and layered shadows.
2. **Cinematic editorial design:** full-bleed Bali photography, large expressive serif headlines, strong cropping and asymmetric composition.
3. **Cartographic UI:** topographic contour lines, locator marks, regional labels, route dots and compass details used as subtle framing.
4. **Analog instrument design:** brass compass, date rail, event stamps, small dials and segmented controls.
5. **Kinetic typography:** concise title reveals, active-date movement, subtle image transitions and meaningful state feedback.

Avoid generic SaaS dashboards, purple/blue gradients, excessive glassmorphism, soft neumorphism everywhere, huge blurred shadows, gratuitous 3D, oversized decorative maps, and continuous motion that competes with event discovery.

## 3. Colour tokens — dark-first

These are initial design tokens. They are not proof of WCAG contrast; Phase 2 must measure and adjust every text/control pairing.

| Token | Hex | Role |
|---|---|---|
| `--night-990` | `#050A08` | Deepest background / footer |
| `--night-950` | `#09110E` | Main page background |
| `--night-900` | `#0D1914` | Hero and primary surface |
| `--jungle-850` | `#12251D` | Main raised panel |
| `--jungle-800` | `#183328` | Secondary panel / selected control |
| `--jungle-700` | `#244637` | Hover / active surface |
| `--gold-500` | `#D6AD62` | Main brass-gold accent, icons and trim |
| `--gold-300` | `#E9CC8D` | Brighter highlight / focus accent |
| `--copper-500` | `#C56F45` | Rare warm action/status accent |
| `--ivory-100` | `#F4EEDF` | Main text on dark surfaces |
| `--ivory-300` | `#D5CEBE` | Secondary text on dark surfaces |
| `--muted-400` | `#A6AA9D` | Tertiary metadata; test contrast before use |
| `--line-dark` | `#34473C` | Dark-surface separators |
| `--paper-accent` | `#D8C49A` | Small ticket/paper details only; never main canvas |
| `--ink-on-paper` | `#1C241E` | Text on the limited paper accent |

Rules:

- At least 80–90% of the main public interface should read as dark: night, deep jungle, dark imagery or dark enamel. Do not create a large cream page canvas.
- Use gold as a controlled accent, not as paragraph text. Large gold headings may be decorative; body copy remains ivory.
- Copper/terracotta is a secondary signal for selected actions or special status, not a second competing primary colour.
- Keep status meaning explicit with text; never rely on gold/green/red alone.
- Validate WCAG 2.2 AA contrast for normal text, large text, controls, focus rings and disabled states. Adjust tokens where required and record final values in CSS. **Phase 2 final values (24 Dec 2026):** `--muted-400` is `#B0B4A7` (4.95:1 on `--jungle-700`); copper text is limited to night surfaces and copper buttons use `--night-990` text; focus ring is `--gold-300` with a 3 px offset; disabled controls use `--muted-400` text plus a dashed border and no shadow; status tokens are in `src/styles/tokens.css` and measured by `tests/unit/design-tokens.test.ts`.

## 4. Material language

- **Night enamel:** primary card/control surface; near-black green with a subtle top highlight, thin inner edge and a clear pressed state.
- **Brushed brass:** very fine outlines, compass rings, separators, small icon bezels and selected-date markers. Avoid thick gold borders around every card.
- **Dark stone / carved texture:** optional low-opacity texture in isolated decorative surfaces. Do not texture paragraphs or calendar labels.
- **Cinematic glass:** allowed only as a dark, high-opacity overlay over photography when text needs separation. It must not look like a generic translucent SaaS card and must remain readable without backdrop-filter.
- **Parchment / ticket stock:** a small accent only: event date stub, tiny label or one torn-edge detail. The feature-event panel and main event cards remain dark.
- **Topographic engraving:** subtle contour lines and coordinate ticks in borders or backgrounds. They must not imply a real route, altitude or measured map unless backed by data.
- **Photography:** rich, atmospheric, recognizably Bali/Indonesia imagery. Use owner-owned, licensed or organizer-approved media. Dark overlays are permitted for legibility, but do not crush the photograph into an unreadable black mass.

## 5. Typography

- **Display/headlines:** Fraunces (self-hosted, OFL) or a refined system serif fallback. Use large editorial scale and controlled line breaks.
- **Body/UI:** Manrope (self-hosted, OFL) or a system sans-serif fallback.
- **Dates/coordinates/compact metadata:** IBM Plex Mono (self-hosted, OFL) or a system monospace fallback.
- Chinese fallback: system CJK sans/serif stack. Ensure long Simplified Chinese strings and mixed Latin/CJK content wrap cleanly.
- Do not call Google Fonts at runtime. Include font license files and preload only the fonts used above the fold.
- Do not use script fonts for functional content. A small brand sign-off may use a locally available display accent if legible.

## 6. Homepage composition — preserve reference 01 content

Use reference 01 for information order and relative composition, but recolour/restyle every component using reference 02.

### Header

- Transparent or near-black overlay header above the hero; after scroll, become a solid `--night-950` navigation surface.
- Brand at left; primary links for Events, Discover, Stories and About; Services may appear only when enabled with real content.
- Search and language selector at right. Avoid a crowded nav; collapse accessibly on phone.

### Main hero

- Full-width cinematic Bali/Indonesia image or still frame with layered dark gradient for text legibility.
- Left: small eyebrow `YOUR ISLAND EVENT DISCOVERY`, large headline `Bali, happening now.` and one concise supporting line. Primary action opens the event finder/calendar.
- Right: featured-event panel with thumbnail, event title, date/time, venue, category, verification/source indicator and a clear event-detail action. The panel is dark enamel with fine brass details; do not render it as a large cream paper card.
- Far right or within the featured module: a compact upcoming-date rail showing a few meaningful dates. Each date is an actual control linked to the calendar/agenda, not a decorative fake timeline.
- The featured event and date rail must not cover key faces/subjects in the hero image or obscure the headline.
- The hero must show a useful event even when animation is disabled or imagery fails. All key text is HTML, not baked into the image.

### Experience-category strip

- Place immediately below or overlapping the lower edge of the hero, as in reference 01.
- Use dark raised enamel buttons with restrained gold iconography and visible text labels: Culture, Music, Food, Art, Nature, Sports, Community/Family where appropriate.
- Make the strip horizontally scrollable on small phones with keyboard support and visible focus. Do not force a carousel when a simple wrap/grid is clearer.

### “Up next” event row

- Show 3 curated upcoming event cards on wide desktop; fewer cards on tablet/phone with a clear “View all events” link.
- Each card includes real event image/thumbnail, date tile, title, area/venue, category and verified status where appropriate.
- Use dark raised surfaces and ivory text, with thin brass or jungle separators. The event image should remain the strongest visual element.
- The cards must be useful without hover. The entire card may link to its detail page, but provide visible action affordance and accessible focus.

### Home page after the first viewport

1. Featured / Up Next event row.
2. Calendar and agenda preview with an obvious “View full calendar” action.
3. Explore Bali / Indonesia region or map teaser (only if data is accurate).
4. Latest stories and videos.
5. About/contact and, when enabled later, services/prices.

The homepage is editorial and event-first. Do not let stories, a generic destination pitch or service sales displace event discovery.

## 7. Event finder and calendar visual language

- The calendar page uses the same dark-first background and raised dark panels. No full-page parchment calendar.
- Month header uses high-contrast ivory; navigation arrows have tactile controls and clear labels.
- Day cells are dark enamel tiles. Today has a subtle inset/brass marker; selected day has a strong gold outline/fill treatment with accessible text contrast; event days show a dot/count plus an accessible event-count label.
- Selected-day and event-list panels stay dark. Optional small paper date stubs can distinguish event cards but must not dominate the surface.
- Provide Calendar, Agenda and optional Map views. Agenda is the default on phone and remains usable without animation.
- Filters are tactile segmented controls: date range, geography (Bali / Indonesia / region), category and price.
- Status labels such as Postponed, Cancelled, Sold out and Completed must include text and a distinguishable non-colour marker.

## 8. Interactive component language

- **Buttons:** dark raised enamel, thin brass edge or icon detail; visible hover, focus and pressed states. Pressed state moves 1–2 px and loses a little shadow.
- **Selected controls:** visibly selected without colour alone; use border, icon/shape or text state.
- **Event cards:** tactile but restrained; title/date/venue readable immediately. No essential information hidden behind hover.
- **Date rail:** a functional quick navigation control into the real event calendar/agenda.
- **Compass and map details:** decorative until connected to accurate location data.
- **Search and language selectors:** keyboard-operable and usable on touch; no tiny icon-only target.
- Touch targets: 44×44 px minimum; 48 px preferred for calendar dates on phone.

## 9. Motion language

- Micro-interaction feedback: 120–220 ms.
- Panel/section transitions: 220–420 ms, restrained easing, minimal overshoot.
- Hero image: optional slow pan/parallax of low amplitude; use a still first and do not delay event content.
- Featured event change: short crossfade/slide only after an explicit user action or a content/date change. Never auto-rotate every few seconds.
- Date rail and calendar: subtle active-date movement; announce changed date/month to assistive technology and preserve focus.
- Category filter: update events with a small state transition; do not animate every result card in a long stagger.
- Decorative gold glints/compass motion must be rare and slow. Do not create a perpetual animation loop when not visible.
- The optional cinematic intro can be 6–10 seconds and user-initiated. It is never a gate.
- Respect `prefers-reduced-motion`, Save-Data, hidden tabs and low-power devices. Disable parallax/ambient movement under reduced motion while preserving all content and state.

## 10. Responsive behavior

Mobile is an art-directed layout, not a scaled-down desktop. The canonical screen-by-screen requirements are in `docs/MOBILE-DESIGN.md`; the phone composition reference is `mockups/v2-selected-design/03-mobile-layout-reference.png`.

- **Phone ≤600 px:** compact header and labelled bottom navigation; stack the headline, CTA and featured event; use a functional horizontal date strip; category controls scroll horizontally; “Up next” becomes a vertical agenda; Events defaults to Agenda; calendar uses a compact seven-day grid only when date targets remain touchable, with selected-day events below. Event detail and menu follow the mobile spec.
- **Tablet 601–1024 px:** hero may use two stacked zones or a controlled split; retain the event-first hierarchy; show two event cards per row where comfortable; do not force desktop navigation below its usable width.
- **Desktop >1024 px:** preserve the asymmetric hero: headline left, featured-event module right, compact date rail; category strip below; three-card “Up next” row.
- **All breakpoints:** no horizontal page overflow; respect safe areas, dynamic viewport and on-screen keyboards; never let sticky/bottom navigation obscure the final content/action.
- Validate 360, 375, 390, 414, 430, 820, 1024, 1280 and 1920 px plus phone landscape 844×390. Capture key mobile route screenshots at 360, 390 and 430 px.

## 11. Asset and content rules

- Prefer owner-shot Bali photography, organizer-approved event artwork, properly licensed photographs and original maps.
- Keep asset focal points clear of headline and feature panel. Define object-position per breakpoint when needed.
- Use responsive AVIF/WebP with fallback; size/crop art direction for desktop and mobile. Provide useful alt text and attribution/license records.
- Never bake event dates, titles, translated text or status into the background image.
- The three selected design reference images are concept art only. Any event names, dates, prices, venues and labels depicted in them are fictional/illustrative and must never be seeded as real events. The mobile image is a composition reference, not a flattened UI asset.
- The prior cream wireframe previews in `mockups/archive/v2-low-fidelity-wireframe/` are retired. Do not use them as visual direction or pixel reference.

## 12. Quality checks

- WCAG 2.2 AA contrast for every text/control/state pairing on dark surfaces and small paper accents.
- Focus rings visible on photography, dark cards, buttons and date tiles.
- No layout shift when hero media, images or fonts load.
- No text baked into image assets; content remains selectable and translatable.
- Verify long titles, Chinese text, event dates and multi-line metadata at 360 px.
- Test with all motion disabled; event discovery, hero facts, category filters and calendar must remain fully usable.
- Check dark surfaces on low-quality phone displays and in bright daylight; do not rely on subtle low-contrast differences alone.
