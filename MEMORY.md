# Project Memory

## Approved decisions
- Vintage Editorial / The Golden Hour; visual-first, minimal text, no mandatory luxury aesthetic.
- Bagan evening colors: ivory #FAF8F3, espresso #201B17, gold #B89A62, sand #E9E0D2, terracotta #985C42. Cormorant Garamond + Inter.
- Sections: hero, experience, Stay & Play, journey, inquiry, location, closing CTA, footer.
- One signature package; examples in calculator, no SaaS pricing cards. Mobile sticky estimate within inquiry.
- $400 / ¥64,500 per guest-night; dinner, stay, breakfast, 18-hole golf, lunch per guest-night. Ishioka Station pickup/dropoff once each per stay.
- Inquiry steps: stay, rental clubs, contact details, review/submit. Google Sheets storage; sales follow-up.
- Address: 437-1 Kamisaya, Kasumigaura, Ibaraki 315-0065, Japan. Coordinates: 36.162606931620125, 140.21041351758336. Operator: Nishiyama Tourism Co., Ltd.

## Assets
Nine supplied JPEGs: 01–07, 09–10. 08 absent; confirmation pending. 01 hero, 02 aerial/package, 03 golf, 04 closing, 05 lounge, 06 interior, 07 exterior, 09 room, 10 dining. No verified spa photo; do not mislabel images.

## Open questions
Image 08, rental fees, taxes/service charges, spa inclusion, operational guest/night limits. Do not invent answers. Prices are estimates; availability confirmed by sales.

## Progress
- Design direction and stack approved.
- Agent kit prepared; application, spreadsheet, tests and deployment not yet verified or implemented by this kit.

## Update protocol
Append dated, concise verified decisions, completed work, test evidence and blockers. Replace superseded decisions explicitly. Never store secrets or customer data here.

## 2026-12-15
- Owner identified the attached 1440 px desktop and 390 px mobile designs as the primary visual reference. The accompanying brief specifies the interactive flow and approved refinements, including one package price and a four-step inquiry.
- Inspected the nine supplied originals. The Unwind tile uses photo 05 and identifies it as the resort lounge. Spa photography and inclusion remain unverified.
- Implemented and visually reviewed the responsive landing page at 1440 px and 390 px using the supplied photographs, a dedicated crop of photo 01, and a bundled OpenStreetMap-derived location map with directions links.
- Implemented the four-step, multi-stay inquiry, live package estimates, server-side Zod and pricing, and atomic Google Sheets appends. The API waits for persistence before returning a reference. Sequential retry detection was verified with a mock. Separate Vercel instances can still race.
- Lint, typecheck, production build and 6 Playwright tests passed. Chromium checked keyboard entry, automated WCAG rules, reduced motion, mobile estimate, WebP and submission recovery. Local Lighthouse mobile scored 100 performance and 100 accessibility, LCP 1.85 s, CLS 0, TBT 28 ms. No field INP sample.
- No Google Sheets credentials were available. Verified persistence, provider errors and retries with synthetic data only. No public deployment. README and env example describe private Sheet setup, content editing and Vercel preparation.

### Google Sheets connection audit
- Read the project google-sheets skill and located the existing Golden Dawn inquiry workbook through the connected Google account. The Inquiries, Golf Schedule, and Rental Clubs tabs all existed.
- Compared the live headers with the app's positional write schema. Inquiries has `guest_count` before the dates, `rental_set_count`, `internal_notes`, and `updated_at`. The app expects `guests` after the dates, `rental_sets`, `sales_notes`, `stay_number`, and `submission_key`. Golf Schedule uses `golf_date` and `golfer_count` where the app expects `date` and `golfers`. Rental Clubs uses `club_type`, `shaft_type`, and `hand_preference` where the app expects `type`, `shaft`, and `hand`. Both child tabs lack `stay_number`.
- The connected Google account appended one labeled synthetic row per tab in one batch using the live column order. Readback matched the input in Inquiries A2:R2, Golf Schedule A2:D2, and Rental Clubs A2:E2. All three shared one `inquiry_id` and the Inquiries row had status `NEW`. The test rows remain in row 2. Existing records, headers, and formatting were not overwritten. Browser visual preview was unavailable; verification used the Sheets API.
- All three required Sheets environment variables were unset in the local environment and shell. The real local inquiry endpoint returned 503 with no reference for a valid synthetic request. Live connector access is verified; the application's service-account access still needs verification, and the live headers must be reconciled before using the workbook for app submissions.

### Inquiry progress UI
- Installed the official shadcn ReUI Base Nova Stepper. The inquiry's controlled four-step progress list now shows a description for each step, an active state, and checkmarks for completed steps. Continue and Back drive navigation and validation.
- Visually checked the 1440 px and 390 px layouts. Lint, typecheck, production build and all 6 Playwright tests passed, including descriptions and current-step announcements.

### Live Google Sheets integration
- The updated local Sheets environment passed format checks and the configured service account authenticated to the previously audited workbook. This supersedes the missing-configuration and live-connection blockers in the audit.
- Aligned the three live header ranges with the app schema: Inquiries A1:S1, Golf Schedule A1:E1, Rental Clubs A1:F1. Moved the existing guest-count column with its values, kept the legacy `updated_at` at Inquiries T1, and verified all values in the three pre-existing rows after the migration.
- A labeled synthetic two-stay request through the real local production API returned HTTP 201. Service-account readback confirmed two `NEW` inquiry rows, three golf rows, and one rental row linked by `inquiry_id`, with the expected per-stay totals and `stay_number` values. A sequential retry returned the same reference and added zero rows. Synthetic entries remain in Inquiries rows 3–4, Golf Schedule rows 3–5 and Rental Clubs row 3.

### Customer-facing Sheets columns
- Replaced the operational headers with the requested customer, stay, golf, rental and special-request fields. Kept Inquiry ID, Stay number and NEW status for linking and sales follow-up. Rental responses now use Yes/No and readable club, shaft and hand labels.
- Removed the `submission_key`, pricing and historical admin columns from the operational tabs. Archived the existing pricing and admin values in the hidden Inquiry Archive tab. Moved existing retry digests to notes on the Inquiry ID cells, which the app now uses for sequential retry detection.
- Verified the live migration preserved all 3 existing inquiry rows, 4 golf rows and 2 rental rows. A new labeled synthetic submission via the production build returned HTTP 201, producing 2 inquiry rows, 3 golf rows and 1 rental row. A sequential retry returned the same reference and added zero rows. The latest test rows are Inquiries 5–6, Golf Schedule 6–8 and Rental Clubs 4.
- Lint, typecheck, production build and all 6 Playwright tests passed. The public form button reads Submit inquiry.

### UI/UX refinement
- Refined the sticky navigation, native mobile menu, full-bleed hero, balanced editorial photography, six-inclusion Stay & Play layout, progressive journey timeline, inquiry inputs and estimates, and closing CTA and footer. The existing Google Sheets adapter and inquiry validation were retained.
- Added a Golden Dawn sunrise loader with an indeterminate line and curtain exit. It can appear once per browser session while critical assets are pending, exits on image and font readiness, times out, and respects reduced motion. Server-rendered content and navigation remain available without animation. The closing parallax and timeline use Framer Motion over existing photos and CSS; they work without WebGL.
- Visually checked 1440 px, 820 px, and 390 px in Chromium with WebGL disabled. Lint, typecheck, production build, and all 11 Playwright tests passed. Lighthouse mobile lab scored 100 performance and 100 accessibility, with LCP 1.81 s, CLS 0, and TBT 28.5 ms. Field INP remains unmeasured.

### Rounded actions
- Unified the hero, closing, Stay & Play, header inquiry, and form actions with rounded shapes and themed hover states. Added consistent arrow treatments to promotional CTAs and emphasized the primary form action on mobile.
- Verified the six main rendered action targets were at least 44 px tall at 1440 px and 390 px. Lint, typecheck, production build and all 11 Playwright tests passed.

### Experience Cover Flow
- Replaced the Experience grid with a seven-photo cover-flow gallery using Framer Motion and CSS perspective. Added the three previously unused supplied photos (02 aerial course, 07 resort exterior and 06 resort interior), so all nine original resort photographs are now used across the site.
- Added keyboard navigation, arrows, pagination, mouse drag and touch swipe, with no autoplay. Verified adjacent-slide visibility at 390 px, reduced-motion behavior, and a static no-JavaScript photo list. Gallery titles, descriptions, labels and images live in home.json.
- Reviewed 1440 px and 390 px screenshots in Chromium with WebGL disabled. Lint, typecheck, production build and all 13 Playwright tests passed. Mobile Lighthouse lab scored 100 performance and 100 accessibility, LCP 1.81 s, CLS 0 and TBT 32.5 ms.

### Editorial text motion
- Inspected the AYANA public site as a motion reference and added Golden Dawn word-level masked reveals to the hero, selected section titles, and gallery captions. Supporting copy enters after the title. Section titles reveal once in view; gallery text reveals on photo changes.
- Initial text remains in the server HTML, and reduced-motion skips the reveals. Lint, typecheck, production build and all 14 Playwright tests passed. Local Lighthouse mobile scored 98 performance and 100 accessibility, with LCP 1.81 s and CLS 0.

### Multiple-stay accordion
- Refactored the Stay step into shadcn Base Nova accordion cards. A valid stay collapses when another is added; Edit and Done reopen or validate/collapse a stay, and Remove keeps remaining stay data intact. Collapsed cards show guests, dates, nights and the USD/JPY subtotal. Golf preferences stay with their original stay.
- React Hook Form keeps drafts across accordion switches. Continue checks every stay, reopens the first invalid card, and preserves the separate rental validation step. Combined estimates still use the approved pricing, with a sticky desktop package summary and compact mobile bar.
- Reviewed the existing API and Sheets mapping. The current `stays[]` payload and Inquiry ID + Stay number are sufficient, so no backend or sheet schema changes were made.
- Visually verified 1440 px and 390 px. Lint, typecheck, production build and all 15 Playwright tests passed. Local Lighthouse mobile scored 99 performance and 100 accessibility with LCP 1.81 s and CLS 0.

### Gallery rotation and stronger text motion
- The owner approved automatic gallery rotation, superseding the earlier manual-only setting. The Experience gallery advances every 5.5 seconds while visible, pauses for hover and keyboard focus, and starts paused when reduced motion is requested. Visitors can pause or restart the slideshow. Clicking a side photo centers it; clicking the center advances the gallery. Rounded ivory mounts, gold edging on the active photo, and soft depth shadows frame the photos.
- Made word reveals more pronounced with a full mask, greater vertical travel and longer stagger. Hero text begins after the preloader curtain starts clearing. Reduced-motion remains static. Captured the revised text motion and inspected 1440 px and 390 px gallery previews.
- Lint, typecheck, production build and all 16 Playwright tests passed. Browser checks covered image click, drag/swipe, timer, hover/focus pause, and the reduced-motion default.

### Gallery playback control
- Removed the Play slideshow control at the owner's request. Automatic rotation still starts when eligible, and Pause stops it for the current page visit. The Pause button is omitted when motion preference or a manual action has already stopped rotation.
- Lint, typecheck, production build and all 16 Playwright tests passed, including keyboard pause and the absence of a Play button.

### Price count-up and hero title
- Added Framer Motion count-up to Stay & Play prices, inquiry totals, and package inclusion counts. The final values remain accessible to screen readers and display immediately with reduced motion. Larger estimates animate upward; smaller estimates show immediately. Pricing and persistence logic are unchanged.
- Gave the Golden Dawn hero title a longer stagger and a gold line that draws in beneath it. Captured a production browser preview of the title and price animations.
- Lint, typecheck, production build and all 17 Playwright tests passed. The browser verified genuine intermediate prices, the exact USD/JPY endpoints and immediate final values with reduced motion.

### Journey marker and daily highlights
- Added a one-shot Framer Motion journey sequence. A Lucide shuttle moves from Pick-up to the daily node, pauses for Dinner, Hotel stay, Breakfast, 18-hole golf and Lunch to highlight in order, then continues to Drop-off. Node measurement aligns the marker with the horizontal or vertical layout.
- Journey text and timeline structure stay visible throughout. Reduced motion shows the static timeline. The approved tokens, package JSON and business logic are unchanged.
- Lint, typecheck, production build and all 20 Playwright tests passed. Tests tracked the 1440 px and 390 px routes, the central pause, the five highlight steps, arrival, and no replay on a second scroll into view.

### Gallery autoplay without playback controls
- Removed the Pause slideshow button and its reserved space at the owner's request, superseding the earlier gallery playback control. Photos advance every 5.5 seconds while the gallery and tab are visible. Hover, keyboard focus, and manual selections leave autoplay enabled. Active gestures defer a pending advance, and reduced motion disables autoplay.
- Lint, typecheck, production build and all 20 Playwright tests passed. The carousel tests verified the absence of playback buttons, continued rotation during hover and keyboard focus and after manual selection, and immediate response to enabling reduced motion.

### Final site and Plan your stay verification
- Confirmed each stay is guests × Japan-calendar nights × $400 / ¥64,500, with subtotals added across stays. Included meals and golf use guest-nights. Transfers apply once per stay, and extra golf rounds and club rental requests do not increase the package estimate.
- Aligned the live estimate with validation for past check-ins. Suppress the combined estimate if the aggregate cannot be represented as a safe integer, instead of omitting a stay from the total. Chromium verified both currencies, all four inclusion counts, add/remove recalculation, invalid dates, and the same price during rental and review.
- Lint, typecheck, production build and all 20 Playwright tests passed. The desktop journey replay test now waits for the first run's fade-out before testing a second scroll into view.
- Authenticated to the live Google Sheets workbook and read matching headers in Inquiries, Golf Schedule and Rental Clubs. No live rows were written. Submission, duplicate retry and recovery were rechecked with the synthetic provider.
- Three Lighthouse 13.8 mobile lab runs scored 95 performance and 100 automated accessibility. Median LCP was 2.87 seconds (target 2.5), median TBT was 11 ms, and CLS was 0. Field metrics remain unmeasured.
- The owner's autoplay without a playback control remains in place. This is a known gap against WCAG 2.2.2 for automatically updating content.

### Rail connections, spa inquiries and optional guest names
- Added Shinkansen connection guidance via Ueno for trains that stop there. JR East confirms Ueno serves Shinkansen and the Jōban Line, and Ishioka is on the Jōban Line. The resort shuttle covers Ishioka Station pick-up and drop-off once per stay. Guests can provide their expected arrival time for confirmation.
- Added overnight stay, golf and Japanese dining copy. Spa availability and package inclusion remain unverified, so the site invites guests to ask about the Japanese spa.
- Each stay accepts optional guest names, one per line. The form checks the names against that stay's guest count and shows them in Review. The Sheets adapter saves names in the corresponding special requests cell, preserving the customer message and the current tab headers.
- Lint, typecheck, production build and all 20 Playwright tests passed. Desktop and mobile tests checked validation, names retained across stays and a failed submission, and matching per-stay values in synthetic Sheets writes.

### Dedicated guest names column
- Added and verified `Guest names` at `Inquiries!O1` on the live workbook. Verified the three operational tabs after applying this single header update. Existing data rows were untouched, including earlier names stored in special requests.
- New app submissions write optional names to column O for each stay. The customer message stays in column K. Lint, typecheck, production build and all 20 Playwright tests passed, including separate column values in synthetic Sheets writes.

### Location information highlights
- Emphasized the resort address with a pin and bold type. Grouped the shuttle inclusion, Shinkansen connection and arrival-time guidance in a gold-accented callout using the existing palette.
- Visually checked 1440 px and 390 px Chromium layouts. Lint, typecheck, production build and all 20 Playwright tests passed.

### Final live inquiry save check
- In the local production app at 390 px, an invalid date range blocked progression. A two-stay test (2 guests × 2 nights, 1 guest × 1 night) showed $2,000 and ¥322,500 with five of each package inclusion. Custom golf and rental requests kept the package estimate the same.
- Submitted one labeled synthetic inquiry through the browser to the configured live workbook. The API returned 201, and cell-by-cell readback confirmed Inquiries rows 2–3, Golf Schedule rows 2–3 and Rental Clubs row 2, linked by reference and stay number. Both inquiry rows had NEW status. Guest names were in column O and messages in K. A sequential replay returned 201 under the same reference with zero duplicate rows. The labeled rows remain. No existing rows were edited.
- The estimated USD/JPY price and inclusion counts are derived values displayed by the app. The live Sheet stores inquiry details, stay inputs, preferred golf rounds and rental selections. Lint, typecheck, production build and all 20 Playwright tests passed.

### Requirements recheck
- Rechecked the assessment excluding responsive and accessibility. Lint, typecheck, production build and 6 targeted pricing, inquiry and mocked persistence tests passed.
- Spa and Shinkansen guidance and optional per-stay guest names are now present, superseding the earlier assessment gaps. The live workbook header was previously verified, but a live end-to-end submission with the new guest-names column was not rechecked in this assessment.
- Custom golf schedules replace the default schedule, while the estimate always shows the included guest-night round count; a shorter custom schedule can therefore need clarification by sales.
