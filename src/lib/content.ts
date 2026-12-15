import { z } from "zod";
import rawSite from "@/content/site.json";
import rawHome from "@/content/home.json";
import rawPackage from "@/content/package.json";
import rawInquiry from "@/content/inquiry.json";

const text = z.string().min(1);
const image = text.startsWith("/assets/");
const coordinates = text.regex(/^-?\d+\.\d+,-?\d+\.\d+$/);
const photoCta = z.object({ image, cta: text });

export const site = z.object({
  brand: text, name: text, japaneseName: text, operator: text, description: text,
  address: text, coordinates, skip: text, primaryNavLabel: text, footerNavLabel: text, menuLabel: text,
  navigation: z.array(z.object({ id: text, label: text })),
}).parse(rawSite);

export const home = z.object({
  hero: photoCta.extend({ mobileImage: image, tagline: text, location: text }),
  experience: z.object({
    heading: text,
    controls: z.object({ previous: text, next: text, choose: text, view: text, advance: text }),
    items: z.array(z.object({
      id: text, title: text, description: text, alt: text, image,
    })).min(3),
  }),
  location: z.object({
    town: text, prefecture: text, shuttle: text, railHeading: text, railConnection: text, shuttleConfirmation: text,
    directions: text, mapTitle: text, mapImage: image,
    mapCredit: text, stationName: text, stationCoordinates: coordinates,
    mapBounds: z.object({ south: z.number(), north: z.number(), west: z.number(), east: z.number() }),
  }),
  closing: photoCta.extend({ heading: text }),
}).parse(rawHome);

export const packageContent = z.object({
  title: text, usd: z.int().positive(), jpy: z.int().positive(), from: text, unit: text, description: text, cta: text,
  heading: text, repeat: text, once: text, transferLabel: text,
  pickup: z.object({ title: text, description: text }),
  dropoff: z.object({ title: text, description: text }),
  inclusions: z.array(z.object({ id: z.enum(["dinner", "hotel", "breakfast", "golf", "lunch"]), label: text })),
  examples: z.array(z.object({ guests: z.int().positive(), nights: z.int().positive() })),
}).parse(rawPackage);

const inquiryStep = z.object({ title: text, description: text });

export const inquiry = {
  ...rawInquiry,
  progressLabel: text.parse(rawInquiry.progressLabel),
  steps: z.tuple([inquiryStep, inquiryStep, inquiryStep, inquiryStep]).parse(rawInquiry.steps),
  headings: z.tuple([text, text, text, text]).parse(rawInquiry.headings),
  labels: z.record(z.string(), text).parse(rawInquiry.labels) as typeof rawInquiry.labels,
  copy: z.record(z.string(), text).parse(rawInquiry.copy) as typeof rawInquiry.copy,
};
