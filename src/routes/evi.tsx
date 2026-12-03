import { Fragment, useMemo, type ReactNode } from "react";
import { createFileRoute, Link, useLocation } from "@tanstack/react-router";
import { SiteNav } from "@/components/SiteNav";
import { SocialLinks } from "@/components/SocialLinks";
import { AudienceReel, type AudienceCard } from "@/components/AudienceReel";
import { EviHeroLoop } from "@/components/EviHeroLoop";
import { EviDemoForm } from "@/components/EviDemoForm";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { EVI_CTA } from "@/lib/evi-cta";

// ─────────────────────────────────────────────────────────────────────────────
// LINKS
// ─────────────────────────────────────────────────────────────────────────────

/** For Educators & Accelerators newsletter. The link stays hidden while this is empty. */
const NEWSLETTER_URL = "";
/** Shown in the footer. Leave empty to hide. */
const CONTACT_EMAIL = "";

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

/** Under the headline. The second sentence sits on its own line. */
const HERO_SUB = [
  "Evi is a web application that gives students feedback on customer interviews and tracks performance for instructors.",
  "Built by entrepreneurial educators for entrepreneurial educators.",
];

/** The small line under the hero button. */
const TRUST_LINE = "Opening to a select group of courses and programs for Spring 2027.";

/**
 * Images. Put each one in /public/evi/ and set `src` (plus `alt`, and `width`/`height`
 * in pixels). A slot with no `src` shows a labeled frame. The images are rendered from
 * the SVGs in /design/evi/ with the site's fonts. The hero is not an image: it is the
 * animated loop in src/components/EviHeroLoop.tsx. Slot 1 sits in the solution section.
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
  /** Optional taller version of the image, shown instead on screens under 768px. */
  phone?: { src: string; width?: number; height?: number; ratio: string };
}

const shots: Record<1 | 2 | 3 | 4 | 5, Shot> = {
  1: {
    src: "/evi/pain-scale.webp",
    alt: "The Pain Scale, from top to bottom: 5 Hair on Fire, 4 Incremental Improvement, 3 Nice to Have, 2 Latent, 1 Not a Problem.",
    width: 1600,
    height: 1440,
    brief: "The Pain Scale as a graphic, Hair on Fire at the top down to Not a Problem",
    ratio: "1600 / 1440",
  },
  2: {
    src: "/evi/line-by-line-feedback.webp",
    alt: "Illustrative line-by-line feedback. The student's question “Would this save your staff time each week?” is highlighted and noted as a leading question. A card titled Questions you could have asked lists “How do you handle reminders today?” and “When was the last reminder missed?”",
    width: 1600,
    height: 1100,
    brief:
      "Transcript callouts with a quoted moment, plus the “Questions you could have asked” list",
    ratio: "16 / 11",
  },
  3: {
    src: "/evi/interview-score.webp",
    alt: "Illustrative Interview Score of 3 out of 5, with ratings for three areas: Open questions, no selling; Past behavior; and Discovery, not pitching. The weakest area carries the advice “Ask how they handle it before you pitch.”",
    width: 1600,
    height: 1100,
    brief: "Interview Score panel with the per-area ratings",
    ratio: "16 / 11",
  },
  4: {
    src: "/evi/evidence-score.webp",
    alt: "Illustrative Evidence Score. A five-level Pain Scale runs from Not a Problem to Hair on Fire, with 3 out of 5, Nice to Have, selected. One customer quote, “We call patients ourselves,” is marked as supporting evidence. Another, “That would be nice,” is flagged as a possible false positive.",
    width: 1600,
    height: 1100,
    brief:
      "Evidence Score with the Pain Scale level, the supporting quotes, and one flagged false positive",
    ratio: "16 / 11",
  },
  5: {
    src: "/evi/class-view.webp",
    alt: "Illustrative class dashboard with sample data for a course of six teams: 52 interviews submitted, 12 of them in the last 7 days. A Pain Scale breakdown shows most interviews at Nice to Have. A summary notes that one team is pitching and one has not interviewed this week. A table lists each team's interview count, recent activity, spread of evidence and average Interview Score, with those two teams highlighted.",
    width: 2400,
    height: 1462,
    brief:
      "Cohort dashboard, full width: interview counts per team, how recently, who needs a conversation, and how the class is scoring",
    ratio: "2400 / 1462",
    // Same sample data, restacked for narrow screens. Source: /design/evi/class-view-phone.svg
    phone: { src: "/evi/class-view-phone.webp", width: 1200, height: 1936, ratio: "1200 / 1936" },
  },
};

/** Section 2. The problem, stated plainly: three things an instructor cannot tell today. */
const PROBLEM_LEAD = [
  "Interviewing customers is a core part of the entrepreneurship curriculum.",
  "But instructors rarely know three things.",
];
const problemQuestions = [
  "Did the interview really happen?",
  "Did the student run it well?",
  "Did the student hear what the customer actually said?",
];

/**
 * Section 3. The solution. The headline reads "Evi makes every interview <word>, <word>,
 * and <word>." The answers are numbered to match the questions in `problemQuestions`, so
 * keep the two lists in the same order.
 */
const SOLUTION_LEAD = "Evi makes every interview";
const solutionAnswers = [
  {
    word: "auditable",
    title: "Tracked customer discovery interviews",
    body: "Every interview is uploaded as a transcript and counted for you. You see how many each team has done, and how recently.",
  },
  {
    word: "actionable",
    title: "Training on discovery best practices",
    body: "Students get feedback on every interview, and a score for how they ran it.",
  },
  {
    word: "graded in detail",
    title: "Clear score on customer need",
    body: "What the customer said is placed on a five-level Pain Scale, from Not a Problem to Hair on Fire, with the quotes behind it.",
  },
];

interface Point {
  title: string;
  /** Detail the solution section above does not already give. */
  body: string;
  /** Optional proof line under the copy. Only fill in once Darren has approved it. */
  proof?: string;
}

interface Feature extends Point {
  shot: 2 | 3 | 4;
}

/** Section 4. What students see: the report on each interview. */
const studentFeatures: Feature[] = [
  {
    title: "Line-by-line feedback on every interview",
    body: "Evi marks the moments that mattered, such as a leading question or a pitch that slipped in, and quotes the student's own words. The report ends with questions they could have asked.",
    shot: 2,
    // Awaiting approval: "In one fall 2026 class, 16 of 25 student reflections singled
    // out the line-level feedback and suggested questions."
    proof: "",
  },
  {
    title: "An Interview Score for how the interview was run",
    body: "From 1 to 5, across habits you already teach: open questions over leading ones, discovery over pitching, past behavior over hypotheticals. Students see where they lost points and what to try next time.",
    shot: 3,
  },
  {
    title: "An Evidence Score that catches happy ears",
    body: "Students hear what they hope to hear. Evi flags polite answers that only sound like validation, and checks whether the person interviewed fits the customer the team is targeting.",
    shot: 4,
    // Awaiting approval: "Founders who had reported more than 100 interviews saw on
    // first use that they had been pitching."
    proof: "",
  },
];

/** Section 5. What instructors see: two points side by side, then the class view (slot 5). */
const instructorPoints: Point[] = [
  {
    title: "Automatic counts for your class",
    body: "Self-reported tallies are gone. See how the class is scoring, and who needs a conversation, without opening a transcript.",
    // Awaiting approval: "In one class pilot, the completion check caught two
    // five-minute interviews and one that was mostly a pitch."
    proof: "",
  },
  {
    title: "A weekly digest of activity",
    body: "Once a week, Evi emails you a summary of what the class did, so you know when teams hit their interview goals.",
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
    body: "Feedback and both scores arrive right after upload.",
  },
  {
    title: "You check the dashboard.",
    body: "The class view updates as students submit.",
  },
];

/**
 * Track record. The section after "How it works". Empty a stat's value to hide it. The
 * headline reads "<before> NYU Leslie Entrepreneurial Institute <after>", with the name
 * drawn by `NyuName` below.
 */
const TRACK_RECORD_HEADLINE = { before: "Tested at the", after: "since May 2026." };

/**
 * The Institute's name in that headline, in NYU's typeface (NYU Perstare) and NYU Violet
 * (#57068C). These are the only words on the page set this way. The font's license does
 * not allow serving it from a website, so each word is an image, rendered from the SVG of
 * the same name in /design/evi/. Every image is 1.1em tall with its baseline 0.84em down.
 */
const NYU_NAME = {
  text: "NYU Leslie Entrepreneurial Institute",
  words: [
    { src: "/evi/nyu-name-nyu.webp", width: 441, height: 220 },
    { src: "/evi/nyu-name-leslie.webp", width: 607, height: 220 },
    { src: "/evi/nyu-name-entrepreneurial.webp", width: 1596, height: 220 },
    { src: "/evi/nyu-name-institute.webp", width: 873, height: 220 },
  ],
};
const TRACK_RECORD_BODY =
  "Evi runs inside the Institute's programs, with real teams interviewing real customers.";
const stats = [
  { value: "100+", label: "teams to date" },
  { value: "1,000+", label: "interviews graded to date" },
];

/**
 * Optional quotes under the track record. Paste each supplied quote with the person's
 * name, title, and institution. A card shows once it has a quote and a name. Never
 * write stand-ins.
 */
const quotes = [
  { quote: "", name: "", title: "", institution: "" },
  { quote: "", name: "", title: "", institution: "" },
  { quote: "", name: "", title: "", institution: "" }, // optional third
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
    a: "Evi separates out summaries and email exchanges, so they are not counted as interviews. AI detection is under development.",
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
    // To be written after counsel review: where transcripts are stored, who can
    // see them, which AI provider processes them, whether data trains any model, and
    // consent expectations. Do not claim certifications.
    a: "",
    note: "Answer to be written after counsel review",
  },
];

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
/** The page's one call to action. It jumps to the demo form at the bottom. */
function CtaButton() {
  return (
    <a href="#demo" className={btnPrimary} style={{ background: "var(--violet)" }}>
      {EVI_CTA}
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

function Hero({ headline }: { headline: number }) {
  const [lead, accent] = headlines[headline] ?? headlines[0];
  return (
    <section className="border-b" style={RULE}>
      <div className="mx-auto max-w-6xl px-6 py-14 lg:py-24 grid lg:grid-cols-[1.12fr_1fr] gap-12 lg:gap-14 items-center">
        <div>
          <h1 className="font-display font-semibold text-[clamp(2rem,9.6vw,2.75rem)] sm:text-[3.75rem] lg:text-[clamp(3.25rem,5vw,4rem)] leading-[1.02] tracking-[-0.04em] [text-wrap:balance]">
            {lead}{" "}
            <span className="block" style={{ color: "var(--violet)" }}>
              {accent}
            </span>
          </h1>
          <p className="mt-6 sm:mt-7 max-w-xl text-lg sm:text-[1.1875rem] leading-relaxed text-muted-foreground [text-wrap:pretty]">
            {HERO_SUB[0]}
            <span className="block mt-3 font-medium text-ink [text-wrap:balance]">
              {HERO_SUB[1]}
            </span>
          </p>
          <div className="mt-8 sm:mt-9">
            <CtaButton />
          </div>
          <p className="mt-6 max-w-xl font-mono text-xs leading-relaxed text-muted-foreground [text-wrap:balance]">
            {TRUST_LINE}
          </p>
        </div>
        <EviHeroLoop />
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
      </div>
    </section>
  );
}

/** The solution band: a lavender that reads as its own section next to the gray tint. */
const LAVENDER = "#E9DFFA";
const LAVENDER_RULE = "rgb(93 48 146 / 0.22)";

function Solution() {
  const [first, second, third] = solutionAnswers;
  const mark = { color: "var(--violet)" };
  return (
    <section className="border-b" style={{ background: LAVENDER, borderColor: LAVENDER_RULE }}>
      <div className="mx-auto max-w-6xl px-6 py-20 lg:py-24 grid lg:grid-cols-[1fr_1fr] gap-12 lg:gap-16 items-center">
        <div>
          <h2 className="font-display font-medium text-[2rem] sm:text-[2.5rem] leading-[1.08] tracking-[-0.025em] [text-wrap:balance]">
            {SOLUTION_LEAD} <span style={mark}>{first.word}</span>,{" "}
            <span style={mark}>{second.word}</span>, and <span style={mark}>{third.word}</span>.
          </h2>
          <ol className="mt-10 border-t" style={{ borderColor: LAVENDER_RULE }}>
            {solutionAnswers.map((answer, i) => (
              <li
                key={answer.title}
                className="flex items-baseline gap-5 border-b py-6"
                style={{ borderColor: LAVENDER_RULE }}
              >
                <span
                  className="font-display text-[1.75rem] w-6 shrink-0"
                  style={mark}
                  aria-hidden="true"
                >
                  {i + 1}
                </span>
                <div>
                  <h3 className="font-display text-[1.5rem] sm:text-[1.6rem] leading-[1.15]">
                    {answer.title}
                  </h3>
                  <p className="mt-2 text-[0.95rem] leading-relaxed text-ink/80">{answer.body}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
        <Screenshot n={1} />
      </div>
    </section>
  );
}

/** A title and its copy, as two siblings so the parent decides how they are laid out. */
function PointCopy({ point, draft }: { point: Point; draft: boolean }) {
  return (
    <>
      <h3 className="font-display text-2xl sm:text-[1.9rem] leading-[1.12] [text-wrap:balance]">
        {point.title}
      </h3>
      <div>
        <p className="max-w-xl text-[1.0625rem] leading-[1.7] text-muted-foreground">
          {point.body}
        </p>
        {point.proof ? (
          <p
            className="mt-5 max-w-xl pl-4 border-l-2 text-[0.95rem] leading-relaxed text-ink"
            style={{ borderColor: "var(--violet)" }}
          >
            {point.proof}
          </p>
        ) : null}
        {draft && point.proof === "" ? (
          <p className="mt-5">
            <Open>Proof line, pending approval</Open>
          </p>
        ) : null}
      </div>
    </>
  );
}

const SECTION_HEADING =
  "max-w-3xl font-display text-3xl sm:text-[2.5rem] leading-[1.1] tracking-tight [text-wrap:balance]";

/** What students see: each part of the report beside its image, alternating sides. */
function StudentView({ draft }: { draft: boolean }) {
  return (
    <section className="border-b" style={RULE}>
      <div className="mx-auto max-w-6xl px-6 py-20 lg:py-24">
        <h2 className={SECTION_HEADING}>What students see</h2>
        <div className="mt-12 lg:mt-16 space-y-16 lg:space-y-24">
          {studentFeatures.map((feature, i) => (
            <article
              key={feature.title}
              className="grid lg:grid-cols-2 gap-8 lg:gap-16 items-center"
            >
              <div className={`space-y-4 ${i % 2 === 0 ? "lg:order-2" : ""}`}>
                <PointCopy point={feature} draft={draft} />
              </div>
              <Screenshot n={feature.shot} />
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

/** What instructors see: two points side by side, then the class view at full width. */
function InstructorView({ draft }: { draft: boolean }) {
  return (
    <section className="border-b" style={RULE}>
      <div className="mx-auto max-w-6xl px-6 py-20 lg:py-24">
        <h2 className={SECTION_HEADING}>What instructors see</h2>
        {/* Each point shares its rows with the other (subgrid), so the two titles sit on
            one line and the copy starts on the next, however either one wraps. */}
        <div className="mt-10 lg:mt-12 grid md:grid-cols-2 gap-x-12 lg:gap-x-16 gap-y-10">
          {instructorPoints.map((point) => (
            <article
              key={point.title}
              className="grid content-start gap-y-3 border-t pt-6 md:row-span-2 md:grid-rows-subgrid"
              style={RULE}
            >
              <PointCopy point={point} draft={draft} />
            </article>
          ))}
        </div>
        <div className="mt-10 lg:mt-12">
          <Screenshot n={5} />
        </div>

        <div
          className="mt-16 lg:mt-20 flex flex-col md:flex-row md:items-center md:justify-between gap-6 border-2 p-6 sm:p-8"
          style={{ borderColor: "var(--ink)" }}
        >
          <p className="font-display text-2xl sm:text-[1.75rem] leading-snug tracking-tight text-ink">
            Teaching customer discovery this spring?
          </p>
          <div className="md:shrink-0">
            <CtaButton />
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

/** The Institute's name as inline word images. Screen readers get the text instead. */
function NyuName() {
  // Image size against the heading's font size. The margin pulls the part of each image
  // that hangs below the baseline out of the line's height, so line spacing stays even.
  const scale = 0.96;
  const style = { height: `${1.1 * scale}em`, marginBottom: `${-0.26 * scale}em` };
  return (
    <>
      <span className="sr-only">{NYU_NAME.text}</span>
      <span aria-hidden="true">
        {NYU_NAME.words.map((word, i) => (
          <Fragment key={word.src}>
            {i > 0 ? " " : null}
            <img
              src={word.src}
              alt=""
              width={word.width}
              height={word.height}
              className="inline-block w-auto max-w-none align-baseline"
              style={style}
            />
          </Fragment>
        ))}
      </span>
    </>
  );
}

function TrackRecord({ draft }: { draft: boolean }) {
  const filledQuotes = quotes.filter((item) => item.quote && item.name);
  const shownStats = stats.filter((item) => item.value);
  if (!draft && filledQuotes.length === 0 && shownStats.length === 0) return null;

  const shownQuotes = draft ? quotes : filledQuotes;
  const columns = ["", "", "md:grid-cols-2", "md:grid-cols-3"][Math.min(shownQuotes.length, 3)];

  return (
    <section className="border-b" style={{ ...RULE, background: TINT }}>
      <div className="mx-auto max-w-6xl px-6 py-20 lg:py-24">
        <div className="grid lg:grid-cols-[1.2fr_1fr] gap-10 lg:gap-16 items-center">
          <div>
            {/* Three lines, with the name on its own. The size follows the column so the
                name fits on one line from 640px up, stepping down beside the stats. On a
                phone it takes two lines, "NYU Leslie" then "Entrepreneurial Institute". */}
            <h2 className="font-display font-semibold text-[clamp(1.5rem,7vw,2rem)] sm:text-[clamp(2rem,5.2vw,2.6rem)] lg:text-[clamp(1.7rem,2.7vw,2rem)] leading-[1.1] tracking-[-0.03em]">
              <span className="block">{TRACK_RECORD_HEADLINE.before}</span>{" "}
              <span className="block [text-wrap:balance]">
                <NyuName />
              </span>{" "}
              <span className="block">{TRACK_RECORD_HEADLINE.after}</span>
            </h2>
            <p className="mt-5 max-w-lg text-lg leading-relaxed text-muted-foreground">
              {TRACK_RECORD_BODY}
            </p>
          </div>
          {shownStats.length > 0 ? (
            <dl className="grid grid-cols-2 border-t border-b" style={{ borderColor: "#d9d6e0" }}>
              {shownStats.map((stat, i) => (
                <div
                  key={stat.label}
                  className={`py-7 sm:py-9 ${i > 0 ? "border-l pl-4 sm:pl-8" : "pr-4 sm:pr-6"}`}
                  style={{ borderColor: "#d9d6e0" }}
                >
                  <dd
                    className="font-display font-semibold text-[clamp(2rem,10.5vw,3rem)] sm:text-[4rem] lg:text-[clamp(3rem,5.2vw,4rem)] leading-none tracking-[-0.03em]"
                    style={{ color: "var(--violet)", fontVariationSettings: '"opsz" 72' }}
                  >
                    {stat.value}
                  </dd>
                  <dt className="mt-3 text-[0.95rem] text-muted-foreground">{stat.label}</dt>
                </div>
              ))}
            </dl>
          ) : null}
        </div>

        {shownQuotes.length > 0 ? (
          <div className={`mt-14 grid gap-5 ${columns}`}>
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

function ClosingCta({ utm }: { utm: Record<string, string> }) {
  return (
    <section id="demo" style={{ background: "var(--violet)" }}>
      <div className="mx-auto max-w-6xl px-6 py-20 lg:py-24 text-white grid lg:grid-cols-[1fr_1.1fr] gap-12 lg:gap-16 items-start">
        <div>
          <h2
            className="font-display text-4xl sm:text-5xl leading-[1.05] tracking-tight [text-wrap:balance]"
            style={{ color: "white" }}
          >
            Bring Evi to your Spring 2027 class
          </h2>
          <p className="mt-5 max-w-xl text-lg opacity-85">
            Book a demo and we will walk you through Evi with your course in mind. We are opening to
            a select group of courses and programs for Spring 2027. Tick the box in the form to
            apply for the beta.
          </p>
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
        <EviDemoForm utm={utm} />
      </div>
    </section>
  );
}

function Footer({ draft }: { draft: boolean }) {
  // The left side only exists once there is a legal line or a contact address to show.
  const hasNotes = Boolean(FOOTER_LEGAL_LINE || CONTACT_EMAIL || draft);
  return (
    <footer>
      <div
        className={`mx-auto max-w-6xl px-6 py-12 flex flex-col md:flex-row gap-6 md:items-center text-sm text-muted-foreground ${
          hasNotes ? "md:justify-between" : "md:justify-end"
        }`}
      >
        {hasNotes ? (
          <div className="space-y-1">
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
        ) : null}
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

  return (
    <div className="min-h-screen bg-background text-foreground">
      <SiteNav cta={{ label: EVI_CTA, mobileLabel: "Demo", href: "#demo" }} />
      {draft ? (
        <div
          className="border-b px-6 py-2 text-center font-mono text-xs"
          style={{ borderColor: "var(--red)", color: "var(--red)" }}
        >
          Draft view. Open items are marked in red and are not on the live page.
        </div>
      ) : null}
      <main>
        <Hero headline={headline} />
        <Problem />
        <Solution />
        <StudentView draft={draft} />
        <InstructorView draft={draft} />
        <Audiences />
        <HowItWorks />
        <TrackRecord draft={draft} />
        <Faq draft={draft} />
        <ClosingCta utm={utm} />
      </main>
      <Footer draft={draft} />
    </div>
  );
}
