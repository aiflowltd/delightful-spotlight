import { useMemo, useState, type ReactNode } from "react";
import { createFileRoute, Link, useLocation } from "@tanstack/react-router";
import { SiteNav } from "@/components/SiteNav";
import { SocialLinks } from "@/components/SocialLinks";
import { AudienceReel, type AudienceCard } from "@/components/AudienceReel";
import { EviHeroLoop } from "@/components/EviHeroLoop";
import { EviRequestForm } from "@/components/EviRequestForm";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { EVI_INTENT_LABEL, type EviIntent } from "@/lib/evi-intents";

// ─────────────────────────────────────────────────────────────────────────────
// LINKS
// ─────────────────────────────────────────────────────────────────────────────

/** External registration form. Leave empty to use the form at the bottom of this page. */
const BETA_FORM_URL = "";
/** Demo booking link. Leave empty to take demo requests through the form on this page. */
const DEMO_URL = "";
/** For Educators & Accelerators newsletter. The link stays hidden while this is empty. */
const NEWSLETTER_URL = "";
/** Shown in the footer. Leave empty to hide. */
const CONTACT_EMAIL = "darren.yee@nyu.edu";

// ─────────────────────────────────────────────────────────────────────────────
// CONTENT
// Anything left empty ("") is hidden on the live page. Open /evi?draft=1 to see
// every unfilled slot marked in place.
// ─────────────────────────────────────────────────────────────────────────────

/** Hero headline. The page shows the first; /evi?h=2, ?h=3 and ?h=4 show the alternates. */
const headlines: [lead: string, accent: string][] = [
  ["Customer discovery interviews,", "graded."],
  ["You assign the interviews.", "Evi reads every one."],
  ["Grade the interview,", "not the slide about it."],
  ["See what happened", "in the interview."],
];

/** The small line under the hero buttons. */
const TRUST_LINE = "Opening to a select group of courses and programs for Spring 2027.";

/**
 * Images. Put each one in /public/evi/ and set `src` (plus `alt`, and `width`/`height`
 * in pixels). A slot with no `src` shows a labeled frame. The images are rendered from
 * the SVGs in /design/evi/ with the site's fonts. The hero is not an image: it is the
 * animated loop in src/components/EviHeroLoop.tsx.
 */
interface Shot {
  src: string;
  alt: string;
  width?: number;
  height?: number;
  /** What the capture should show. Used as the label on the empty frame. */
  brief: string;
  /** Shape of the empty frame. */
  ratio: string;
  /** Small line under the image, for example to mark a redrawn example. */
  note?: string;
  /** Optional taller version of the image, shown instead on screens under 768px. */
  phone?: { src: string; width?: number; height?: number; ratio: string };
}

/** Shown under images that are simplified redraws of a report, not captures. "" hides it. */
const ILLUSTRATIVE = "Illustrative example";

const shots: Record<2 | 3 | 4 | 5, Shot> = {
  2: {
    src: "/evi/line-by-line-feedback.webp",
    alt: "Illustrative line-by-line feedback. The student's question “Would this save your staff time each week?” is highlighted and noted as a leading question. A card titled Questions you could have asked lists “How do you handle reminders today?” and “When was the last reminder missed?”",
    width: 1600,
    height: 1100,
    note: ILLUSTRATIVE,
    brief:
      "Transcript callouts with a quoted moment, plus the “Questions you could have asked” list",
    ratio: "16 / 11",
  },
  3: {
    src: "/evi/interview-score.webp",
    alt: "Illustrative Interview Score of 3 out of 5, with ratings for three areas: Open questions, no selling; Past behavior; and Discovery, not pitching. The weakest area carries the advice “Ask how they handle it before you pitch.”",
    width: 1600,
    height: 1100,
    note: ILLUSTRATIVE,
    brief: "Interview Score panel with the per-area ratings",
    ratio: "16 / 11",
  },
  4: {
    src: "/evi/evidence-score.webp",
    alt: "Illustrative Evidence Score. A five-level Pain Scale runs from Not a Problem to Hair on Fire, with 3 out of 5, Nice to Have, selected. One customer quote, “We call patients ourselves,” is marked as supporting evidence. Another, “That would be nice,” is flagged as a possible false positive.",
    width: 1600,
    height: 1100,
    note: ILLUSTRATIVE,
    brief:
      "Evidence Score with the Pain Scale level, the supporting quotes, and one flagged false positive",
    ratio: "16 / 11",
  },
  5: {
    src: "/evi/class-view.webp",
    alt: "Illustrative class dashboard with sample data for a course of six teams: 52 interviews submitted, 12 of them in the last 7 days. A Pain Scale breakdown shows most interviews at Nice to Have. A summary notes that one team is pitching and one has not interviewed this week. A table lists each team's interview count, recent activity, spread of evidence and average Interview Score, with those two teams highlighted.",
    width: 2400,
    height: 1462,
    note: ILLUSTRATIVE,
    brief:
      "Cohort dashboard, full width: interview counts per team, how recently, who needs a conversation, and how the class is scoring",
    ratio: "2400 / 1462",
    // Same sample data, restacked for narrow screens. Source: /design/evi/class-view-phone.svg
    phone: { src: "/evi/class-view-phone.webp", width: 1200, height: 1936, ratio: "1200 / 1936" },
  },
};

/** Section 2. The problem, stated plainly, then what Evi does about it in one sentence. */
const PROBLEM_LEAD = [
  "Customer discovery is a core part of the entrepreneurship curriculum.",
  "But instructors rarely know three things.",
];
const problemQuestions = [
  "Did the interview really happen?",
  "Did the student run it well?",
  "Did the student hear what the customer actually said?",
];
const SOLUTION_LINE = "Evi makes every interview auditable, actionable, and graded in detail.";

interface Feature {
  title: string;
  body: string;
  shot: 2 | 3 | 4 | 5;
  /** Stack the copy above the image and give the image the full width. */
  wide?: boolean;
  /** Optional proof line under the copy. Only fill in once Darren has approved it. */
  proof?: string;
}

const features: Feature[] = [
  {
    title: "Line-by-line feedback on every interview",
    body: "Evi marks the moments that mattered in each transcript, such as a leading question or a pitch that slipped in. Every note quotes the student's own words, and each report ends with questions they could have asked.",
    shot: 2,
    // Awaiting approval: "In one fall 2026 class, 16 of 25 student reflections singled
    // out the line-level feedback and suggested questions."
    proof: "",
  },
  {
    title: "An Interview Score for how the interview was run",
    body: "A score from 1 to 5 for habits you already teach, such as open questions over leading ones, discovery over pitching, and past behavior over hypotheticals. Students see where they lost points and what to try next time.",
    shot: 3,
  },
  {
    title: "An Evidence Score that catches happy ears",
    body: "Students hear what they hope to hear. Evi scores what the customer said on a five-level Pain Scale, from Not a Problem to Hair on Fire, shows the quotes behind the score, and flags polite answers that only sound like validation. It also checks whether the person interviewed fits the customer the team says it is targeting.",
    shot: 4,
    // Awaiting approval: "Founders who had reported more than 100 interviews saw on
    // first use that they had been pitching."
    proof: "",
  },
  {
    title: "Automatic counts for your class",
    body: "Self-reported tallies are gone. The dashboard shows how many real interviews each team has submitted, how recently, and how the class is scoring. You know who needs a conversation without opening a transcript.",
    shot: 5,
    wide: true,
    // Awaiting approval: "In one class pilot, the completion check caught two
    // five-minute interviews and one that was mostly a pitch."
    proof: "",
  },
];

/** Card 5 is optional. Delete it to drop it from the reel. */
const audiences: AudienceCard[] = [
  {
    title: "Lean LaunchPad, Hacking for X, and other customer discovery courses",
    line: "From a 25-student seminar to a 300-student intro course. Every interview gets feedback, and you get the count.",
  },
  {
    title: "Accelerators and entrepreneurship centers",
    line: "Dozens or hundreds of teams and a small staff. See which teams are doing real discovery before you spend coaching hours.",
  },
  {
    title: "I-Corps-style programs",
    line: "Cohorts with an interview requirement. See the count, and the quality behind each interview.",
  },
  {
    title: "Capstones and project courses",
    line: "Any course where students interview customers or users as part of the work.",
  },
  {
    title: "Program admissions and competitions",
    line: "Ask applicants to show their interviews. Select on evidence of the work.",
  },
];

const steps = [
  {
    title: "Students upload a transcript.",
    body: "They record the interview with any notetaker and paste the transcript into Evi.",
  },
  {
    title: "Evi returns the report.",
    body: "Line-by-line feedback, an Interview Score, and an Evidence Score arrive right after upload.",
  },
  {
    title: "You check the dashboard.",
    body: "Counts and scores for the whole class update as students submit.",
  },
];

/**
 * Proof. Paste each supplied quote with the person's name, title, and institution.
 * A card shows once it has a quote and a name; the whole section stays hidden until
 * at least one quote or stat is filled in. Never write stand-ins.
 */
const quotes = [
  { quote: "", name: "", title: "", institution: "" },
  { quote: "", name: "", title: "", institution: "" },
  { quote: "", name: "", title: "", institution: "" }, // optional third
];

/** Optional stat strip above the quotes. Current counts from the Evi admin view. */
const stats = [
  { value: "", label: "interviews scored" },
  { value: "", label: "teams" },
  { value: "", label: "courses and programs" },
];

/** An entry with an empty answer is left off the page. */
const faqs: { q: string; a: string; note?: string }[] = [
  {
    q: "Do I have to change my syllabus or adopt a new framework?",
    a: "No. Evi works with the interview assignment you already give. Students upload transcripts and you keep teaching your course.",
  },
  {
    q: "How do students get a transcript?",
    a: "They record the conversation with a notetaker or their meeting tool, with the interviewee's consent, and paste the transcript into Evi.",
  },
  {
    q: "Do the scores count toward the course grade?",
    a: "That is your call. Evi grades the interview. The scores are feedback for the student and a signal for you. One simple setup is to grade the course on completed interviews and use the scores for coaching.",
  },
  {
    q: "Will hard scores discourage students?",
    a: "Most interviews land in the middle of the Pain Scale, and that is expected. A low Evidence Score on a well-run interview is a real finding about the idea. The Interview Score is the one students control, and it tells them what to do next time.",
  },
  {
    q: "Can students fake it or game it?",
    a: "Evi separates out summaries and email exchanges, so they are not counted as interviews. It does not yet check for AI-written transcripts. It gives you a signal. It is not a proctor.",
  },
  {
    q: "Does Evi replace instructor or coach feedback?",
    a: "No. Evi does the first read of every transcript so your time goes to the students and teams who need it. You stay the judge.",
  },
  {
    q: "Does Evi simulate customers?",
    a: "No. Evi does not generate synthetic interviews or customer data. It scores real conversations with real people, and it points the AI at how the student ran the interview.",
  },
  {
    q: "How is student and interviewee data handled?",
    // To be written after NYU counsel review: where transcripts are stored, who can
    // see them, which AI provider processes them, whether data trains any model, and
    // consent expectations. Do not claim certifications.
    a: "",
    note: "Answer to be written after NYU counsel review",
  },
  {
    q: "What does the beta include, and what does it cost?",
    a: "The Spring 2027 beta is open to NYU courses and programs, and it is free. It includes group onboarding, instructor dashboard access, and regular office hours. In return we ask for feedback. If you teach elsewhere, you can still register and we will be in touch when it opens to other schools.",
    note: "Confirm terms",
  },
];

const FOOTER_LINE = "Evi is developed at the NYU Leslie Entrepreneurial Institute.";
/** Ownership and copyright line, once the wording is settled. */
const FOOTER_LEGAL_LINE = "";

// ─────────────────────────────────────────────────────────────────────────────

const TITLE = "Evi: feedback on every customer discovery interview";
const DESCRIPTION =
  "Evi gives students line-by-line feedback and two scores on every customer discovery interview, and gives instructors a live count of who is doing the work.";

export const Route = createFileRoute("/evi")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
    ],
    links: [
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,400;0,9..144,500;0,9..144,600;1,9..144,400;1,9..144,500&family=IBM+Plex+Mono:wght@400;500&family=Inter:wght@400;500;600&display=swap",
      },
    ],
  }),
  component: EviPage,
});

const RULE = { borderColor: "var(--rule)" };
const TINT = "#F5F4F8";

const btnPrimary =
  "inline-flex items-center justify-center px-5 py-3 text-white text-base font-medium transition-opacity hover:opacity-90";
const btnSecondary =
  "inline-flex items-center justify-center px-5 py-2.5 border-2 text-base font-medium text-ink transition-colors hover:bg-[var(--violet-tint)]";

/** Where a call to action goes: an outside form, or the form on this page. */
interface Cta {
  href: string;
  external: boolean;
  onClick?: () => void;
}

/** Carry the visitor's utm_* parameters through to an outside form. */
function withUtm(url: string, utm: Record<string, string>) {
  try {
    const target = new URL(url);
    for (const [key, value] of Object.entries(utm)) {
      if (!target.searchParams.has(key)) target.searchParams.set(key, value);
    }
    return target.toString();
  } catch {
    return url;
  }
}

function CtaLink({
  cta,
  className,
  style,
  children,
}: {
  cta: Cta;
  className: string;
  style?: React.CSSProperties;
  children: ReactNode;
}) {
  return (
    <a
      href={cta.href}
      onClick={cta.onClick}
      {...(cta.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      className={className}
      style={style}
    >
      {children}
    </a>
  );
}

/** Small marker for open items. Only rendered in the draft view. */
function Open({ children }: { children: ReactNode }) {
  return (
    <span
      className="inline-block align-middle font-mono text-[11px] leading-none px-1.5 py-1 border border-dashed"
      style={{ borderColor: "var(--red)", color: "var(--red)" }}
    >
      {children}
    </span>
  );
}

function Screenshot({ n }: { n: keyof typeof shots }) {
  const shot = shots[n];
  if (shot.src) {
    return (
      <figure>
        <picture className="block">
          {shot.phone?.src ? (
            <source
              media="(max-width: 767px)"
              srcSet={shot.phone.src}
              width={shot.phone.width}
              height={shot.phone.height}
            />
          ) : null}
          <img
            src={shot.src}
            alt={shot.alt}
            width={shot.width}
            height={shot.height}
            loading="lazy"
            className="w-full h-auto rounded-sm border shadow-[0_12px_32px_-12px_rgba(20,20,40,0.25)]"
            style={RULE}
          />
        </picture>
        {shot.note ? (
          <figcaption className="mt-3 font-mono text-[11px] text-muted-foreground">
            {shot.note}
          </figcaption>
        ) : null}
      </figure>
    );
  }
  return (
    <div
      role="img"
      aria-label={`Screenshot ${n} goes here: ${shot.brief}`}
      className="w-full grid place-items-center rounded-sm border border-dashed p-6 text-center aspect-(--ratio-phone) md:aspect-(--ratio)"
      style={
        {
          "--ratio": shot.ratio,
          "--ratio-phone": shot.phone?.ratio ?? shot.ratio,
          borderColor: "#c9c6d3",
          background: `repeating-linear-gradient(135deg, transparent 0 11px, rgb(93 48 146 / 0.035) 11px 12px), ${TINT}`,
        } as React.CSSProperties
      }
    >
      <div className="max-w-[19rem]">
        <div className="font-mono text-xs uppercase tracking-[0.14em] text-muted-foreground">
          Screenshot {n}
        </div>
        <p className="mt-3 font-display italic text-lg leading-snug text-ink">{shot.brief}</p>
      </div>
    </div>
  );
}

function Hero({
  headline,
  beta,
  demo,
  draft,
}: {
  headline: number;
  beta: Cta;
  demo: Cta;
  draft: boolean;
}) {
  const [lead, accent] = headlines[headline] ?? headlines[0];
  return (
    <section className="border-b" style={RULE}>
      <div className="mx-auto max-w-6xl px-6 pt-12 pb-16 lg:pt-20 lg:pb-24 grid lg:grid-cols-[1.05fr_1fr] gap-12 lg:gap-14 items-center">
        <div>
          <p className="chip">For entrepreneurship educators and accelerators</p>
          <h1 className="mt-5 font-display font-semibold text-[2.5rem] sm:text-[3.4rem] lg:text-[3.75rem] leading-[1.02] tracking-[-0.04em] [text-wrap:balance]">
            {lead}{" "}
            <span className="block" style={{ color: "var(--violet)" }}>
              {accent}
            </span>
          </h1>
          <p className="mt-7 text-base sm:text-lg leading-relaxed text-muted-foreground max-w-xl">
            Evi gives students line-by-line feedback and two scores on every customer discovery
            interview. You get a live count of who is doing the work.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <CtaLink cta={beta} className={btnPrimary} style={{ background: "var(--violet)" }}>
              {EVI_INTENT_LABEL.beta}
            </CtaLink>
            <CtaLink cta={demo} className={btnSecondary} style={{ borderColor: "var(--ink)" }}>
              {EVI_INTENT_LABEL.demo}
            </CtaLink>
          </div>
          <p className="mt-8 max-w-xl font-mono text-xs leading-relaxed text-muted-foreground [text-wrap:balance]">
            {TRUST_LINE}
          </p>
        </div>
        <EviHeroLoop note={ILLUSTRATIVE} />
      </div>
    </section>
  );
}

function Problem() {
  return (
    <section className="border-b" style={{ ...RULE, background: TINT }}>
      <div className="mx-auto max-w-6xl px-6 py-20 lg:py-24">
        <div className="grid lg:grid-cols-[0.95fr_1.05fr] gap-10 lg:gap-16 items-start">
          <h2 className="font-display font-semibold text-[2rem] sm:text-[2.6rem] leading-[1.06] tracking-[-0.03em] [text-wrap:balance]">
            {PROBLEM_LEAD[0]}{" "}
            <span className="block mt-3 sm:mt-4 text-muted-foreground">{PROBLEM_LEAD[1]}</span>
          </h2>
          <ol className="border-t lg:mt-2" style={{ borderColor: "#d9d6e0" }}>
            {problemQuestions.map((question, i) => (
              <li
                key={question}
                className="flex items-baseline gap-5 border-b py-5 sm:py-6"
                style={{ borderColor: "#d9d6e0" }}
              >
                <span
                  className="font-display text-2xl sm:text-[1.75rem] w-6 shrink-0"
                  style={{ color: "var(--violet)" }}
                  aria-hidden="true"
                >
                  {i + 1}
                </span>
                <span className="font-display text-[1.4rem] sm:text-[1.75rem] leading-[1.15] tracking-tight text-ink">
                  {question}
                </span>
              </li>
            ))}
          </ol>
        </div>
        <p
          className="mt-12 lg:mt-16 max-w-4xl pl-5 sm:pl-6 border-l-4 font-display font-medium text-[1.7rem] sm:text-[2.4rem] leading-[1.12] tracking-[-0.02em] [text-wrap:balance]"
          style={{ borderColor: "var(--violet)", color: "var(--violet)" }}
        >
          {SOLUTION_LINE}
        </p>
      </div>
    </section>
  );
}

function FeatureCopy({
  feature,
  index,
  draft,
  wide = false,
}: {
  feature: Feature;
  index: number;
  draft: boolean;
  wide?: boolean;
}) {
  const heading = (
    <div>
      <div className="font-display text-4xl" style={{ color: "var(--violet)" }}>
        {String(index + 1).padStart(2, "0")}
      </div>
      <h3 className="mt-4 font-display text-2xl sm:text-[1.9rem] leading-[1.12] [text-wrap:balance]">
        {feature.title}
      </h3>
    </div>
  );
  const body = (
    <div>
      <p className="max-w-xl text-[1.0625rem] leading-[1.7] text-muted-foreground">
        {feature.body}
      </p>
      {feature.proof ? (
        <p
          className="mt-5 max-w-xl pl-4 border-l-2 text-[0.95rem] leading-relaxed text-ink"
          style={{ borderColor: "var(--violet)" }}
        >
          {feature.proof}
        </p>
      ) : null}
      {draft && feature.proof === "" ? (
        <p className="mt-5">
          <Open>Proof line, pending approval</Open>
        </p>
      ) : null}
    </div>
  );
  // Wide: heading on the left, copy on the right, both sitting on the image below.
  return wide ? (
    <div className="grid lg:grid-cols-2 gap-4 lg:gap-16 items-end">
      {heading}
      {body}
    </div>
  ) : (
    <div className="space-y-4">
      {heading}
      {body}
    </div>
  );
}

function Features({ draft, beta, demo }: { draft: boolean; beta: Cta; demo: Cta }) {
  return (
    <section className="border-b" style={RULE}>
      <div className="mx-auto max-w-6xl px-6 py-20 lg:py-24">
        <h2 className="max-w-3xl font-display text-3xl sm:text-[2.5rem] leading-[1.1] tracking-tight [text-wrap:balance]">
          Feedback on every interview. A clear view of the whole class.
        </h2>
        <div className="mt-14 lg:mt-20 space-y-16 lg:space-y-24">
          {features.map((feature, i) =>
            feature.wide ? (
              <article key={feature.title}>
                <FeatureCopy feature={feature} index={i} draft={draft} wide />
                <div className="mt-8 lg:mt-12">
                  <Screenshot n={feature.shot} />
                </div>
              </article>
            ) : (
              <article
                key={feature.title}
                className="grid lg:grid-cols-2 gap-8 lg:gap-16 items-center"
              >
                <div className={i % 2 === 0 ? "lg:order-2" : ""}>
                  <FeatureCopy feature={feature} index={i} draft={draft} />
                </div>
                <Screenshot n={feature.shot} />
              </article>
            ),
          )}
        </div>

        <div
          className="mt-16 lg:mt-24 flex flex-col md:flex-row md:items-center md:justify-between gap-6 border-2 p-6 sm:p-8"
          style={{ borderColor: "var(--ink)" }}
        >
          <p className="font-display text-2xl sm:text-[1.75rem] leading-snug tracking-tight text-ink">
            Teaching customer discovery at NYU this spring?
          </p>
          <div className="flex flex-wrap items-center gap-3 md:shrink-0">
            <CtaLink cta={beta} className={btnPrimary} style={{ background: "var(--violet)" }}>
              {EVI_INTENT_LABEL.beta}
            </CtaLink>
            <CtaLink cta={demo} className={btnSecondary} style={{ borderColor: "var(--ink)" }}>
              {EVI_INTENT_LABEL.demo}
            </CtaLink>
          </div>
        </div>
      </div>
    </section>
  );
}

function Audiences() {
  return (
    <section className="border-b" style={{ ...RULE, background: TINT }}>
      <div className="mx-auto max-w-6xl px-6 py-20 lg:py-24">
        <h2 className="max-w-3xl font-display text-3xl sm:text-[2.5rem] leading-[1.1] tracking-tight [text-wrap:balance]">
          For any program that assigns customer discovery.
        </h2>
        <div className="mt-12">
          <AudienceReel cards={audiences} label="Who Evi is for" />
        </div>
      </div>
    </section>
  );
}

function HowItWorks() {
  return (
    <section className="border-b" style={RULE}>
      <div className="mx-auto max-w-6xl px-6 py-20 lg:py-24">
        <h2 className="font-display text-3xl sm:text-[2.5rem] leading-[1.1] tracking-tight">
          How it works
        </h2>
        <ol className="mt-12 grid md:grid-cols-3 border-2" style={{ borderColor: "var(--ink)" }}>
          {steps.map((step, i) => (
            <li
              key={step.title}
              className={`p-6 sm:p-7 ${i < steps.length - 1 ? "border-b md:border-b-0 md:border-r" : ""}`}
              style={RULE}
            >
              <div
                className="font-display text-4xl"
                style={{ color: "var(--violet)" }}
                aria-hidden="true"
              >
                {i + 1}
              </div>
              <h3 className="mt-4 font-display text-xl leading-snug">{step.title}</h3>
              <p className="mt-3 text-[0.95rem] leading-relaxed text-muted-foreground">
                {step.body}
              </p>
            </li>
          ))}
        </ol>
        <p className="mt-8 text-lg leading-relaxed text-ink">
          <span className="font-medium">No syllabus change.</span> Evi works with the interview
          assignment you already give.
        </p>
      </div>
    </section>
  );
}

function Proof({ draft }: { draft: boolean }) {
  const filledQuotes = quotes.filter((item) => item.quote && item.name);
  const filledStats = stats.filter((item) => item.value);
  if (!draft && filledQuotes.length === 0 && filledStats.length === 0) return null;

  const shownQuotes = draft ? quotes : filledQuotes;
  const shownStats = draft ? stats : filledStats;
  const columns = ["", "", "md:grid-cols-2", "md:grid-cols-3"][Math.min(shownQuotes.length, 3)];

  return (
    <section className="border-b" style={{ ...RULE, background: "var(--violet-tint)" }}>
      <div className="mx-auto max-w-6xl px-6 py-20 lg:py-24">
        <h2 className="font-display text-3xl sm:text-[2.5rem] leading-[1.1] tracking-tight">
          From the first classrooms
        </h2>

        {shownStats.length > 0 ? (
          <dl
            className="mt-10 grid sm:grid-cols-3 gap-px border"
            style={{ ...RULE, background: "var(--rule)" }}
          >
            {shownStats.map((stat) => (
              <div key={stat.label} className="bg-background px-6 py-5">
                <dd className="font-display text-4xl" style={{ color: "var(--violet)" }}>
                  {stat.value || <Open>Stat</Open>}
                </dd>
                <dt className="mt-1 text-sm text-muted-foreground">{stat.label}</dt>
              </div>
            ))}
          </dl>
        ) : null}

        {shownQuotes.length > 0 ? (
          <div className={`mt-8 grid gap-5 ${columns}`}>
            {shownQuotes.map((item, i) => (
              <figure
                key={i}
                className="flex flex-col bg-background border p-6 sm:p-8"
                style={RULE}
              >
                {item.quote ? (
                  <blockquote className="flex-1 font-display text-xl sm:text-[1.4rem] leading-snug text-ink">
                    “{item.quote}”
                  </blockquote>
                ) : (
                  <div className="flex-1">
                    <Open>Quote {i + 1}</Open>
                  </div>
                )}
                <figcaption className="mt-6 pt-4 border-t text-sm" style={RULE}>
                  <div className="font-medium text-ink">{item.name || "Name"}</div>
                  <div className="text-muted-foreground">
                    {item.quote
                      ? [item.title, item.institution].filter(Boolean).join(", ")
                      : "Title, institution"}
                  </div>
                </figcaption>
              </figure>
            ))}
          </div>
        ) : null}
      </div>
    </section>
  );
}

function Faq({ draft }: { draft: boolean }) {
  const shown = draft ? faqs : faqs.filter((item) => item.a);
  return (
    <section className="border-b" style={RULE}>
      <div className="mx-auto max-w-6xl px-6 py-20 lg:py-24 grid lg:grid-cols-[0.8fr_1.2fr] gap-8 lg:gap-16 items-start">
        <h2 className="font-display text-3xl sm:text-[2.5rem] leading-[1.1] tracking-tight [text-wrap:balance]">
          Questions educators ask
        </h2>
        <Accordion type="single" collapsible className="border-t" style={RULE}>
          {shown.map((item) => (
            <AccordionItem key={item.q} value={item.q} style={RULE}>
              <AccordionTrigger className="gap-6 py-5 font-display text-lg sm:text-xl font-medium leading-snug text-ink hover:no-underline hover:text-[var(--violet)]">
                {item.q}
              </AccordionTrigger>
              <AccordionContent className="pb-6 pr-8 text-base leading-relaxed text-muted-foreground">
                {item.a} {draft && item.note ? <Open>{item.note}</Open> : null}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </section>
  );
}

function ClosingCta({
  beta,
  demo,
  formIntents,
  intent,
  onIntentChange,
  utm,
}: {
  beta: Cta;
  demo: Cta;
  formIntents: EviIntent[];
  intent: EviIntent;
  onIntentChange: (intent: EviIntent) => void;
  utm: Record<string, string>;
}) {
  const hasForm = formIntents.length > 0;
  // Buttons here are for whatever is handled off the page; the form covers the rest.
  const showBeta = !formIntents.includes("beta");
  const showDemo = !formIntents.includes("demo");

  return (
    <section id="apply" style={{ background: "var(--violet)" }}>
      <div
        className={`mx-auto max-w-6xl px-6 py-20 lg:py-24 text-white ${
          hasForm ? "grid lg:grid-cols-[1fr_1.1fr] gap-12 lg:gap-16 items-start" : ""
        }`}
      >
        <div>
          <h2
            className="font-display text-4xl sm:text-5xl leading-[1.05] tracking-tight [text-wrap:balance]"
            style={{ color: "white" }}
          >
            Bring Evi to your Spring 2027 class
          </h2>
          <p className="mt-5 max-w-xl text-lg opacity-85">
            We are onboarding a small group of NYU courses and programs before spring discovery
            modules begin. Tell us about your course and we will be in touch.
          </p>
          <p className="mt-4 max-w-xl text-[15px] text-white/85">
            Teaching somewhere else? Register anyway and we will reach out when the beta opens to
            other schools.
          </p>
          {showBeta || showDemo ? (
            <div className="mt-8 flex flex-wrap items-center gap-3">
              {showBeta ? (
                <CtaLink
                  cta={beta}
                  className="inline-flex items-center justify-center px-5 py-3 bg-white text-base font-medium transition hover:bg-white/90"
                  style={{ color: "var(--violet)" }}
                >
                  {EVI_INTENT_LABEL.beta}
                </CtaLink>
              ) : null}
              {showDemo ? (
                <CtaLink
                  cta={demo}
                  className="inline-flex items-center justify-center px-5 py-2.5 border-2 border-white text-base font-medium text-white transition-colors hover:bg-white/10"
                >
                  {EVI_INTENT_LABEL.demo}
                </CtaLink>
              ) : null}
            </div>
          ) : null}
          {NEWSLETTER_URL ? (
            <p className="mt-8 text-[15px] text-white/85">
              Not ready yet?{" "}
              <a
                href={NEWSLETTER_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-white underline underline-offset-4 decoration-1 hover:decoration-2"
              >
                Get the For Educators &amp; Accelerators newsletter.
              </a>
            </p>
          ) : null}
        </div>
        {hasForm ? (
          <EviRequestForm
            intents={formIntents}
            intent={intent}
            onIntentChange={onIntentChange}
            utm={utm}
          />
        ) : null}
      </div>
    </section>
  );
}

function Footer({ draft }: { draft: boolean }) {
  return (
    <footer>
      <div className="mx-auto max-w-6xl px-6 py-12 flex flex-col md:flex-row gap-6 md:items-center md:justify-between text-sm text-muted-foreground">
        <div className="space-y-1">
          <p>{FOOTER_LINE}</p>
          {FOOTER_LEGAL_LINE ? <p>{FOOTER_LEGAL_LINE}</p> : null}
          {draft && !FOOTER_LEGAL_LINE ? (
            <p>
              <Open>Ownership and copyright line</Open>
            </p>
          ) : null}
          {CONTACT_EMAIL ? (
            <p>
              <a href={`mailto:${CONTACT_EMAIL}`} className="hover:text-foreground">
                {CONTACT_EMAIL}
              </a>
            </p>
          ) : null}
        </div>
        <div className="flex flex-wrap items-center gap-6">
          <Link to="/" className="hover:text-foreground">
            The Discovery Ladder
          </Link>
          <Link to="/blog" className="hover:text-foreground">
            Blog
          </Link>
          <Link to="/about" className="hover:text-foreground">
            About
          </Link>
          <span className="hidden sm:block h-4 w-px" style={{ background: "var(--rule)" }} />
          <SocialLinks />
        </div>
      </div>
    </footer>
  );
}

function EviPage() {
  const { searchStr } = useLocation();
  const { utm, draft, headline } = useMemo(() => {
    const params = new URLSearchParams(searchStr);
    const utm: Record<string, string> = {};
    for (const [key, value] of params) {
      if (key.startsWith("utm_")) utm[key] = value;
    }
    return { utm, draft: params.has("draft"), headline: Number(params.get("h") ?? 1) - 1 };
  }, [searchStr]);

  const [intent, setIntent] = useState<EviIntent>("beta");

  // A call to action with no outside link falls back to the form on this page.
  const formIntents: EviIntent[] = [
    ...(BETA_FORM_URL ? [] : (["beta"] as const)),
    ...(DEMO_URL ? [] : (["demo"] as const)),
  ];
  const cta = (kind: EviIntent, url: string): Cta =>
    url
      ? { href: withUtm(url, utm), external: true }
      : { href: "#apply", external: false, onClick: () => setIntent(kind) };
  const beta = cta("beta", BETA_FORM_URL);
  const demo = cta("demo", DEMO_URL);
  const formIntent = formIntents.includes(intent) ? intent : (formIntents[0] ?? "beta");

  return (
    <div className="min-h-screen bg-background text-foreground">
      <SiteNav cta={{ label: EVI_INTENT_LABEL.beta, mobileLabel: "Register", ...beta }} />
      {draft ? (
        <div
          className="border-b px-6 py-2 text-center font-mono text-xs"
          style={{ borderColor: "var(--red)", color: "var(--red)" }}
        >
          Draft view. Open items are marked in red and are not on the live page.
        </div>
      ) : null}
      <main>
        <Hero headline={headline} beta={beta} demo={demo} draft={draft} />
        <Problem />
        <Features draft={draft} beta={beta} demo={demo} />
        <Audiences />
        <HowItWorks />
        <Proof draft={draft} />
        <Faq draft={draft} />
        <ClosingCta
          beta={beta}
          demo={demo}
          formIntents={formIntents}
          intent={formIntent}
          onIntentChange={setIntent}
          utm={utm}
        />
      </main>
      <Footer draft={draft} />
    </div>
  );
}
