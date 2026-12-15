import { packageContent } from "@/lib/content";

const DAY = 86_400_000;
// Bound the generated schedule for a single inquiry independently of resort availability.
export const MAX_SCHEDULE_DAYS = 3660;

const jstDate = new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Tokyo", year: "numeric", month: "2-digit", day: "2-digit" });
const guestDate = new Intl.DateTimeFormat("en-GB", { timeZone: "UTC", day: "numeric", month: "short", year: "numeric" });

export function japanToday(now = new Date()) {
  return jstDate.format(now);
}

export function displayDate(date: string) {
  return guestDate.format(new Date(`${date}T00:00:00Z`));
}

export function countNights(checkIn: string, checkOut: string) {
  const nights = (Date.parse(`${checkOut}T00:00:00Z`) - Date.parse(`${checkIn}T00:00:00Z`)) / DAY;
  return Number.isInteger(nights) && nights > 0 && nights <= MAX_SCHEDULE_DAYS ? nights : 0;
}

export function quote(guests: number, nights: number) {
  const guestNights = guests * nights;
  return { guestNights, usd: guestNights * packageContent.usd, jpy: guestNights * packageContent.jpy };
}

export function defaultGolf(checkIn: string, nights: number, guests: number) {
  const start = Date.parse(`${checkIn}T00:00:00Z`);
  return Array.from({ length: nights }, (_, index) => ({
    date: new Date(start + (index + 1) * DAY).toISOString().slice(0, 10),
    golfers: guests,
    rounds: 1,
  }));
}

const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
const jpy = new Intl.NumberFormat("en-US", { style: "currency", currency: "JPY" });

export const formatUsd = usd.format;
export const formatJpy = jpy.format;
