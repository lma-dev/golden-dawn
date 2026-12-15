# Golden Dawn Golf Resort

A Next.js resort website with a Stay & Play calculator and a Google Sheets inquiry form.

## Live website

[Open Golden Dawn Golf Resort](https://golden-dawn-three.vercel.app/)

1. Open **Plan your stay**. Enter guest count and stay dates, then check the USD and JPY estimate.
2. Continue through optional club rentals and contact details. Use fictional details and mark your message **TEST INQUIRY**.
3. Review and submit. Copy the inquiry reference to find your test record in the spreadsheet.

## Inquiry data

[Open the Google Sheets inquiry workbook](https://docs.google.com/spreadsheets/d/1cVTFkP6i9CPFpI8phbTqPB4QLFsAZa_WnHr48s00Qeo/edit?usp=sharing) with an authorized Google account.

- **Inquiries** stores contact and stay details, special requests, and guest names in column O.
- **Golf Schedule** and **Rental Clubs** store per-stay preferences. Match records by **Inquiry ID** and **Stay number**.

## Source files and local setup

The project folder includes the Next.js and TypeScript source, CSS, content, images, fonts, tests, and build configuration. Website code is in `src/`, and static assets are in `public/`.

- Use Node.js 22 and the pnpm version in `package.json`.
- Install dependencies with `pnpm install --frozen-lockfile`.
- Create a local environment file with `cp -n .env.example .env.local`. For local submissions, fill in the Google Sheets settings using a test workbook and give its service account Editor access. Keep credentials in `.env.local`.
- Run `pnpm dev` and open [localhost:3000](http://localhost:3000).
- For automated checks, run `pnpm lint`, `pnpm typecheck`, and `pnpm build`. Then run `pnpm exec playwright install chromium` and `pnpm test`. The browser tests use a mock spreadsheet.

The map uses [OpenStreetMap data](https://www.openstreetmap.org/copyright).
