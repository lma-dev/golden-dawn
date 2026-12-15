import { randomUUID } from "node:crypto";
import { expect, test } from "@playwright/test";
import { inquirySchema } from "../src/lib/inquiry";
import { countNights, defaultGolf, japanToday, quote } from "../src/lib/pricing";

const stay = {
  guests: 2, checkIn: "2090-10-12", checkOut: "2090-10-14", golf: [], rentalRequired: false, rentals: [],
};
const contact = {
  name: "Synthetic booking test", email: "test@example.com", phone: "+81 123456789", country: "Japan", requests: "",
};
const inquiry = { stays: [stay], contact, website: "" };

test("quotes the four reference prices and handles Japan-local calendar dates", () => {
  expect(quote(1, 1)).toEqual({ guestNights: 1, usd: 400, jpy: 64500 });
  expect(quote(2, 1)).toEqual({ guestNights: 2, usd: 800, jpy: 129000 });
  expect(quote(2, 2)).toEqual({ guestNights: 4, usd: 1600, jpy: 258000 });
  expect(quote(4, 3)).toEqual({ guestNights: 12, usd: 4800, jpy: 774000 });
  expect(japanToday(new Date("2026-12-14T15:00:00Z"))).toBe("2026-12-15");
  expect(countNights("2028-02-28", "2028-03-01")).toBe(2);
  expect(defaultGolf(stay.checkIn, 2, stay.guests)).toEqual([
    { date: "2090-10-13", golfers: 2, rounds: 1 },
    { date: "2090-10-14", golfers: 2, rounds: 1 },
  ]);
});

test("validates guest count, dates, editable golf and rental rules", () => {
  const parse = (overrides: object) => inquirySchema.safeParse({ ...inquiry, stays: [{ ...stay, ...overrides }] });
  expect(parse({}).success).toBe(true);
  const blankNames = parse({ guestNames: " \r\n " });
  expect(blankNames.success).toBe(true);
  expect(blankNames.data?.stays[0].guestNames).toBeUndefined();
  expect(parse({ guestNames: " Guest One \r\n\r\n ゲスト二 " }).data?.stays[0].guestNames).toBe("Guest One\nゲスト二");
  expect(parse({ guests: 1, guestNames: "Guest One\nGuest Two" }).success).toBe(false);
  expect(parse({ guests: 0 }).success).toBe(false);
  expect(parse({ checkIn: "2020-01-01" }).success).toBe(false);
  expect(parse({ checkOut: stay.checkIn }).success).toBe(false);
  expect(parse({ golf: [{ date: stay.checkOut, golfers: 2, rounds: 2 }] }).success).toBe(true);
  expect(parse({ golf: [{ date: "2090-10-15", golfers: 2, rounds: 1 }] }).success).toBe(false);
  expect(parse({ golf: [{ date: stay.checkOut, golfers: 3, rounds: 1 }] }).success).toBe(false);
  expect(parse({ rentalRequired: true, rentals: [] }).success).toBe(false);
  expect(parse({ rentalRequired: true, guests: 1, rentals: [
    { type: "men", shaft: "regular", hand: "right" }, { type: "ladies", shaft: "stiff", hand: "left" },
  ] }).success).toBe(false);
});

test("persists the requested fields in one batch and safely handles replay and provider failure", async ({ request, baseURL }) => {
  const reference = randomUUID();
  const data = { ...inquiry, contact: { ...contact, requests: "Please confirm the Ishioka shuttle." }, reference, totalUsd: 1, totalJpy: 1, stays: [
    { ...stay, guestNames: " Guest One\nゲスト二 ", totalUsd: 1, rentalRequired: true, rentals: [{ type: "men", shaft: "regular", hand: "right" }] },
    { ...stay, guestNames: "Guest Three", checkIn: "2090-10-20", checkOut: "2090-10-21" },
  ] };
  const send = (payload: object) => request.post("/api/inquiries", { data: payload, headers: { Origin: baseURL! } });
  const result = await send(data);
  expect(result.status()).toBe(201);
  expect(await result.json()).toEqual({ reference });
  expect((await send(data)).status()).toBe(201);
  expect((await send({ ...data, contact: { ...contact, country: "Singapore" } })).status()).toBe(409);
  expect((await send({ ...data, website: "filled" })).status()).toBe(422);
  const failed = await send({ ...data, reference: randomUUID(), contact: { ...contact, name: "Synthetic provider failure" } });
  expect(failed.status()).toBe(503);
  expect(await failed.json()).toEqual({ error: "temporarily_unavailable" });
  expect((await send({ ...data, padding: "x".repeat(40_000) })).status()).toBe(413);
  expect((await request.post("/api/inquiries", { data })).status()).toBe(403);
});
