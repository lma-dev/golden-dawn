import { defineConfig } from "@playwright/test";

const origin = "http://127.0.0.1:3187";

export default defineConfig({
  testDir: "./tests",
  workers: 1,
  use: {
    baseURL: origin,
    channel: "chromium",
    trace: "retain-on-failure",
  },
  webServer: {
    command: "node --import ./tests/sheets-mock.mjs node_modules/next/dist/bin/next start -H 127.0.0.1 -p 3187",
    url: origin,
    timeout: 30_000,
    reuseExistingServer: false,
    env: {
      NEXT_PUBLIC_SITE_URL: origin,
      GOOGLE_SHEETS_SPREADSHEET_ID: "golden-dawn-test",
      GOOGLE_SERVICE_ACCOUNT_EMAIL: "golf-test@example.com",
      VERCEL: "0",
    },
  },
});
