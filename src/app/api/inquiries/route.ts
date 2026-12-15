import { isIP } from "node:net";
import { submissionSchema } from "@/lib/inquiry";
import { persistInquiry } from "@/lib/server/sheets";

const MAX_BYTES = 32 * 1024;
const WINDOW_MS = 60 * 1000;
const RATE_LIMIT = 8;
const buckets = new Map<string, { until: number; requests: number }>();

function rateLimited(request: Request) {
  const forwarded = process.env.VERCEL === "1" ? request.headers.get("x-vercel-forwarded-for") ?? "" : "";
  const key = isIP(forwarded) ? forwarded : "local";
  const now = Date.now();
  for (const [address, bucket] of buckets) {
    if (bucket.until <= now) buckets.delete(address);
  }
  const current = buckets.get(key);
  if (current) return ++current.requests > RATE_LIMIT;
  if (buckets.size >= 4096) return true;
  buckets.set(key, { until: now + WINDOW_MS, requests: 1 });
  return false;
}

class PayloadTooLarge extends Error {}

async function readJson(request: Request): Promise<unknown> {
  if (Number(request.headers.get("content-length")) > MAX_BYTES) throw new PayloadTooLarge();
  if (!request.body) throw new Error("Missing body");

  const reader = request.body.getReader();
  const decoder = new TextDecoder("utf-8", { fatal: true });
  let size = 0;
  let body = "";

  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > MAX_BYTES) throw new PayloadTooLarge();
      body += decoder.decode(value, { stream: true });
    }
    return JSON.parse(body + decoder.decode());
  } catch (error) {
    void reader.cancel().catch(() => {});
    throw error;
  } finally {
    reader.releaseLock();
  }
}

function fail(status: number, code: string, headers?: HeadersInit) {
  return Response.json({ error: code }, { status, headers });
}

export async function POST(request: Request) {
  const origin = request.headers.get("origin");
  // The deployment URL comes from trusted environment configuration.
  const configuredOrigin = URL.parse(process.env.NEXT_PUBLIC_SITE_URL ?? "")?.origin;
  const previewOrigin = process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : undefined;
  if (!origin || ![configuredOrigin, previewOrigin, ...(process.env.VERCEL === "1" ? [] : [new URL(request.url).origin])].includes(origin)) {
    return fail(403, "origin");
  }
  const type = request.headers.get("content-type")?.split(";")[0].trim().toLowerCase();
  if (type !== "application/json") return fail(415, "content_type");
  if (rateLimited(request)) return fail(429, "rate_limited", { "Retry-After": "60" });

  let input: unknown;
  try {
    input = await readJson(request);
  } catch (error) {
    return error instanceof PayloadTooLarge ? fail(413, "payload_too_large") : fail(400, "invalid_json");
  }

  const submission = submissionSchema.safeParse(input);
  if (!submission.success) return fail(422, "invalid_inquiry");

  try {
    if (await persistInquiry(submission.data) === "conflict") return fail(409, "reference_conflict");
    return Response.json({ reference: submission.data.reference }, { status: 201 });
  } catch {
    return fail(503, "temporarily_unavailable");
  }
}
