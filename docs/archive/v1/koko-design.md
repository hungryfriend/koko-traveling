# Koko Traveling: design (draft for approval)

Written 15 Dec 2026, revised 16 Dec 2026 after the brainstorming conversation. This is the design. The phased plan (`koko-master-plan.md`) is built from it after you approve.
Labels: **[You]** = you decided it. **[Files]** = your earlier files decided it. **[My call]** = my choice, change it if wrong. **[Open]** = still needs an answer.

## 1. Intent and why

A personal travel blog about Bali (some other cities too) for visitors from all over the world. The first thing a visitor meets is a short film that plays as they scroll. It must make them stop and look, but it must not lag on a phone. Below the film, the blog (stories, events, videos) sits on a calm page with a travelling trail line and a scooter. **[You]**

## 2. Goals

- A wow first impression that still loads fast. **[You]**
- Everything works well on phone and tablet first, then desktop. **[You]**
- English is the main language, Simplified Chinese second. **[You]**
- Free tiers only, no card on file, one owner who runs it alone. **[Files]**
- Pages: Home, Stories, Events, Videos, Contact. Products page built but hidden. Search. Newsletter sign-up (collect only). **[Files]**
- Contact form, with a Telegram alert to the owner. No bookings or payments, handled by message. **[Files]**

## 3. Non-goals and anti-goals

**Not in version 1:** online booking, payments, visitor login, comments, sending newsletters, a visitor AI chat, the bigger "Bali Discovery" product. **[Files]**
**Would count as failure even if it works:**
- The hero lags or crashes a mid-range phone.
- The site looks machine-made (purple gradients, glass cards, three equal icon cards, centered hero with two buttons, emoji icons, stock photo grids). **[Files]**
- Words baked into images that cannot be translated. **[My call]**
- A placeholder reaching the live site by accident. **[My call]**

## 4. The experience, top to bottom

### 4.1 Choice screen **[You]**
Scroll is fully locked until the visitor picks (wheel, keys, swipe). The lock is applied by JS, so no-JS or failed JS means unlocked. Focus starts on the two buttons. Only the Home page has this gate. A shared story link opens with no gate. The first screen shows the first still frame of the film. Two choices are carved wooden signposts inside the Balinese gate scene: **Start the walk** and **Skip to stories**. The language switch (EN | 中文) is visible here. The text on the signs is HTML laid over the picture so it can be in either language.

### 4.2 Start the walk **[You, calls confirmed]**
- While the visitor reads the choice screen, the browser quietly preloads the first 10 to 15 percent of the frames. If the visitor hovers or touches "Start", it loads a few more.
- After the click the walk starts at once. Remaining frames load ahead of the scroll position, nearest first.
- If scrolling gets ahead of loading, show the nearest loaded frame. Never a blank or a cut.
- Preloading only on a good connection. Skipped on Save-Data, a slow connection or low memory. Visitors with Save-Data or reduced motion do not see the Start sign at all, only the Skip path (same as 4.3). **[My call, builder check]**
- Estimate to measure: about 150 to 225 KB preloaded on phone.

### 4.3 Skip **[You]**
No hero frames load. Only the one still image of the choice screen. The page jumps to the content with the same transition as the end of the walk. Content text is plain HTML so search engines read it whichever way the visitor goes.
- The choice is remembered for this visit only. A "Take the walk" link stays in the menu. **[My call, you agreed]**
- Visitors with reduced motion or Save-Data get only the skip path with a still image. **[My call, you agreed]**

### 4.4 Transition **[You]**
At the last frame, the frame slides up and fades out, while the plain light page is already underneath. The trail line begins drawing from where the film ended. Only movement and fade. No blur.

### 4.5 Content part: trail, scooter, day to dusk **[You]**
- A thin dotted trail draws down the page as you scroll. A small scooter rides it and stops at Stories, Events and Videos.
- An original animated **rider on a scooter**. It stays alive **while parked and while the page is still**: idle loop (breathing, head turn, bobbing, wheels ticking, scarf flutter, small engine puff). While you scroll it also rides the trail and leans with the slope. Idle loop is separate from scroll, runs on transform and opacity only, pauses off-screen and when the tab is hidden. Reduced motion = still pose. About 8 to 15 KB of SVG (bigger than the old 3 to 5 KB because of the rider). Original design, no copy of a real brand or character. **[You asked, my detail]**
- The page colour moves slowly from morning to dusk as you scroll. It starts in the same warm light as the last frame. Text contrast is checked at 5 points along the range. **[You, my detail]**
- Phones get a simpler version (the trail draws simply; the rider keeps only its small idle loop and does not ride the line). Reduced motion: still page with the line already drawn and a still rider. **[My call]**

### 4.6 Navigation: no header **[You]**
- No header menu at all. One draggable floating icon instead. It is not drawn and not clickable until the visitor has chosen on the choice screen. After the choice it pops in, with a "Menu" label the first time only.
- Menu holds: Home, Stories, Events, Videos, Contact, language EN | 中文, Take the walk, Search. Under them, **icon-only** contacts: WhatsApp, WeChat, LINE, Telegram (hidden labels for screen readers, tooltips, at least 44 px, well spaced).
- WhatsApp = `wa.me/<number>`. LINE = `line.me/R/ti/p/%40<id>`. Telegram = public username link (not the private alert bot). WeChat = small popup with ID and QR (no link exists). Order on `/en/`: WhatsApp, Telegram, LINE, WeChat. On `/zh/`: WeChat first. Telegram, WhatsApp and LINE are usually blocked in mainland China (not tested).
- Icons: simple-icons (CC0). Whether all four icons exist there is not verified. Brand rules apply.
- Dragging: snaps to the nearest edge, stays inside the screen, avoids the phone back-swipe edge, remembers its place for the visit. A drag never opens the menu. Keyboard users get a normal button. Phone = full-screen sheet. Tablet and desktop = panel next to the icon.
- The same links also sit in the page HTML and a plain footer list, for search engines and no-JS. **[My call]**
- While the walk plays, a small "Skip to stories" pill stays visible. **[You]**
- **Menu on pages without the gate [My call, builder check]:** the "hidden until choice" rule applies only on Home. Every other page (stories, events, videos, contact, a shared story link) shows the floating menu icon from the first paint. Without JS the footer link list is the navigation.

### 4.7 Homepage parts, each with its own motion **[You, revised 16 Dec]**
Home order below the film (scroll order on the page, not the menu): Stories, Events, Videos. The scooter stops at each; the rider keeps its idle animation. The menu is separate: Home, Stories, Events, Videos, Contact. Each part is a **shortlist**: only the newest few, with "See all" to its own page (`/stories`, `/events`, `/videos`).

**Events: calendar mode [You]**
- Month grid. Each day with events shows a count badge. **Days with zero events show nothing.** Multi-day events count on each day they cover. Bali time. Monday first.
- Click a day that has events: a shortlist opens (max 3 cards, then "+N more" to `/events` filtered to that day). Click the day again, press Esc, or click outside: it hides. Days without events are not clickable.
- **My recommendation for where it opens:** tablet and desktop = a panel that slides in beside the calendar (calendar stays visible, easy to switch days); phone = bottom sheet with a drag handle. Not a popup on the day cell (too small on a phone).
- Filter chips above the calendar, which change the badges too: This weekend, Weekdays, This month, Next month, plus area (Ubud, Uluwatu, ...) and category once your events data has them. Inside the open list, sort by soonest or by time.
- Motion: badges pop in with a short stagger when the part scrolls in, the panel slides with a soft ease, month change slides sideways. Reduced motion: no slide, no stagger.

**Stories and Videos: the four animation types you listed [You asked "coba"]**

| Type | Used for | How | Rules |
|---|---|---|---|
| Auto-rotating showcase | **Stories** | Featured card (big image, short description under it) changes every 6 s. Small thumbnails below, tap to jump. Progress bar. | Stops on touch, swipe, hover or keyboard focus. Pause button. Off when reduced motion. Newest 5 stories. |
| Marquee row | **Videos** (thumbnail row under the featured video) | Slow continuous sideways drift of the newest 6 thumbnails | Pauses on hover, touch, focus, hidden tab and reduced motion. Has a pause button, since moving content over 5 s needs one. Thumbnails stay big enough to tap. |
| Ambient loop in card | **Featured video card only** | 2 to 3 s muted clip (`muted`, `loop`, `playsinline`) with `poster`, starts only when the card is in view (`IntersectionObserver`) | Self-hosted tiny clips (about 300 to 500 KB each, a few in total so Supabase 1 GB is fine). Not loaded on Save-Data, slow network or reduced motion: poster only. The real video (YouTube) loads only on tap. |
| Animated counter | Section headers and small stats ("42 stories", "17 places", video length) | Number counts up once when it scrolls into view | Real numbers from the database only. No made-up figures. |

- **Rule I added (clarified after the builder check): at most one large auto-moving block on screen at a time** (showcase, marquee or ambient loop). The small scooter idle loop is exempt on every device, phone included; on phones only the line-drawing effect is simplified. On Videos the marquee drift runs on desktop only and is manual swipe on phones, and it pauses while the featured loop card is playing. **[My call, builder check]** Earlier wording: Scooter idle + rotating showcase + marquee + loop + counters all at once would be noisy and drain a phone battery. Stories rotate, Videos drift, the loop is only on one card, counters run once.
- Phone: showcase swipes one card, marquee slower, ambient loop only on the featured card, counters same.
- **No sorting controls for Videos or Stories [You, 16 Dec].** Only the auto-tidy layout: fixed 16:9 shapes in a clean grid. Which few are shown = owner-pinned first, then newest (that is selection, not a sort UI). Sort and filter chips exist only for Events.

## 5. Hero stand-in (the film is still in progress) **[You: "do A"]**

- A script draws about 24 simple frames in code (gradient sky, soft hills, a "KK" mark, a visible label "PLACEHOLDER"). They run through the real frame engine, so the choice screen, transition, trail and dusk are all tested for real.
- `hero/manifest.json` holds frame count, folders, frame size, the last-frame colour and `placeholder: true`. The engine reads only this file. Swapping in the real film means replacing frames and editing the manifest. No code change.
- **Deploy block:** while `placeholder` is true, the production build fails.
- **Cut command:** a script (ffmpeg and a WebP converter) cuts your finished video into a desktop set and a phone set, checks each frame's size, and fills the manifest.
- Frame size rule: desktop 4 MB total, phone 1.5 MB total, as in v2. That means about 25 KB per frame for 60 phone frames and 15 KB for 100. The v2 range of 15 to 90 KB only works at the low end. **Measure real frames before promising.** **[Files, corrected]**
- Two frame sets, never downscaled in the browser: desktop and tablet 1920 px, phone 960 px. Decoded memory kept low on phones. **[Files]**
- No text inside the real film frames. The stand-in frames carry "KK" and "PLACEHOLDER" on purpose, as a visible warning; they never ship (deploy block). **[My call]**

## 6. Languages

- English main, Simplified Chinese second, at `/en/` and `/zh/`, language tag `zh-Hans`, hreflang with `x-default`. Default is English. A small banner offers Chinese once, no forced redirect. **[Files, My call]**
- Chinese uses system fonts. Chinese gets a slightly larger body size, taller line spacing, no italics, no letter-spacing. Layouts checked in both languages. **[Files, My call]**
- Workflow: you write English. A button asks the AI helper for a Chinese draft (public text only, never messages or emails). It saves as `machine_draft`. You read Chinese, fix it and set `approved`. **[You]**
- If you edit the English after approval, the Chinese becomes "needs review". **[My call]**
- A place-name glossary you control (for example Ubud 乌布, Uluwatu 乌鲁瓦图, Seminyak 水明漾; you confirm). The AI must use it. **[My call]**
- A story without approved Chinese shows the English story on the Chinese page with a small "English" tag. **[My call]**
- Videos: YouTube is usually blocked in mainland China (not tested). Add a plain "Watch on YouTube" link and consider Bilibili or Douyin later. **[My call]**

## 7. Technical decisions

All from your files unless marked.
- Astro (static pages), React only for islands (hero, nav, search, admin). **[Files; Next.js dropped]**
- Animation: GSAP ScrollTrigger and Lenis. Canvas image sequence for the film. Never `video.currentTime`. **[Files]**
- Hosting: Cloudflare Pages on `pages.dev` for now. Pages or Workers is decided after the China test and the domain choice (see 9.1 and 9.2). **[You, Files]**
- Supabase Free: Postgres, password-plus-TOTP login for the one owner (see 7.1), Storage, RLS on every table. Weekly backup and keepalive. **[Files, login updated]**
- Cloudflare Turnstile, Telegram alerts, Cloudflare Web Analytics, GitHub Actions for jobs. **[Files]**
- Public site rules stay: no `backdrop-filter`, no `mix-blend-mode`, no heavy blur. **[Files]**
- Admin login: **password only, no username** **[You]**. Replaces the Google + MFA + 3 roles from the old files, because you are the only admin. Built so it is still safe, see 7.1. **[My call]**
- Admin dashboard: owner only, same site, React island. Wanderly look (cream, terracotta, sage, serif numbers). Glass is allowed in admin only, solid on phones. Data is polled every 30 to 60 s, no WebSockets. **[You: option A, Wanderly look]**
- **Console look (revised 16 Dec): mostly charts, pies and graphs, little text, most widgets 3D and animated.** Drag-and-swap layout (below). Samples you gave are Dribbble shots; I could only read their page data (one is a "3D showcase" video), not see the pictures, so the builder gets a short style brief from you instead. **[You]**
- **New widget "Control & logs" (M size, 3D severity ring + log feed + quick buttons) [You, 16 Dec].** Safe tiers: (a) logs and errors: failed logins, form errors, 404s, build and deploy results, watcher alerts, 90-day retention, every admin action written to an audit log; (b) quick create and edit for stories, events, videos, glossary, settings, through forms, drafts first; (c) **"Change request" instead of a live code editor**: you type what to change, an AI coding agent opens a branch and preview on Cloudflare, you review and merge yourself in GitHub. A browser code editor with a deploy token would let anyone who gets your session rewrite the whole site, so it is not built. Token is fine-grained, one repo, no merge right. (c) comes after launch like Phase 7.
- Widgets (all same grid cells, S or M size): Views (3D area/bar with Today/7d/30d), Top content (3D bars), Visitor globe (`cobe`, small), Walk-or-skip funnel, Language ring (3D donut), Device ring, Referrers, Messages pipeline, Upcoming events, AI drafts waiting, Site health. Numbers shown big, labels short. Show or hide each in settings.
- **How "3D" is done (my call, because of phones):** real WebGL is limited to the globe plus 2 or 3 showcase widgets (3D bars, 3D donut). Every other widget uses a 3D look in plain SVG/CSS (extruded pie, tilted bars, depth shadow, tilt on hover). Browsers allow only a limited number of WebGL canvases and phones run out first, so on phones at most 2 live WebGL widgets run at once, the rest show the 3D-look version. WebGL widgets load lazily and pause off-screen. Reduced motion = still charts.
- Libraries to evaluate (stars and licence checked 16 Dec): three.js 121,338 MIT; react-three-fiber 34,431 MIT; Apache ECharts 67,960 Apache-2.0; echarts-gl 2,716 BSD-3-Clause (3D bar/globe add-on); cobe 6,135 MIT. Pick in the plan; ECharts for 2D, three.js or echarts-gl for the few real 3D ones.
- **Drag-swap and auto-tidy:** widgets drag to any slot, the rest shuffle and pack with no gaps. Candidates: dnd-kit 17,943 MIT with CSS grid dense packing; react-grid-layout 22,509 MIT (vertical compaction = auto-tidy, resizing); gridstack 9,271 MIT. My pick: react-grid-layout, because tidy-up and per-screen-size layouts come built in. On touch screens drag starts from a handle or long-press so normal scrolling still works. Layout saved in your account (Supabase), one layout per screen size, plus a "Reset layout" button. Phone = one column, still reorderable. **[You asked, my pick]**
- Console data: polled every 30 to 60 s, only country or region stored, never IP. **[Files]**

### 7.1 Password login, day-prefix rule **[You, approved with my extra guards incl. TOTP]**
- You type one field: `DAY_password` (for example `THU_...` on Thursday). The server checks the prefix against today's day in Bali time (WITA, UTC+8) and then checks the rest. Wrong prefix and wrong password give the same plain "no" message. Around midnight the server also accepts yesterday's prefix for 10 minutes so a late login does not fail.
- Honest note: the prefix is only 7 possible values and the rule is easy to guess. It stops someone who steals the password but not the rule, nothing more. The real strength is a long passphrase (16+ characters). `abc123` style passwords are not allowed, the setup refuses them. Never type your real password into chat.
- Hashing happens in Supabase Auth (a hidden fixed account behind the field), not in the free Worker, because free Workers have a very short CPU time per request (as far as I know). The Worker only checks the prefix and forwards the rest.
- **Telegram alert after the 3rd failed try** (not the 1st). Also an alert on every successful login, so you notice if it was not you. **[You, plus my addition]**
- Other guards **[My call]**: Turnstile on the form; slowing down after 5 fails (1, 5, 15 min up to 1 h), counted for the whole site not per visitor, so no IP is stored (downside: an attacker can keep it slow for you, so you also have a reset secret in Cloudflare and a runbook); cookie `HttpOnly`, `Secure`, `SameSite=Strict`, signs out after 30 min idle; `/admin` is `noindex`, blocked in robots, and has no link anywhere on the public site; strict content security policy; extra password re-check before dangerous actions (delete, export); optional TOTP or passkey later (off by default).

### 7.2 AI helper, scope **[You: "do as your pick"]**
- **Writing helper in admin:** Chinese draft, alt text, SEO title and meta, tags, draft from your notes. Always `machine_draft`, you approve. Public text only.
- **Site watcher:** scheduled GitHub Action checks uptime, broken links, speed, then alerts your private Telegram bot. Mostly no AI needed.
- **Weekly note:** AI reads only aggregated console numbers and writes "what to do next".
- **Not included:** an AI that edits, publishes or changes code by itself. Prompt-injection risk, and AGENTS.md says never auto-publish. Event discovery stays Phase 7, after launch.
- Provider: Cloudflare Workers AI free plan first (10,000 Neurons a day, checked 16 Dec). Free models such as `gemma-4-26b-a4b-it` or `glm-4.7-flash`. Big models (Kimi, GLM 5.x, DeepSeek V4) need a paid plan, so not used. Gemini free tier as backup, but whether free-tier data trains Google models is **not verified**. Keys live in secret stores, never in chat or repo. No contact data or emails ever reach any AI. **[My call]**
- One backend only. Reuse `schema.sql` ideas from the old Worker backend, drop the separate Worker unless a gap shows. **[You: decided, 9.4]**

## 8. Approaches I considered

| Question | Options | Chosen |
|---|---|---|
| Hero method | Layered parallax / frame sequence / Three.js / scrubbed video | **Frame sequence** (your choice). Video banned, Three.js too heavy, layered parked. |
| Hero stand-in | Code-made frames / your photos / free clip / skip | **Code-made frames (A)** |
| Background below hero | Trail / map lines / hold last frame / day to dusk | **Clean transition + trail + day to dusk** |
| Choice before hero | None / start-or-skip | **Start-or-skip with preload, scroll locked** |
| Navigation | Header bar / hamburger / floating draggable icon | **Floating draggable icon** (your choice) |
| Console look | Static / polled animated / live socket | **Polled animated (A)** |
| AI helper | Writer only / writer + watcher + note / full autonomous | **Writer + watcher + note** |
| Admin login | Google + MFA / password only | **Password only, with guards** (your choice) |

## 9. Decisions from the grilling (16 to 17 Dec) **[You, answers as given]**

1. **Domain:** free `pages.dev` for now, all addresses behind one setting so a domain swap is config only.
2. **Repo:** private. (Free Action minutes for private repos not verified; the file monitor runs about 4 times a day.)
3. **Public text to free AI:** allowed for Cloudflare Workers AI. Gemini only as backup, only for already published text.
4. **Backend:** one new backend (Astro + Pages Functions + Supabase). Old schema is reference only, no separate Worker unless a gap shows.
5. **Banners (maybe later):** slot component built but hidden and zero-height when empty. Two formats: medium vertical card between sections, slim strip above the footer. Own images and links only, uploaded in admin, labelled "Sponsored", `rel="sponsored"`, fixed size (no layout shift), click counts in console (counts only). No ad network scripts in v1.
6. **Coding agents:** work split into day-sized tasks with a test gate. **One git branch per phase** (`phase/0-spec`, `phase/1-scaffold`, ...), merged to `main` by pull request only after the gate passes. `STATUS.md` always names the current phase. Any agent, including a free unlimited model, can resume from the repo files.
7. **Spelling:** "Koko Traveling" (one L) everywhere. `alternateName: "Koko Travelling"` in structured data so two-L searches still find the site.
8. **Music:** one short instrumental loop (target 250 to 500 KB, measured, dropped if heavier). Loaded lazily after the first click on the choice screen (Start or Skip). Default volume 30%. Slider and mute inside the floating menu, plus a small speaker icon next to the menu icon. Off on Save-Data and when the tab is hidden. Tries to keep playing across pages (persisted player), else resumes from the saved position. Licence file for each track kept in the repo. **[You: drop it if heavy]**
9. **AI crawlers:** allowed for search and answer engines, spam and attack bots blocked (Cloudflare Bot Fight Mode, rate limit). Cloudflare Free plan lets you allow or block AI crawlers by type (Search, Agent, Training); my pick: allow Search and Agent, block Training (checked in Cloudflare changelog 1 Jul 2026). Whether a managed `robots.txt` is on Free is not confirmed.
10. **Mandarin readers:** Taiwan, China, Singapore, Malaysia. Launch Simplified at `/zh/`. **Traditional (`/zh-tw/`) is the first task after launch**, converted with OpenCC (10,162 stars, Apache-2.0, checked 17 Dec), reviewed by you like Simplified.
11. **China reach:** see 9.1 below. A paid domain is allowed as the one exception to $0 **only if** the China test fails. Site is built China-friendly meanwhile: no Google Fonts, Bilibili link beside YouTube, Baidu Webmaster.
12. **Accounts:** 2FA on GitHub, Cloudflare and Supabase is the first gate before scaffold. You do it by hand (steps sent in chat); the agent cannot.
13. **GEO / AI search package:** structured data (Article, Event, VideoObject, BreadcrumbList, Person/Organization), sitemap, hreflang, IndexNow, Google Search Console, Bing Webmaster, Baidu Webmaster, visible author and date on every story, an About page, bot rules. `llms.txt` is an optional tiny file only: Google's John Mueller said on 17 Jun 2025 that no AI system currently uses it. Monthly manual "what do AI assistants say about us" check, logged in the console.
14. **Contacts:** all four, WhatsApp, WeChat, LINE, Telegram. IDs go in the site config file, not in chat.
15. **Cookie notice:** one small notice ("no tracking cookies") plus a privacy page. A full consent banner only if an ad network or other tracker is added later.
16. **Film not ready:** a production build with the stand-in stays blocked. A deliberate **"no walk" mode** (still hero image, straight to content) can be switched on by you for a soft launch. It never turns on by accident.
17. **File-change log:** every build writes a hash list of all deployed files. A scheduled GitHub Action compares the live site to it about 4 times a day. New file, changed file or unknown `<script>` goes to the console log and your private Telegram bot. Hash list stored in Supabase (written only by CI). Strict CSP with violation reports as the second layer. "Who": Git commit history and Cloudflare deploy log for code, the admin audit log for content. It detects, it does not prevent.

### 9.1 New facts found on 17 Dec
- Cloudflare's China Network FAQ says **"Pages is not available in Mainland China due to pages.dev certificate not residing within Mainland China."** That page is about their paid China service, not a speed test, but it is a strong warning that `pages.dev` may not work from the mainland. So the China test is a **must** after the first deploy, and a bought domain is likely. Their China service itself needs an ICP number, which an owner outside China cannot get, so it is not an option.
- Cloudflare **Turnstile works in China only with an Enterprise entitlement.** For mainland visitors the contact form and the newsletter form may not load Turnstile. Fallback to design: hidden honeypot field, rate limit, a small proof-of-work check, and server-side checks. The admin login is not affected (you are not in China), but keep the same fallback in mind.

## 9a. Still open (small)

- Real contact IDs (WhatsApp number, WeChat ID and QR, LINE ID, Telegram username) into the config file, before Phase 3.
- Trusted event sources for Phase 7 (after launch).
- Exact free-tier numbers re-checked on the day of the build (Supabase, Cloudflare, GitHub Actions minutes).

## 9c. Calls I made after the builder check (change any of them) **[My call]**

- **Publishing = rebuild.** The site is static. Publishing in admin triggers a Cloudflare Pages deploy hook, batched so several edits in a few minutes make one build. A daily scheduled rebuild also drops past events from the calendar. Free Pages has 500 builds a month, so batching matters. SEO text is therefore already in the HTML, and mainland visitors' pages do not depend on reaching Supabase. Runtime calls only for forms, analytics events and the admin console.
- **File monitor vs rebuilds:** CI writes a new hash list on every build. The monitor compares the live site to the latest list that CI wrote, so normal publishes are not alarms.
- **Console numbers:** first-party counters written through a small Function into Supabase (country or region only, no IP), batched from the browser when the page is hidden. Raw rows roll up into `visits_daily` and are deleted after 90 days (AGENTS.md rule). Cloudflare Web Analytics is an extra view, not the source. The privacy page says exactly this.
- **Story format:** Markdown with image and video blocks, images in Supabase Storage. Events: one date or a date range, no recurring rule in v1. Products page: built, hidden, template only, no payments.
- **Music track:** I list sources with clear licences, you choose by ear. No track at launch means the music control is simply hidden; it is not a launch blocker.
- **No-walk still image:** the first frame of the finished film, cut by the same script.
- **Phone film shape:** the cut script supports a landscape set and a portrait set. Which one depends on how the film is shot (open question below).

## 9d. Answers to the builder check (17 Dec) **[You]**

- **Film shape:** landscape 16:9. Owner's monitor is 1920 x 1080. The film is **temporarily 1280 x 720**. Date not known yet, so launch date is open.
  - The cut script never upscales. It records the source size in `hero/manifest.json` and warns if the source is smaller than the set it is cutting. With a 720p source the desktop set tops out at 1280 px wide.
  - **Final film request:** export at least 1920 x 1080 (4K is better), steady 24 or 30 fps. A phone shows a portrait crop from the middle of the landscape picture. Keep the gate, path and subject inside the **centre 40% of the width** of every shot so the crop never cuts them (focus point per film stored in the manifest, `focus_x`).
  - Desktop and tablet: the full landscape frame. Phone: a portrait set (target 720 x 1280 when the source allows).
- **China test:** later (owner: "menyusul"). Stays in the plan as a gate with owner, domain budget and pass rule still blank. My proposed pass rule (page opens in about 5 s on a mainland phone) is **unconfirmed**. The test is planned in the Scaffold phase with a throwaway deploy.
- **Launch content:** a few **sample** items taken from public internet information, to fill the pages while building.
  - Everything sample carries `sample: true`, a small "Sample" badge in admin and on preview builds, and a **production build fails while any sample item exists** (same rule as the hero stand-in).
  - Events: real upcoming Bali events (name, date, place) from public sources, each with its source link, checked before use, never invented.
  - Stories: short neutral-voice sample texts written fresh from public facts. Not copied from any site, and no first-person claims such as "I walked" that the owner did not live.
  - Videos: public YouTube links, credited to their channel, opened by link only.
  - Images: nothing downloaded from the web (copyright). Sample cards use code-drawn scenes like the mockups until the owner's real photos arrive.

## 9b. Responsive checks (built into the plan, every phase) **[Files + My call]**
- Widths 360, 390, 820, 1024, 1280, 1920 and phone landscape 844 x 390, in both English and Chinese.
- Automated screenshots with Playwright on each page and each state (choice screen, menu open, calendar with a day open, console with drag mode). No horizontal scroll, no overlapping, tap targets at least 44 px, text readable without zoom.
- Slow network test (throttled 4G) for the frame loading, and a low-memory check on phone for the hero and WebGL widgets.
- Reduced motion on and off. Keyboard only. Lighthouse mobile gate (90 performance, 100 SEO and accessibility on public pages).
- A final check on a real phone and a real tablet by you before deploy. Screenshots are not a substitute for that.

## 10. Left to the builder

Palette (3 options with contrast ratios for you to pick), exact fonts, frame counts, easing, the signpost artwork, the scooter drawing, folder structure, test commands. Phases follow `koko-master-plan.md`: Spec, Scaffold, Design system, Build, Motion, Test, Deploy, then AI discovery after launch.
