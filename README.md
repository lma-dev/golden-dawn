# Golden Dawn Golf Resort

A Next.js resort website with a Stay & Play price calculator and a Google Sheets inquiry form.

## Local setup

- Use Node.js 22 and the pnpm version in `package.json`.
- Install dependencies with `pnpm install --frozen-lockfile`.
- Create the local environment file with `cp -n .env.example .env.local`.
- Keep the local origin as `http://localhost:3000`. To enable submissions, fill in the Google Sheets settings from `.env.example` and give the service account Editor access to the spreadsheet. Keep credential values in `.env.local`.
- Run `pnpm dev` and open [localhost:3000](http://localhost:3000).

## Check inquiry data

Open the [inquiry spreadsheet](https://docs.google.com/spreadsheets/d/1cVTFkP6i9CPFpI8phbTqPB4QLFsAZa_WnHr48s00Qeo/edit?usp=sharing) with an authorized Google account.

- **Inquiries** stores contact details, stays and special requests. Guest names are in column O. New inquiries are marked `NEW`.
- **Golf Schedule** and **Rental Clubs** store each stay's preferences. Match rows by `Inquiry ID` and `Stay number`.
- USD and JPY estimates are calculated on the website.

## Checks and deployment

- Run `pnpm lint`, `pnpm typecheck` and `pnpm build`.
- Install Chromium with `pnpm exec playwright install chromium`, then run `pnpm test`. The tests use a mock spreadsheet.
- Before launch, configure the production origin and server environment, rate-limit `POST /api/inquiries`, and verify a test submission from a private preview.

Website content lives in `src/content/`. The map uses [OpenStreetMap data](https://www.openstreetmap.org/copyright).
