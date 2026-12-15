import "server-only";
import { createHash, sign } from "node:crypto";
import { z } from "zod";
import { readSheetsEnv } from "@/lib/env";
import { resolveGolf, type Submission } from "@/lib/inquiry";
import { countNights } from "@/lib/pricing";

const TOKEN_URL = "https://oauth2.googleapis.com/token";
const SHEETS_SCOPE = "https://www.googleapis.com/auth/spreadsheets";
const schemas = {
  Inquiries: [
    "Full name", "Email address", "Phone number", "Country of residence", "Number of guests",
    "Check-in date", "Check-out date", "Number of nights", "Rental clubs required?",
    "Number of rental sets", "Message / special requests", "Inquiry ID", "Stay number", "Status", "Guest names",
  ],
  "Golf Schedule": ["Inquiry ID", "Golf date", "Number of golfers", "Rounds per golfer", "Stay number"],
  "Rental Clubs": ["Inquiry ID", "Set number", "Club type", "Shaft type", "Hand preference", "Stay number"],
} as const;
type Tab = keyof typeof schemas;
const tabNames = Object.keys(schemas) as Tab[];
const inquiryIdIndex = schemas.Inquiries.indexOf("Inquiry ID");
const digestPrefix = "Golden Dawn retry digest: ";

type Cell = string | number;
type Persistence = "saved" | "conflict";

const tokenResponse = z.object({ access_token: z.string().min(1) });
const spreadsheet = z.object({ sheets: z.array(z.object({
  properties: z.object({ title: z.string(), sheetId: z.number() }),
  data: z.array(z.object({
    startRow: z.number().default(0),
    rowData: z.array(z.object({
      values: z.array(z.object({
        userEnteredValue: z.object({ stringValue: z.string().optional() }).optional(),
        note: z.string().optional(),
      })).default([]),
    })).default([]),
  })).default([]),
})) });

const sheetRequest = new URLSearchParams({
  fields: "sheets(properties(sheetId,title),data(startRow,rowData(values(userEnteredValue,note))))",
});
for (const tab of tabNames) {
  const lastColumn = String.fromCharCode(64 + schemas[tab].length);
  sheetRequest.append("ranges", `'${tab}'!A1:${lastColumn}1`);
}
const idColumn = String.fromCharCode(65 + inquiryIdIndex);
sheetRequest.append("ranges", `'Inquiries'!${idColumn}2:${idColumn}`);

function encode(value: Record<string, unknown>) {
  return Buffer.from(JSON.stringify(value)).toString("base64url");
}

async function accessToken(email: string, key: string) {
  const iat = Math.floor(Date.now() / 1000);
  const claims = encode({ iss: email, scope: SHEETS_SCOPE, aud: TOKEN_URL, iat, exp: iat + 3600 });
  const unsigned = `${encode({ alg: "RS256", typ: "JWT" })}.${claims}`;
  const signature = sign("RSA-SHA256", Buffer.from(unsigned), key).toString("base64url");
  const response = await fetch(TOKEN_URL, {
    method: "POST",
    body: new URLSearchParams({
      grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
      assertion: `${unsigned}.${signature}`,
    }),
    cache: "no-store",
    signal: AbortSignal.timeout(8000),
  });
  if (!response.ok) throw new Error("Google authorization failed");
  return tokenResponse.parse(await response.json()).access_token;
}

function textCell(value: string) {
  // String values remain literal in Sheets; prefix risky text for CSV exports.
  return /^[\s\uFEFF]*[=+@-]|^[\t\r\n]/u.test(value) ? `'${value}` : value;
}

function row(cells: Cell[], retryNote?: string) {
  return {
    values: cells.map((value, index) => ({
      userEnteredValue: typeof value === "string" ? { stringValue: textCell(value) } : { numberValue: value },
      ...(retryNote && index === inquiryIdIndex ? { note: retryNote } : {}),
    })),
  };
}

function buildRows(data: Submission): Record<Tab, Cell[][]> {
  const { reference, contact } = data;
  const tabs: Record<Tab, Cell[][]> = { "Inquiries": [], "Golf Schedule": [], "Rental Clubs": [] };

  data.stays.forEach((stay, index) => {
    const nights = countNights(stay.checkIn, stay.checkOut);
    const stayNumber = index + 1;
    tabs.Inquiries.push([
      contact.name, contact.email, contact.phone, contact.country, stay.guests,
      stay.checkIn, stay.checkOut, nights, stay.rentalRequired ? "Yes" : "No",
      stay.rentals.length, contact.requests, reference, stayNumber, "NEW", stay.guestNames ?? "",
    ]);
    for (const round of resolveGolf(stay, nights)) {
      tabs["Golf Schedule"].push([reference, round.date, round.golfers, round.rounds, stayNumber]);
    }
    stay.rentals.forEach((set, setIndex) => {
      tabs["Rental Clubs"].push([
        reference, setIndex + 1, set.type === "men" ? "Men's" : "Ladies'",
        set.shaft === "regular" ? "Regular Shaft" : "Stiff Shaft",
        set.hand === "right" ? "Right-handed" : "Left-handed", stayNumber,
      ]);
    });
  });
  return tabs;
}

async function writeInquiry(data: Submission, digest: string): Promise<Persistence> {
  const env = readSheetsEnv();
  const token = await accessToken(env.GOOGLE_SERVICE_ACCOUNT_EMAIL, env.GOOGLE_PRIVATE_KEY);
  const base = `https://sheets.googleapis.com/v4/spreadsheets/${env.GOOGLE_SHEETS_SPREADSHEET_ID}`;

  async function sheetsRequest(path: string, init?: RequestInit) {
    const response = await fetch(base + path, {
      ...init,
      headers: { Authorization: `Bearer ${token}`, ...init?.headers },
      cache: "no-store",
      signal: AbortSignal.timeout(10000),
    });
    if (!response.ok) throw new Error("Google Sheets request failed");
    return response.json();
  }

  const { sheets } = spreadsheet.parse(await sheetsRequest(`?${sheetRequest}`));
  const tabs = new Map(sheets.map((sheet) => [sheet.properties.title, sheet]));
  for (const tab of tabNames) {
    const values = tabs.get(tab)?.data.find(({ startRow }) => startRow === 0)?.rowData[0]?.values;
    if (!schemas[tab].every((heading, index) => values?.[index]?.userEnteredValue?.stringValue === heading)) {
      throw new Error("Google Sheets headers do not match the inquiry layout");
    }
  }

  const digestNote = digestPrefix + digest;
  const existing = tabs.get("Inquiries")?.data
    .find(({ startRow }) => startRow === 1)?.rowData
    .flatMap(({ values }) => values.filter(({ userEnteredValue }) => userEnteredValue?.stringValue === data.reference));
  if (existing?.length) return existing.some(({ note }) => note === digestNote) ? "saved" : "conflict";

  const rows = buildRows(data);
  const requests = tabNames.filter((tab) => rows[tab].length > 0).map((tab) => {
    const sheetId = tabs.get(tab)!.properties.sheetId;
    return {
      appendCells: {
        sheetId,
        rows: rows[tab].map((cells, index) => row(cells, tab === "Inquiries" && index === 0 ? digestNote : undefined)),
        fields: "userEnteredValue,note",
      },
    };
  });
  await sheetsRequest(":batchUpdate", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ requests }),
  });
  return "saved";
}

const pending = new Map<string, { digest: string; result: Promise<Persistence> }>();

export async function persistInquiry(data: Submission): Promise<Persistence> {
  const digest = createHash("sha256").update(JSON.stringify(data)).digest("hex");
  const current = pending.get(data.reference);
  if (current) return current.digest === digest ? current.result : "conflict";

  const result = writeInquiry(data, digest);
  pending.set(data.reference, { digest, result });
  try {
    return await result;
  } finally {
    pending.delete(data.reference);
  }
}
