import { createHmac, timingSafeEqual } from "node:crypto";

// Lets the reviewer approve/reject straight from an email link with no login -
// the token is an HMAC over the test id + decision + expiry, so it can't be
// forged, replayed for a different test, or used after the review window,
// but there's no account system to build or maintain for a two-person review
// flow.
const REVIEW_WINDOW_MS = 14 * 24 * 60 * 60 * 1000; // 14 days

function sign(testId: string, decision: "approved" | "rejected", exp: number): string {
  const secret = process.env.SCREENING_ACTION_SECRET;
  if (!secret) throw new Error("SCREENING_ACTION_SECRET is not configured.");
  return createHmac("sha256", secret).update(`${testId}:${decision}:${exp}`).digest("hex");
}

/** Returns the signed token plus the expiry (ms since epoch) it's bound to -
 * both must be included as query params on the decision link. */
export function signDecisionToken(
  testId: string,
  decision: "approved" | "rejected",
): { token: string; exp: number } {
  const exp = Date.now() + REVIEW_WINDOW_MS;
  return { token: sign(testId, decision, exp), exp };
}

/** `exp` is required: old links issued without an expiry no longer verify,
 * so a leaked link can't stay valid forever. */
export function verifyDecisionToken(
  testId: string,
  decision: "approved" | "rejected",
  token: string,
  exp?: string | null,
): boolean {
  if (!exp) return false;
  const expNum = Number(exp);
  if (!Number.isFinite(expNum) || Date.now() > expNum) return false;

  const expected = sign(testId, decision, expNum);
  const a = Buffer.from(expected);
  const b = Buffer.from(token);
  return a.length === b.length && timingSafeEqual(a, b);
}
