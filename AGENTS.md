# Golden Dawn — Agent Instructions

## Workflow
- Read MEMORY.md before work. Read relevant .agents/skills/*/SKILL.md only as needed.
- Inspect existing code first; reuse components and utilities. Make the smallest coherent change.
- Plan, implement, test, review, then update MEMORY.md with verified progress and blockers.
- Ask before changing approved scope, design, pricing, dependencies with major impact, or deploying publicly.
- Never claim tests, integrations or deployment succeeded without evidence.
- Communicate in Burmese unless requested otherwise; code and public website copy in English.

## Scope
Single-page promotional website for Golden Dawn Golf Resort, Ibaraki, Japan. International golf travellers; inquiry, not confirmed booking. Next.js App Router, TypeScript, Tailwind, React Hook Form, Zod, Google Sheets API, pnpm, Vercel. No payment, authentication, admin dashboard, live FX, live room/tee availability or heavy 3D.

## Engineering rules
Server Components by default; client components only for interaction. Strict types; shared pure pricing and validation functions; server-only secrets. Never trust client totals. Do not log customer PII. Preserve accessibility and performance. Run relevant lint, typecheck, tests and build before declaring completion. Do not overwrite unrelated changes.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
