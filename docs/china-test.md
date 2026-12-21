# Mainland China reachability test

**Goal:** measure whether the actual public site is usable from mainland China. This is a best-effort test, not a guarantee. The owner has confirmed an absolute US$0 budget; no paid domain, paid proxy, Cloudflare China Network or paid test service may be used.

## Test targets

- Site: `https://koko.yoursmileistheremedy.workers.dev/`
- Pages: home, event listing, one event detail, Simplified Chinese page, contact form.
- Assets: main CSS, hero still, event thumbnail, locally hosted fonts.
- Interactions: language switch, date filter, event detail, contact form fallback.

## Test matrix

| Tester location | Network/device | Date/time (China Standard Time) | DNS | TLS/connection | First content | Event page | Form | Notes |
|---|---|---|---|---|---|---|---|---|
| Pending | Mainland mobile network | Pending | Pending | Pending | Pending | Pending | Pending | |
| Pending | Mainland Wi-Fi/broadband | Pending | Pending | Pending | Pending | Pending | Pending | |

## Method

1. Ask a tester physically in mainland China to open the exact production URL on a real phone. Do not use a VPN for the primary test.
2. Test on at least one mobile carrier and, if possible, one Wi-Fi/broadband network.
3. Record whether DNS resolves, TLS connects, HTML arrives, CSS/images/fonts load, and the event page can be read. Record approximate first-content time and full usable time.
4. Test English and Simplified Chinese. Test contact form without assuming Turnstile is reachable.
5. Repeat at a different time if the result is inconsistent. A third-party remote checker can supplement but cannot replace a real-device test.
6. Redact personal data and tester IP addresses from the report.

## Pass rule

Not yet agreed. Proposed operational target: a real tester can open the home and event listing within approximately 5 seconds on their normal network, and the essential content, CSS and event links remain usable. The owner should confirm or adjust this after seeing the first results.

## Result

- Tester:
- Date tested:
- Network/device:
- DNS/TLS:
- First content time:
- Event listing usable:
- Simplified Chinese usable:
- Contact form usable:
- Result: `PENDING`
- Evidence/notes:

If the test fails, record exact failures. Do not spend money to fix them under the current budget decision. Instead remove avoidable third-party dependencies and document that mainland reachability is not guaranteed.
