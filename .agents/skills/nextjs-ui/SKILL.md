---
name: nextjs-ui
description: Build Golden Dawn Golf Resort's responsive, photography-first Next.js UI using shadcn/ui, Lucide React, Framer Motion and Three.js, prioritizing readability, visual storytelling and performance.
---

# Build the presentation layer

Read `AGENTS.md`, `MEMORY.md`, the nearest page/component and relevant installed Next.js documentation before implementation.

## Architecture

- Use App Router and Server Components by default.
- Keep Client Components limited to forms, calculators, navigation, animations and interactive scenes.
- Reuse existing components, utilities and design tokens before creating new abstractions.
- Use TypeScript with strict typing and Tailwind CSS.
- Keep business logic separate from presentation components.
- Submit inquiries through Next.js Route Handlers. Never access Google Sheets directly from the browser.

## UI libraries

- **shadcn/ui:** Use for forms, buttons, dialogs, calendars, selects, accordions and accessible interactive components. Customize components to match the approved design.
- **Lucide React:** Use as the primary icon library. Maintain consistent icon sizes and stroke widths. Avoid mixing icon libraries.
- **Framer Motion:** Use for subtle transitions, image reveals, scroll animations and interactive feedback.
- **Three.js:** Use selectively for lightweight, meaningful visual experiences. Avoid unnecessary 3D scenes or decorative effects.

Do not introduce alternative UI or animation libraries without approval.

## Design direction

- Follow the approved Vintage Editorial design inspired by Bagan evening colors.
- Reference Aman and AYANA Villa for photography, composition and information hierarchy.
- Prioritize visual storytelling over lengthy text.
- Use supplied resort photographs. Never invent resort facilities or replace missing photographs without approval.
- Keep layouts simple, modern, attractive and easy to understand.
- Avoid excessive cards, badges, pills, shadows and decorative elements.
- Do not impose a strict luxury aesthetic.

### Design tokens

| Token | Value |
|---|---|
| Background | `#FAF8F3` |
| Foreground | `#201B17` |
| Primary accent | `#B89A62` |
| Secondary background | `#E9E0D2` |
| Decorative accent | `#985C42` |
| Heading font | Cormorant Garamond |
| Body font | Inter |

Centralize design tokens using CSS variables. Avoid hardcoded colors inside components.

## Responsive design

- Follow a mobile-first approach.
- Support mobile, tablet and desktop layouts.
- Maintain readable typography, sufficient spacing and comfortable touch targets.
- Prevent horizontal overflow and layout shifts.
- Provide a sticky estimated-price summary within the mobile inquiry flow.
- Preserve accessible labels, keyboard navigation, focus states and color contrast.
- Include loading, empty, error and success states where applicable.

## Animation and Three.js

- Prefer CSS for simple transitions and Framer Motion for coordinated animations.
- Animate transform and opacity where possible.
- Never delay access to important content for decorative animations.
- Respect `prefers-reduced-motion`.
- Dynamically import Three.js components and load them only when needed.
- Provide static image fallbacks for unsupported devices and reduced-motion preferences.
- Limit geometry, textures, draw calls and device pixel ratio.
- Pause rendering when scenes are outside the viewport or the page is hidden.
- Dispose of geometries, materials, textures and event listeners on unmount.
- Never make pricing, navigation or inquiry functionality dependent on WebGL.

## Design tokens and theming

- Follow the approved Bagan-inspired Vintage Editorial design.
- Use `globals.css` as the single source of truth for design tokens.
- Use shadcn/ui semantic color tokens and Tailwind utilities.
- Never hardcode HEX, RGB or HSL colors inside components.
- Reuse existing color, typography, spacing and radius tokens.
- Customize the Nova preset to match the approved design.
- Maintain WCAG AA color contrast and accessible interaction states.
- Do not introduce new colors or modify the approved palette without approval.
- Keep Three.js and Framer Motion visuals consistent with the shared design tokens.
- Do not store design tokens in content JSON or environment variables.

## Performance

- Use Next.js Image with responsive sizes and optimized formats.
- Prioritize the hero image and lazy-load non-critical images.
- Use `next/font` for font optimization.
- Minimize client-side JavaScript and unnecessary dependencies.
- Avoid autoplay videos, heavy textures and continuous decorative animations.

Performance targets:

- Lighthouse Performance: 90+
- LCP: ≤ 2.5s
- CLS: ≤ 0.1
- INP: ≤ 200ms

## Verification

For meaningful UI changes:

- Run `pnpm lint`, `pnpm typecheck` and `pnpm build`.
- Run relevant unit and Playwright tests.
- Verify desktop and mobile layouts.
- Check accessibility, form interactions and animation fallbacks.
- Verify that visual enhancements do not degrade performance or functionality.
- Report actual test results and unresolved issues.
- Update `MEMORY.md` with verified progress and approved decisions.