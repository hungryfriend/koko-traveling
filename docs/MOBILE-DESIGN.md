# Koko Traveling — mobile design and responsive behavior

**Version:** V2.2  
**Approved visual direction:** Island Field Journal — Dark Edition  
**Reference image:** `../mockups/v2-selected-design/03-mobile-layout-reference.png`  
**Status:** Approved design reference; generated concept art, not a production screenshot or pixel-perfect specification.

## 1. Purpose and authority

This document is the canonical mobile-specific design specification. Read it together with `DESIGN.md` and `koko-design.md`.

The mobile reference image shows four representative screens: Home, Events/Agenda, Event Detail and the navigation Menu. Use it to understand the dark visual language, hierarchy, component density and mobile information flow. Rebuild all words, controls and data as real responsive HTML/CSS/components. Do not use the generated image as a background, flattened UI, or source of event facts.

The desktop content composition and dark visual-skin references remain active. Mobile is an intentional art-directed layout, not a desktop layout scaled down. Preserve the same information priorities and dark materials while changing order, density and navigation for touch use.

## 2. Mobile design principles

1. **Events first:** users can reach current and upcoming events immediately. Never force an intro, animation, account sign-in or modal before the event content.
2. **One-column clarity:** prioritize a clear vertical reading path. Avoid tiny split panels and desktop-style multi-column cards.
3. **Thumb-friendly interaction:** primary controls are at least 44×44 CSS px; calendar date targets should aim for 48×48 px where practical. Keep key actions reachable without precision tapping.
4. **Dark tactile materials:** near-black/night-jungle foundations, dark enamel cards, ivory text and restrained brass/gold accents. Parchment is limited to small date-ticket accents.
5. **Real content, not decoration:** dates, event labels, prices, badges and counts must come from the data model. Decorative contour lines and compass artwork must not imitate functional controls.
6. **Progressive enhancement:** core event browsing works with reduced motion, slow networks, failed image loads and JavaScript failures wherever feasible.
7. **Language expansion:** layouts must tolerate English, Simplified Chinese and later Traditional Chinese without clipping, fixed-height text containers or truncation of critical event facts.

## 3. Global mobile frame

Target widths: 360, 375, 390, 414 and 430 CSS px. Also test phone landscape at 844×390. The page must not have horizontal overflow at any supported width.

- Use a compact dark header with brand mark, language selector and an accessible menu control. Do not force the full desktop navigation into the phone header.
- Use a fixed or sticky bottom navigation only where it does not obscure content. Include safe-area padding using `env(safe-area-inset-bottom)` and reserve equivalent content space.
- Suggested bottom navigation: Home, Events, Explore, Stories and Menu. Use icons with visible short labels; current destination has an obvious state. If a five-item bar becomes crowded at 360 px or in Chinese, use four primary destinations plus a clearly labelled Menu entry rather than shrinking labels below legibility.
- Menu opens as a full-height route or accessible sheet, with a clear close control, focus management, Escape handling, and normal page scrolling. Do not trap focus outside an open modal and do not lock page scrolling for a non-modal menu.
- Use a content gutter of approximately 16–20 px, adapting to available width. Do not use device-specific fixed pixel widths for cards.
- Keep body text comfortably readable; use 16 px as the normal minimum for body copy. Smaller metadata may be used sparingly but should remain legible and meet contrast requirements.
- Respect browser safe areas, dynamic viewport height and on-screen keyboards. Do not position essential buttons beneath the keyboard.

## 4. Screen 01 — Home

The home screen follows the approved desktop content order, but stacks it vertically:

1. Compact header.
2. Cinematic hero image with dark gradient and the headline “Bali, happening now.”
3. One concise supporting sentence and a prominent “Explore events” action.
4. Featured-event card with image, category, title, date/time, area, status/source cue and a detail link.
5. Horizontally scrollable category chips with visible labels and accessible keyboard/touch behavior.
6. “Up next · This week” vertical event list with a clear “See all” action.
7. Compact calendar preview or date strip that links into the full Events page.
8. Stories, Explore Bali/Indonesia and contact content further down.

Mobile-specific rules:
- The desktop right-hand featured card moves below the headline/CTA; never squeeze both into narrow side-by-side columns.
- The date rail becomes a horizontally scrollable day strip or compact date selector. It remains a real control and opens the correct date in Agenda.
- Do not let the hero consume the entire first viewport. The page should expose a real event card or event teaser with minimal scrolling on common phone sizes.
- Keep headline line breaks responsive. Do not bake the headline into the hero image.
- Use a crop-specific mobile image (`srcset`/`picture` art direction) so the focal subject remains visible behind the title and feature card.
- Do not autoplay a video or image sequence before useful event text is available. A static image is the default and fallback.

## 5. Screen 02 — Events / Agenda

Agenda is the default mobile view. The calendar remains available as an explicit view switch, not the default first screen.

Recommended vertical order:
1. Compact page title and a clear Calendar / Agenda / Map segmented switch (Map only when reliable coordinates and a lawful, usable map source exist).
2. Date range control: Today, Tomorrow, This weekend and Month.
3. Horizontally scrollable week/date strip with accessible selected/today/event states.
4. Category and location filters, preferably compact chips or buttons opening a clearly labelled filter sheet.
5. Chronological event list grouped by local date, with each card showing date, image, title, time, location, category, price label if verified and status.
6. Load-more or pagination control that preserves current filters and date selection.

Calendar view on a phone:
- Use a seven-column grid only when each date target remains comfortably tappable at the smallest supported width. If it cannot, use a compact month grid with clear selected-day details below it; do not shrink targets to desktop dimensions.
- The month title and previous/next controls remain visible and labelled.
- Today, selected dates, dates with events and disabled dates must be visually distinct and announced to assistive technology; never use colour alone.
- Tapping a date updates the selected-day agenda below the grid. Do not open a tiny desktop-style side panel.
- Keep the event list in normal document flow; avoid a nested scrolling panel inside the page.

Filters:
- Filter state must be visible and removable. Provide “Clear filters”.
- Opening/closing a filter sheet must preserve focus and current list position.
- Query parameters should preserve date, category, area and view so filtered event URLs can be shared.

## 6. Screen 03 — Event detail

Recommended order:
1. Large event image with back and share controls placed over a readable dark gradient.
2. Category and event status.
3. Event title; allow multiple lines and long Chinese strings.
4. Date/time in the venue's own IANA timezone, with all-day or multi-day state clearly indicated.
5. Venue, area, city/province and price/free/unknown label.
6. Short description and organizer information.
7. Primary external action such as “Official event source” or “Organizer website”. It opens the real external source; it is not a booking/payment action.
8. Location preview/map link only when coordinates are verified. A static image or plain address link must work if an interactive map cannot load.
9. “Last verified” date/source freshness note.
10. Related events.

Do not display a fake map pin, invented price, unverified opening time or unsupported availability. If a fact is unknown, omit it or explicitly say it is not listed by the organizer.

The page should not require sticky booking buttons. A small sticky “Official source” action may be considered only if it does not cover details, browser controls or the bottom navigation.

## 7. Screen 04 — Menu and language

- Use a dark full-height or accessible slide-in menu with clear, large navigation rows and visible labels.
- Keep Events prominent. Other launch links include Explore, Stories, Videos, About and Contact. Services remains hidden until the owner supplies real descriptions and prices and explicitly enables it.
- Offer English and Simplified Chinese at launch. Show Traditional Chinese only when the `/zh-tw/` experience is implemented; do not present a non-working language option.
- Contact icons/links appear only after the owner supplies verified WhatsApp, WeChat, LINE or Telegram details. Never fabricate IDs.
- Use a close/back affordance with a 44×44 px minimum target. Avoid decorative controls that look interactive but do nothing.

## 8. Touch, motion and micro-interactions

- Pressed-state feedback: approximately 120–220 ms, with a small surface shift, border/light change or restrained shadow change.
- Avoid hover-only information. Any desktop hover behavior must have a touch and keyboard equivalent.
- Category selection, date selection and list filters may animate a small active marker or short content transition. Preserve scroll position and keyboard focus.
- No automatic carousel rotation, marquee, parallax dependency, scroll hijack or autoplay audio.
- Disable non-essential movement for `prefers-reduced-motion`, Save-Data, low-memory devices and hidden tabs.
- Use CSS transforms/opacity for lightweight effects. Do not require WebGL/Three.js for mobile navigation, event cards or calendar.

## 9. Mobile performance and resilience

- Use AVIF/WebP with fallback, responsive `srcset`/`sizes`, lazy-load below-the-fold media and reserve image dimensions to prevent layout shift.
- Load one hero image variant appropriate to the viewport. Do not download desktop and mobile hero files together.
- Self-host licensed fonts where practical; use system fallback. Never block text rendering on a remote font.
- Keep initial JS small. Hydrate only genuinely interactive components. Calendar/Agenda must not require a full app shell before content appears.
- Show cached/static event content and an update timestamp if the live data source fails.
- If an image fails, retain event title/date/location and source link with a dark branded fallback surface.

## 10. Responsive QA and acceptance criteria

Before Phase 2 approval and again in Phase 5, capture and review screenshots for Home, Events/Agenda, Calendar, Event Detail and Menu at 360, 390 and 430 px widths, plus 844×390 landscape. Test English and Simplified Chinese. Check at least one real Android phone and one iOS/Safari viewport when available.

Acceptance criteria:
- No horizontal page overflow or clipped primary text.
- No forced intro or scroll lock; the first usable event information is available immediately.
- Agenda is the default event view on phones.
- Calendar date targets are usable by touch and keyboard.
- Bottom navigation respects safe areas and never hides the last card/action.
- Long event titles, multi-line Chinese, missing translations, multi-day dates and long venue names wrap cleanly.
- Every important control is visible, labelled and at least 44×44 px; calendar dates aim for 48×48 px.
- All key tasks work with reduced motion and with images/scripts failing gracefully.
- Visual contrast is checked against WCAG 2.2 AA; aesthetic dark-on-dark effects cannot reduce functional legibility.

## 11. Reference-image limitations

The mobile concept image is AI-generated visual guidance. Its sample event titles, dates, prices, time ranges, map labels and imagery are illustrative, and must never be inserted as real event data. Some small text may be visually approximate. The coding agent must follow this document for behavior and exact information hierarchy, while using verified application content for all visible facts.
