---
name: nextjs-architecture
description: Implement and review Golden Dawn Golf Resort's Next.js full-stack architecture, JSON-driven content, route handlers, navigation and Google Sheets integration.
---

# Golden Dawn engineering guide

## Architecture

Next.js App Router and React provide both frontend and backend functionality. Google Sheets serves as the inquiry data store.

Read `AGENTS.md`, `MEMORY.md`, existing project modules and relevant installed Next.js documentation before implementation.

- Use strict TypeScript and Server Components by default.
- Keep Client Components limited to interactive functionality.
- Separate presentation, content, business logic and data persistence.
- Organize page sections in `components/sections/`, inquiry components in `components/inquiry/`, reusable primitives in `components/ui/` and business logic in `lib/`.
- Use semantic anchor navigation with appropriate scroll offsets. Avoid unnecessary routes.
- Keep configuration centralized and reuse existing utilities.

## Content management

- Never hardcode user-facing text inside JSX or TSX components.
- Store editable content under `src/content/`:
  - `site.json`: resort information, navigation, SEO and footer.
  - `home.json`: headings, descriptions, images and CTA content.
  - `package.json`: package prices, inclusions and itinerary.
  - `inquiry.json`: form labels, options, placeholders and messages.
- Use typed content loaders and Zod schemas to validate JSON.
- Use stable IDs for content collections and a typed Lucide icon registry.
- Maintain one authoritative package pricing configuration shared by frontend and backend.
- Keep design tokens in CSS variables.
- Keep business logic, validation rules and rendering behavior in TypeScript.
- Never store secrets or customer information in content JSON.
- Content updates must not require component changes.
- Document content updates and redeployment in `README.md`.

## UI work

- Use Tailwind CSS, shadcn/ui and Lucide React.
- Use Framer Motion for purposeful transitions and interactive feedback.
- Use Three.js selectively for lightweight visual experiences.
- Dynamically load non-critical animation and WebGL components.
- Provide reduced-motion support and static fallbacks.
- Follow the approved Bagan-inspired Vintage Editorial design.
- Prioritize photography, readability, responsive layouts and accessibility.
- Preserve the approved landing page, package calculator, visual itinerary and inquiry flow.
- Never make essential functionality dependent on animations or WebGL.

## Backend work

- Use Next.js Route Handlers for backend operations.
- `POST /api/inquiries` must validate input, calculate authoritative totals, persist complete inquiry data and return a reference ID.
- Keep pricing and date calculations in reusable, independently testable functions.
- Use shared Zod schemas for client and server validation.
- Calculate nights from check-in and check-out dates using Japan-local calendar dates.
- Calculate package totals from guest count, nights and configured unit prices.
- Never trust client-submitted prices or derived totals.
- Validate golf schedules and rental club preferences.
- Keep errors structured, consistent and safe.
- Return success only after confirmed persistence.

## Google Sheets integration

- Use the official Google Sheets API through server-only modules.
- Keep credentials and spreadsheet configuration in server environment variables.
- Store inquiry records in `Inquiries`, `Golf Schedule` and `Rental Clubs` tabs.
- Link related records using a unique inquiry ID.
- Use atomic batch writes where supported to prevent partial submissions.
- Handle API failures, quotas and duplicate submissions safely.
- Use RAW input handling to prevent spreadsheet formula execution.
- Never expose spreadsheet credentials or private customer records to the browser.

## Security

- Validate all external input on the server.
- Enforce request size limits, spam protection and rate limiting.
- Protect against duplicate submissions and spreadsheet injection.
- Never log credentials, private customer information or raw provider errors.
- Keep Google Sheets private and restrict access to authorized users.
- Do not introduce authentication, payment or an admin dashboard without approval.

## Performance

- Use Next.js Image and next/font.
- Optimize responsive images and prioritize critical assets.
- Lazy-load below-the-fold images and non-critical components.
- Minimize client-side JavaScript and unnecessary dependencies.
- Limit Three.js rendering costs and dispose of unused resources.

Target Lighthouse Performance 90+, LCP ≤ 2.5s, CLS ≤ 0.1 and INP ≤ 200ms.

## Scope and checks

Choose straightforward, readable and maintainable implementations.

- Inspect existing modules and package manifests before adding dependencies.
- Reuse existing code before creating new abstractions.
- Avoid unnecessary refactoring, speculative features and architecture changes.
- Preserve approved business rules and project scope.
- Run `pnpm lint`, `pnpm typecheck`, relevant unit tests and Playwright tests.
- Run `pnpm build` for significant changes.
- Verify responsive layouts, accessibility, pricing, inquiry submission and Google Sheets persistence.
- Do not suppress errors or disable rules to pass checks.
- Report actual verification results and unresolved blockers.
- Update `MEMORY.md` after meaningful completed work.
- Only claim completion when acceptance criteria are satisfied.

## Environment configuration

- Use `.env` for environment-specific configuration and credentials.
- Provide `.env.example` with all required variable names and safe placeholder values.
- Never commit `.env`, `.env.local` or environment-specific secret files.
- Validate required environment variables using Zod in `src/lib/env.ts`.
- Keep server credentials in server-only modules.
- Use `NEXT_PUBLIC_` only for configuration intentionally exposed to the browser.
- Never hardcode API keys, credentials, spreadsheet IDs or deployment-specific URLs.
- Configure production environment variables through Vercel.
- Fail safely when required environment variables are missing or invalid.
- Document environment setup in `README.md`.
- Update `.env.example` whenever environment requirements change.
- Never expose or log environment secrets.