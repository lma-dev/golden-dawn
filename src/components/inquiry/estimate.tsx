import { useReducedMotion } from "framer-motion";
import * as motion from "framer-motion/m";
import { CountUp } from "@/components/ui/count-up";
import { inquiry, packageContent } from "@/lib/content";
import type { Stay } from "@/lib/inquiry";
import { countNights, formatJpy, formatUsd, japanToday, quote } from "@/lib/pricing";

const { labels, copy } = inquiry;
const plural = (value: number, word: string) => `${value} ${word}${value === 1 ? "" : "s"}`;

export function estimateStays(stays: Stay[]) {
  const today = japanToday();
  const empty = { guests: 0, nights: 0, guestNights: 0, usd: 0, jpy: 0 };
  const total = stays.reduce((result, stay) => {
    if (stay.checkIn < today || !Number.isSafeInteger(stay.guests) || stay.guests < 1) return result;
    const nights = countNights(stay.checkIn, stay.checkOut);
    if (!nights) return result;
    const value = quote(stay.guests, nights);
    return {
      guests: result.guests + stay.guests,
      nights: result.nights + nights,
      guestNights: result.guestNights + value.guestNights,
      usd: result.usd + value.usd,
      jpy: result.jpy + value.jpy,
    };
  }, empty);
  return Number.isSafeInteger(total.jpy) ? total : empty;
}

export function EstimateAmount({ usd, jpy }: { usd: number; jpy: number }) {
  const reduced = useReducedMotion();
  return (
    <motion.span
      className="estimate-amount"
      initial={reduced ? false : { opacity: 0.78, y: 4 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2, ease: "easeOut" }}
    >
      <strong><CountUp value={usd} format="usd" /></strong><span><CountUp value={jpy} format="jpy" /></span>
    </motion.span>
  );
}

export function Estimate({ stays }: { stays: Stay[] }) {
  const value = estimateStays(stays);
  return (
    <aside id="estimate" tabIndex={-1} className="estimate" aria-label={labels.package}>
      <div className="estimate-header">
        <p className="gold-italic">{labels.package}</p>
        {value.nights > 0 && stays.length === 1 &&
          <p>{plural(value.guests, labels.guest)} · {plural(value.nights, labels.night)}</p>}
      </div>
      <dl className="estimate-counts">
        {[labels.dinners, labels.breakfasts, labels.golfRounds, labels.lunches].map((label) => (
          <div key={label}><dt>{label}</dt><dd><CountUp value={value.guestNights} /></dd></div>
        ))}
      </dl>
      <p className="estimate-transfer">+ {copy.transfer}</p>
      <div className="estimate-total" aria-live="polite" aria-atomic="true">
        <span>{labels.estimate}</span>
        {value.usd ? <EstimateAmount usd={value.usd} jpy={value.jpy} /> : <p>{copy.estimateEmpty}</p>}
      </div>
      <p className="estimate-note">{copy.estimateNote}</p>
      <details className="estimate-examples">
        <summary>{labels.examples}</summary>
        <ul>
          {packageContent.examples.map(({ guests, nights }) => {
            const total = quote(guests, nights);
            return <li key={`${guests}-${nights}`}>{plural(guests, labels.guest)} · {plural(nights, labels.night)} — {formatUsd(total.usd)} / {formatJpy(total.jpy)}</li>;
          })}
        </ul>
      </details>
    </aside>
  );
}
