---
name: inquiry-form
description: Implement or test package pricing, stay dates, golf schedule, rental preferences and inquiry UX.
---

# inquiry-form

Use React Hook Form and shared Zod schemas. Derive nights from calendar dates in JST; checkout after checkin, no past checkin, positive integer guests and nights. Use configurable operational limits; do not invent business limits. Price = guests × nights × 400 USD and × 64500 JPY. Included golf and meals per guest-night; transfers once each per stay. Preferred golf dates within stay (including checkout); default next day through checkout, editable. Extra rounds are requests, not automatically priced. Rental yes/no; sets <= guests; each set has men/ladies, regular/stiff, right/left. Collect full name, email, phone, country, additional requests. Review before submit; preserve fields on failure; prevent double click. Show estimate, not booking confirmation. Test 1×1, 2×1, 2×2 and invalid input.
