import assert from "node:assert/strict";
import { generateKeyPairSync, verify } from "node:crypto";

const { privateKey, publicKey } = generateKeyPairSync("rsa", { modulusLength: 2048 });
process.env.GOOGLE_PRIVATE_KEY = privateKey.export({ format: "pem", type: "pkcs8" });

const originalFetch = globalThis.fetch;
const records = new Map();
const sheetsUrl = "https://sheets.googleapis.com/v4/spreadsheets/golden-dawn-test";

globalThis.fetch = async (input, init) => {
  const url = String(input);
  if (url === "https://oauth2.googleapis.com/token") {
    const [header, claims, signature] = init.body.get("assertion").split(".");
    assert(verify("RSA-SHA256", Buffer.from(`${header}.${claims}`), publicKey, Buffer.from(signature, "base64url")));
    assert.equal(JSON.parse(Buffer.from(claims, "base64url")).scope, "https://www.googleapis.com/auth/spreadsheets");
    return Response.json({ access_token: "synthetic-token" });
  }

  if (!url.startsWith(sheetsUrl)) return originalFetch(input, init);
  assert.equal(init.headers.Authorization, "Bearer synthetic-token");

  if (url.includes("?fields=")) {
    const headers = {
      Inquiries: [
        "Full name", "Email address", "Phone number", "Country of residence", "Number of guests",
        "Check-in date", "Check-out date", "Number of nights", "Rental clubs required?",
        "Number of rental sets", "Message / special requests", "Inquiry ID", "Stay number", "Status", "Guest names",
      ],
      "Golf Schedule": ["Inquiry ID", "Golf date", "Number of golfers", "Rounds per golfer", "Stay number"],
      "Rental Clubs": ["Inquiry ID", "Set number", "Club type", "Shaft type", "Hand preference", "Stay number"],
    };
    const ranges = new URL(url).searchParams.getAll("ranges");
    assert.deepEqual(ranges, ["'Inquiries'!A1:O1", "'Golf Schedule'!A1:E1", "'Rental Clubs'!A1:F1", "'Inquiries'!L2:L"]);
    return Response.json({ sheets: Object.entries(headers).map(([title, columns], sheetId) => ({
      properties: { title, sheetId },
      data: [
        { rowData: [{ values: columns.map((stringValue) => ({ userEnteredValue: { stringValue } })) }] },
        ...(sheetId === 0 ? [{
          startRow: 1,
          rowData: [...records].map(([stringValue, note]) => ({ values: [{ userEnteredValue: { stringValue }, note }] })),
        }] : []),
      ],
    })) });
  }

  assert(url.endsWith(":batchUpdate"));
  const { requests } = JSON.parse(init.body);
  const inquiryRows = requests[0].appendCells.rows;
  const rows = inquiryRows.map(({ values }) => values.map(({ userEnteredValue }) => userEnteredValue));
  const reference = rows[0][11].stringValue;
  const name = rows[0][0].stringValue;
  if (name === "Synthetic provider failure") return Response.json({}, { status: 503 });

  const note = inquiryRows[0].values[11].note;
  assert.match(note, /^Golden Dawn retry digest: [a-f0-9]{64}$/);
  assert.equal(requests[0].appendCells.fields, "userEnteredValue,note");
  assert(!records.has(reference), "Duplicate append");
  assert.equal(requests[0].appendCells.sheetId, 0);
  assert.equal(requests[1].appendCells.sheetId, 1);

  for (const cells of rows) {
    assert.equal(cells.length, 15);
    assert.equal(cells[11].stringValue, reference);
    assert.equal(cells[13].stringValue, "NEW");
    assert(!("formulaValue" in cells[0]));
  }

  if (name === "Synthetic booking test") {
    assert.equal(rows.length, 2);
    assert.deepEqual(rows.map((cells) => [
      cells[4].numberValue, cells[7].numberValue, cells[8].stringValue, cells[9].numberValue,
    ]), [[2, 2, "Yes", 1], [2, 1, "No", 0]]);
    assert.deepEqual(rows.map((cells) => cells[10].stringValue), [
      "Please confirm the Ishioka shuttle.",
      "Please confirm the Ishioka shuttle.",
    ]);
    assert.deepEqual(rows.map((cells) => cells[14].stringValue), ["Guest One\nゲスト二", "Guest Three"]);
    assert.equal(requests[2].appendCells.sheetId, 2);
    assert.equal(requests[1].appendCells.rows.length, 3);
    assert.equal(requests[2].appendCells.rows.length, 1);
    assert.deepEqual(requests[2].appendCells.rows[0].values.slice(2, 5).map(
      ({ userEnteredValue }) => userEnteredValue.stringValue,
    ), ["Men's", "Regular Shaft", "Right-handed"]);
  }

  records.set(reference, note);
  return Response.json({ replies: requests.map(() => ({})) });
};
