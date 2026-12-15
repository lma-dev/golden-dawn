import { z } from "zod";
import { inquiry } from "@/lib/content";
import { countNights, defaultGolf, japanToday, MAX_SCHEDULE_DAYS, quote } from "@/lib/pricing";

const { validation } = inquiry;

const calendarDate = z.iso.date(validation.date);
const positive = z.int(validation.whole).positive(validation.positive);
const guestNames = z.string().max(2000, validation.requests).transform((value) =>
  value.split(/\r\n?|\n/).map((name) => name.trim()).filter(Boolean).join("\n") || undefined,
).optional();
const golf = z.object({ date: calendarDate, golfers: positive, rounds: positive });
const rental = z.object({
  type: z.enum(["men", "ladies"]),
  shaft: z.enum(["regular", "stiff"]),
  hand: z.enum(["right", "left"]),
});

const stay = z.object({
  guests: positive,
  guestNames,
  checkIn: calendarDate,
  checkOut: calendarDate,
  golf: z.array(golf),
  rentalRequired: z.boolean(),
  rentals: z.array(rental),
}).superRefine((stay, ctx) => {
  function issue(path: (string | number)[], message: string) {
    ctx.addIssue({ code: "custom", path, message });
  }

  if (stay.checkIn < japanToday()) issue(["checkIn"], validation.today);
  const nights = countNights(stay.checkIn, stay.checkOut);
  if (!nights && stay.checkOut <= stay.checkIn) issue(["checkOut"], validation.after);
  if (!nights && stay.checkOut > stay.checkIn) issue(["checkOut"], validation.range.replace("{limit}", MAX_SCHEDULE_DAYS.toLocaleString("en-US")));
  if (nights && !Number.isSafeInteger(quote(stay.guests, nights).jpy)) issue(["guests"], validation.guests);
  if (stay.guestNames && stay.guestNames.split("\n").length > stay.guests) issue(["guestNames"], validation.guestNames);
  if (stay.rentalRequired && (stay.rentals.length < 1 || stay.rentals.length > stay.guests)) {
    issue(["rentals"], validation.sets);
  }
  if (!stay.rentalRequired && stay.rentals.length) issue(["rentals"], validation.removeSets);

  const dates = new Set<string>();
  stay.golf.forEach((golf, index) => {
    if (golf.date < stay.checkIn || golf.date > stay.checkOut) issue(["golf", index, "date"], validation.golfDate);
    if (dates.has(golf.date)) issue(["golf", index, "date"], validation.uniqueGolf);
    if (golf.golfers > stay.guests) issue(["golf", index, "golfers"], validation.golfers);
    dates.add(golf.date);
  });
});

const contact = z.object({
  name: z.string().trim().min(1, validation.name).max(120),
  email: z.email(validation.email).trim().max(254),
  phone: z.string().trim().regex(/^\+?[\d ().-]{5,40}$/, validation.phone).refine(
    (value) => value.replace(/\D/g, "").length >= 5, validation.phone,
  ),
  country: z.string().trim().min(1, validation.country).max(120),
  requests: z.string().trim().max(2000, validation.requests),
});

export const inquirySchema = z.object({
  stays: z.array(stay).min(1, validation.stay).check((ctx) => {
    const days = ctx.value.reduce((total, item) => total + countNights(item.checkIn, item.checkOut), 0);
    if (days > MAX_SCHEDULE_DAYS) ctx.issues.push({ code: "custom", input: ctx.value, message: validation.longStay });
    const total = ctx.value.reduce((sum, item) => sum + quote(item.guests, countNights(item.checkIn, item.checkOut)).jpy, 0);
    if (!Number.isSafeInteger(total)) ctx.issues.push({ code: "custom", input: ctx.value, message: validation.largeEstimate });
  }),
  contact,
  website: z.literal(""),
});

export const submissionSchema = inquirySchema.extend({ reference: z.uuid({ version: "v4" }) });

export type Inquiry = z.infer<typeof inquirySchema>;
export type Stay = Inquiry["stays"][number];
export type Submission = z.infer<typeof submissionSchema>;

export function resolveGolf(stay: Stay, nights: number) {
  return stay.golf.length ? stay.golf : defaultGolf(stay.checkIn, nights, stay.guests);
}
