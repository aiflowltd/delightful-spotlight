import { useState, type FormEvent } from "react";
import { submitEviRequest } from "@/lib/api/leads.functions";
import { EVI_CTA } from "@/lib/evi-cta";
import { EMAIL_HINT, friendlyError, isValidEmail } from "@/lib/form-helpers";

const field =
  "mt-1.5 w-full rounded-sm border bg-background px-3 py-2.5 text-[15px] text-ink outline-none focus:border-[var(--violet)] focus-visible:ring-2 focus-visible:ring-[var(--violet)]/25";

function Field({
  label,
  name,
  className = "",
  ...input
}: { label: string; name: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  const id = `evi-${name}`;
  return (
    <div className={className}>
      <label htmlFor={id} className="text-[13px] font-medium text-ink">
        {label}
      </label>
      <input
        id={id}
        name={name}
        required
        className={field}
        style={{ borderColor: "var(--rule)" }}
        {...input}
      />
    </div>
  );
}

/**
 * The demo request form at the bottom of the Evi page. Ticking "Apply for the Spring
 * 2027 beta" reveals the two questions that only matter for an application.
 */
export function EviDemoForm({ utm }: { utm: Record<string, string> }) {
  const [applying, setApplying] = useState(false);
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [error, setError] = useState("");
  const [emailError, setEmailError] = useState("");

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const text = (key: string) => String(form.get(key) ?? "");
    if (!isValidEmail(text("email"))) {
      setEmailError(EMAIL_HINT);
      return;
    }
    setEmailError("");
    setStatus("sending");
    setError("");
    try {
      await submitEviRequest({
        data: {
          name: text("name"),
          email: text("email"),
          institution: text("institution"),
          role: text("role"),
          program: text("program"),
          applyForBeta: applying,
          // Only asked, and only sent, with an application.
          size: applying ? text("size") : "",
          moduleStart: applying ? text("moduleStart") : "",
          newsletter: form.get("newsletter") === "on",
          utm,
          website: text("website"),
        },
      });
      setStatus("sent");
    } catch (err) {
      setStatus("error");
      setError(friendlyError(err));
    }
  }

  const card = "w-full bg-background text-ink rounded-sm p-6 sm:p-8";

  if (status === "sent") {
    return (
      <div className={card} role="status">
        <h3 className="font-display text-2xl leading-snug">Thanks. We will be in touch.</h3>
        <p className="mt-2 text-[15px] text-muted-foreground">
          {applying
            ? "Your demo request and your application for the Spring 2027 beta are in."
            : "Your demo request is in."}
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className={card} aria-labelledby="evi-demo-form-title">
      <h3 id="evi-demo-form-title" className="font-display text-2xl leading-snug">
        {EVI_CTA}
      </h3>

      <div className="mt-6 grid sm:grid-cols-2 gap-x-4 gap-y-4">
        <Field label="Name" name="name" autoComplete="name" />
        <div>
          <label htmlFor="evi-email" className="text-[13px] font-medium text-ink">
            Email
          </label>
          <input
            id="evi-email"
            name="email"
            type="email"
            required
            autoComplete="email"
            aria-invalid={emailError ? true : undefined}
            aria-describedby={emailError ? "evi-email-error" : undefined}
            onChange={() => emailError && setEmailError("")}
            className={field}
            style={{ borderColor: emailError ? "var(--red)" : "var(--rule)" }}
          />
          {emailError ? (
            <p id="evi-email-error" className="mt-1.5 text-xs" style={{ color: "var(--red)" }}>
              {emailError}
            </p>
          ) : null}
        </div>
        <Field label="Institution" name="institution" autoComplete="organization" />
        <Field label="Role" name="role" autoComplete="organization-title" />
        <Field label="Course or program" name="program" className="sm:col-span-2" />
        {/* Honeypot: hidden from people, filled in by bots */}
        <input
          type="text"
          name="website"
          tabIndex={-1}
          autoComplete="off"
          aria-hidden="true"
          className="hidden"
        />
      </div>

      <div className="mt-6">
        <label className="flex items-start gap-2.5 text-[15px] font-medium text-ink cursor-pointer">
          <input
            type="checkbox"
            name="applyForBeta"
            checked={applying}
            onChange={(e) => setApplying(e.target.checked)}
            aria-controls="evi-beta-fields"
            aria-expanded={applying}
            className="mt-1 h-4 w-4 shrink-0 accent-[var(--violet)]"
          />
          <span>Apply for the Spring 2027 beta</span>
        </label>
        <div id="evi-beta-fields">
          {applying ? (
            <div
              className="mt-4 grid sm:grid-cols-2 gap-x-4 gap-y-4 border-l-2 pl-4"
              style={{ borderColor: "var(--violet)" }}
            >
              <Field label="Number of students or teams" name="size" />
              <Field label="When the discovery module starts" name="moduleStart" />
            </div>
          ) : null}
        </div>
        <label className="mt-4 flex items-start gap-2.5 text-sm text-muted-foreground cursor-pointer">
          <input
            type="checkbox"
            name="newsletter"
            className="mt-0.5 h-4 w-4 shrink-0 accent-[var(--violet)]"
          />
          <span>Send me the For Educators &amp; Accelerators newsletter (optional)</span>
        </label>
      </div>

      <button
        type="submit"
        disabled={status === "sending"}
        className="mt-6 w-full px-5 py-3 text-white text-base font-medium transition-opacity hover:opacity-90 disabled:opacity-60"
        style={{ background: "var(--violet)" }}
      >
        {status === "sending" ? "Sending…" : EVI_CTA}
      </button>
      {status === "error" ? (
        <p className="mt-3 text-sm" style={{ color: "var(--red)" }} role="alert">
          {error}
        </p>
      ) : null}
    </form>
  );
}
