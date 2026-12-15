---
name: security-review
description: Review inquiry API, privacy, secrets, validation, abuse prevention and persistence safety.
---

# security-review

Check server-side Zod validation, bounded payloads, authoritative pricing, date and rental constraints, safe errors, no PII in logs, no public spreadsheet or exposed credentials. Use honeypot and appropriate rate limiting; do not rely on process memory for distributed Vercel enforcement. Validate request origin where appropriate. Prevent spreadsheet formula injection and duplicate submissions. Keep secrets out of git and client bundles. Review dependency risks. Report severity, evidence, impact and fix; never claim security guarantees without verification.
