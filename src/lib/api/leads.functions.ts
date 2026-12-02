import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { normalizeFrom } from "@/lib/form-helpers";

// Lead capture for the /for-programs "Request a demo" form and the /evi
// demo request form.
//
// Each submission is emailed via Resend (https://resend.com). Environment
// variables (set them in Vercel → Project → Settings → Environment Variables):
//
//   RESEND_API_KEY     required  API key from resend.com/api-keys
//   LEAD_NOTIFY_EMAIL  required  where leads are sent; comma-separate for several
//   LEAD_FROM_EMAIL    optional  sender, e.g. "Discovery Ladder <leads@yourdomain.com>".
//                                Must be on a domain verified in Resend. Defaults to
//                                Resend's test sender, which only delivers to the
//                                email address that owns the Resend account.
//
// Replying to the notification email replies straight to the lead.

const DEFAULT_FROM = "Discovery Ladder <onboarding@resend.dev>";

const leadSchema = z.object({
  name: z.string().trim().min(1).max(200),
  email: z.string().trim().email().max(320),
  organization: z.string().trim().min(1).max(200),
  role: z.string().trim().max(200).optional().default(""),
  // Honeypot: real visitors never see or fill this field.
  website: z.string().max(0).optional().default(""),
});

function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

type Row = [label: string, value: string];

function renderEmail(intro: string, rows: Row[]) {
  const text = [
    intro,
    "",
    ...rows.map(([k, v]) => `${k}: ${v}`),
    "",
    "Reply to this email to answer them directly.",
  ].join("\n");
  const html = `
    <div style="font-family:system-ui,-apple-system,sans-serif;font-size:15px;color:#1a1a1a">
      <p>${escapeHtml(intro)}</p>
      <table cellpadding="6" style="border-collapse:collapse">
        ${rows
          .map(
            ([k, v]) =>
              `<tr><td style="color:#666;padding-right:16px">${escapeHtml(k)}</td><td><strong>${escapeHtml(v)}</strong></td></tr>`,
          )
          .join("")}
      </table>
      <p style="color:#666">Reply to this email to answer them directly.</p>
    </div>`;
  return { text, html };
}

/** Email one submission to LEAD_NOTIFY_EMAIL. Throws a visitor-safe error on failure. */
async function notify(message: { subject: string; intro: string; rows: Row[]; replyTo: string }) {
  const apiKey = process.env.RESEND_API_KEY;
  const to = (process.env.LEAD_NOTIFY_EMAIL ?? "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

  if (!apiKey || to.length === 0) {
    console.warn(
      "[lead] RESEND_API_KEY or LEAD_NOTIFY_EMAIL missing; lead not emailed:",
      message.subject,
      Object.fromEntries(message.rows),
    );
    // Locally, let the form succeed so the page can be previewed. In production,
    // fail loudly so a missing setting is noticed instead of silently losing leads.
    if (process.env.NODE_ENV === "production") {
      throw new Error("Could not send your request. Please try again later.");
    }
    return { ok: true };
  }

  const { text, html } = renderEmail(message.intro, message.rows);
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: normalizeFrom(process.env.LEAD_FROM_EMAIL, DEFAULT_FROM),
      to,
      reply_to: message.replyTo,
      subject: message.subject,
      text,
      html,
    }),
  });

  if (!res.ok) {
    console.error("[lead] Resend error", res.status, await res.text().catch(() => ""));
    throw new Error("Could not send your request. Please try again.");
  }
  return { ok: true };
}

export const submitLead = createServerFn({ method: "POST" })
  .inputValidator(leadSchema)
  .handler(async ({ data }) =>
    notify({
      subject: `Demo request: ${data.name} (${data.organization})`,
      intro: "New demo request from the Discovery Ladder programs page.",
      rows: [
        ["Name", data.name],
        ["Email", data.email],
        ["Program / institution", data.organization],
        ["Role", data.role || "—"],
        ["Submitted", new Date().toISOString()],
      ],
      replyTo: data.email,
    }),
  );

// ─── /evi: demo requests, with an optional beta application ──────────────────

const eviRequestSchema = z
  .object({
    name: z.string().trim().min(1).max(200),
    email: z.string().trim().email().max(320),
    institution: z.string().trim().min(1).max(200),
    role: z.string().trim().min(1).max(200),
    program: z.string().trim().min(1).max(300),
    // Ticked when the visitor also wants to apply for the Spring 2027 beta. The form only
    // asks the next two questions in that case.
    applyForBeta: z.boolean().optional().default(false),
    size: z.string().trim().max(200).optional().default(""),
    moduleStart: z.string().trim().max(200).optional().default(""),
    newsletter: z.boolean().optional().default(false),
    // utm_* parameters the visitor arrived with, passed through from the page URL.
    utm: z.record(z.string().max(300)).optional().default({}),
    // Honeypot: real visitors never see or fill this field.
    website: z.string().max(0).optional().default(""),
  })
  .refine((data) => !data.applyForBeta || (data.size !== "" && data.moduleStart !== ""), {
    message: "Class size and start date are needed to apply for the beta.",
    path: ["size"],
  });

export const submitEviRequest = createServerFn({ method: "POST" })
  .inputValidator(eviRequestSchema)
  .handler(async ({ data }) => {
    const applying = data.applyForBeta;
    const utm = Object.entries(data.utm)
      .filter(([key]) => /^utm_[a-z_]{1,40}$/.test(key))
      .slice(0, 10);
    return notify({
      subject: `Evi demo request${applying ? " and beta application" : ""}: ${data.name} (${data.institution})`,
      intro: applying
        ? "Demo request from the Evi page. They also want to apply for the Spring 2027 beta."
        : "Demo request from the Evi page.",
      rows: [
        ["Spring 2027 beta", applying ? "Yes, wants to apply" : "No"],
        ["Name", data.name],
        ["Email", data.email],
        ["Institution", data.institution],
        ["Role", data.role],
        ["Course or program", data.program],
        ...(applying
          ? ([
              ["Students or teams", data.size],
              ["Discovery module starts", data.moduleStart],
            ] as Row[])
          : []),
        ["Educator newsletter", data.newsletter ? "Yes, sign them up" : "No"],
        ...utm,
        ["Submitted", new Date().toISOString()],
      ],
      replyTo: data.email,
    });
  });
