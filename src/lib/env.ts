import "server-only";
import { z } from "zod";

const sheetsEnv = z.object({
  GOOGLE_SHEETS_SPREADSHEET_ID: z.string().regex(/^[\w-]+$/),
  GOOGLE_SERVICE_ACCOUNT_EMAIL: z.email(),
  GOOGLE_PRIVATE_KEY: z.string().min(1).transform((key) => key.replace(/\\n/g, "\n")),
});

export function readSheetsEnv() {
  const result = sheetsEnv.safeParse(process.env);
  if (!result.success) throw new Error("Google Sheets configuration is unavailable");
  return result.data;
}
