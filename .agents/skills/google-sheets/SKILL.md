---
name: google-sheets
description: Configure or review server-side Google Sheets inquiry persistence and sales workflow.
---

# google-sheets

Use Google Sheets API with service account and private spreadsheet; share only with authorized users. Environment variables: GOOGLE_SHEETS_SPREADSHEET_ID, GOOGLE_SERVICE_ACCOUNT_EMAIL, GOOGLE_PRIVATE_KEY. Document setup in README and .env.example without secrets. Tabs: Inquiries (inquiry_id, created_at, status, full_name, email, phone, country, check_in, check_out, guests, nights, total_usd, total_jpy, rental_required, rental_sets, additional_requests, sales_notes); Golf Schedule (inquiry_id, date, golfers, rounds); Rental Clubs (inquiry_id, set_number, type, shaft, hand). Use stable inquiry ID and atomic batch writes where feasible; avoid partial records. Use explicit string values or RAW writes to avoid formula execution; protect exported CSV too. Status NEW, CONTACTED, QUOTED, CONFIRMED. Return success only after persistence. Test with synthetic records. Sheets has no unique constraint: do not claim strong idempotency from lookup alone; document concurrency limitations or use durable atomic deduplication if needed.
