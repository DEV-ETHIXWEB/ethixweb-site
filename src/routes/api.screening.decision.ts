import { createFileRoute } from "@tanstack/react-router";
import type {} from "@tanstack/react-start";
import { getSupabase } from "@/lib/supabase";
import { verifyDecisionToken } from "@/lib/screening/tokens";
import { escapeHtml, DARK, BRAND_RED } from "@/lib/email";
import { checkRateLimitDurable, clientIp } from "@/lib/rate-limit";

// Opened directly from the reviewer's email - a plain HTML page, not JSON,
// since a human clicks this link in their browser. GET only shows a confirm
// button; the decision is applied by the POST that button sends, so an email
// security scanner that pre-fetches links can't approve or reject anyone.
// `extraHtml` is trusted markup built in this file, never user input.
function page(title: string, message: string, extraHtml = "") {
  return `<!doctype html>
<html><head><meta charset="utf-8" /><title>${escapeHtml(title)}</title>
<meta name="robots" content="noindex" />
<style>
  body { margin:0; background:${DARK}; color:#f5efee; font-family:Arial,Helvetica,sans-serif;
    display:flex; align-items:center; justify-content:center; min-height:100vh; }
  .card { max-width:420px; padding:36px; text-align:center; }
  h1 { font-size:20px; margin:0 0 10px; }
  p { font-size:14px; color:#b0a39f; margin:0; }
  .accent { color:${BRAND_RED}; }
  button { margin-top:22px; background:${BRAND_RED}; color:#fff; border:0; border-radius:999px;
    padding:12px 26px; font-size:14px; font-weight:700; cursor:pointer; }
</style></head>
<body><div class="card"><h1 class="accent">${escapeHtml(title)}</h1><p>${escapeHtml(message)}</p>${extraHtml}</div></body></html>`;
}

function html(body: string, status = 200) {
  return new Response(body, { status, headers: { "Content-Type": "text/html" } });
}

type Checked =
  | { ok: false; response: Response }
  | {
      ok: true;
      id: string;
      decision: "approved" | "rejected";
      params: Record<string, string>;
      test: { id: string; status: string; reviewer_decision: string | null; candidate_name: string };
    };

// Shared by GET and POST: rate limit, verify the signed link, load the test.
async function checkDecision(request: Request, params: URLSearchParams): Promise<Checked> {
  if (
    !(await checkRateLimitDurable(`screening-decision:${clientIp(request)}`, 20, 10 * 60 * 1000))
  ) {
    return {
      ok: false,
      response: html(page("Too many requests", "Please try again in a few minutes."), 429),
    };
  }

  const id = params.get("id");
  const decision = params.get("decision");
  const token = params.get("token");
  const exp = params.get("exp");

  if (
    !id ||
    !token ||
    !exp ||
    (decision !== "approved" && decision !== "rejected") ||
    !verifyDecisionToken(id, decision, token, exp)
  ) {
    return {
      ok: false,
      response: html(page("Invalid link", "This review link is invalid or has expired."), 400),
    };
  }

  const supabase = getSupabase();
  const { data: test, error: fetchError } = await supabase
    .from("screening_tests")
    .select("id, status, reviewer_decision, candidate_name")
    .eq("id", id)
    .single();

  if (fetchError || !test) {
    return {
      ok: false,
      response: html(page("Not found", "This candidate's test could not be found."), 404),
    };
  }

  if (test.reviewer_decision) {
    return {
      ok: false,
      response: html(
        page(
          "Already reviewed",
          `${test.candidate_name} was already marked "${test.reviewer_decision}".`,
        ),
      ),
    };
  }

  return { ok: true, id, decision, params: { id, decision, token, exp }, test };
}

export const Route = createFileRoute("/api/screening/decision")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const checked = await checkDecision(request, new URL(request.url).searchParams);
        if (!checked.ok) return checked.response;

        const { decision, params, test } = checked;
        const hidden = Object.entries(params)
          .map(
            ([k, v]) => `<input type="hidden" name="${escapeHtml(k)}" value="${escapeHtml(v)}" />`,
          )
          .join("");
        const label = decision === "approved" ? "Approve for interview" : "Reject candidate";
        const form = `<form method="POST" action="/api/screening/decision">${hidden}<button type="submit">${label}</button></form>`;
        return html(
          page(
            "Confirm your decision",
            `${test.candidate_name}: ${decision === "approved" ? "approve for interview" : "reject"}?`,
            form,
          ),
        );
      },

      POST: async ({ request }) => {
        const form = await request.formData().catch(() => null);
        const params = new URLSearchParams();
        if (form) {
          for (const key of ["id", "decision", "token", "exp"]) {
            const v = form.get(key);
            if (typeof v === "string") params.set(key, v);
          }
        }

        const checked = await checkDecision(request, params);
        if (!checked.ok) return checked.response;
        const { id, decision, test } = checked;

        const { error: updateError } = await getSupabase()
          .from("screening_tests")
          .update({
            status: decision,
            reviewer_decision: decision,
            reviewer_decided_at: new Date().toISOString(),
          })
          .eq("id", id);

        if (updateError) {
          console.error("[api/screening/decision] Supabase update error:", updateError);
          return html(page("Error", "Could not save your decision. Please try again."), 502);
        }

        const verb = decision === "approved" ? "approved for interview" : "rejected";
        return html(page("Saved", `${test.candidate_name} has been ${verb}.`));
      },
    },
  },
});
