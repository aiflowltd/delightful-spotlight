import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";

// The Evi hero: one interview read line by line, then counted with the rest of the class.
//
// A four-step loop drawn in SVG, so it stays sharp at any size and uses the page's fonts.
// It starts on the finished report. That frame is also what shows without JavaScript and
// under prefers-reduced-motion. The loop only runs while it is on screen, and the button
// in the corner pauses it. All data is sample data and matches the other images.

type Phase = "transcript" | "notes" | "scores" | "class";

const NEXT: Record<Phase, Phase> = {
  transcript: "notes",
  notes: "scores",
  scores: "class",
  class: "transcript",
};
/** How long each step stays up, in milliseconds. */
const HOLD: Record<Phase, number> = { transcript: 3000, notes: 3500, scores: 4000, class: 4500 };

const INK = "#15131D";
const MUTED = "#56555C";
const VIOLET = "#57068C"; // NYU Violet
const FLAG = "#B00B46";

/** Interviews submitted per team. Tagged teams are the ones that need a conversation. */
const teams: [name: string, interviews: number, tagged: boolean][] = [
  ["IntakePilot", 12, true],
  ["RelayHealth", 11, false],
  ["FieldGuide", 9, false],
  ["SupplySet", 8, false],
  ["PatchTrail", 7, false],
  ["BeaconDesk", 5, true],
];
const mostInterviews = Math.max(...teams.map(([, interviews]) => interviews));
const totalInterviews = teams.reduce((sum, [, interviews]) => sum + interviews, 0);

/** Fade in after `delay` ms when `on`; fade out quickly when not. */
function fade(on: boolean, delay = 0): React.CSSProperties {
  return {
    opacity: on ? 1 : 0,
    transition: on ? `opacity 450ms ease ${delay}ms` : "opacity 250ms ease",
  };
}

const serif: React.CSSProperties = { fontVariationSettings: '"opsz" 72' };

function ScoreTile({
  x,
  label,
  level,
  fill,
  numberFill,
  style,
}: {
  x: number;
  label: string;
  level: string;
  fill: string;
  numberFill: string;
  style: React.CSSProperties;
}) {
  return (
    <g style={style}>
      <rect x={x} y={90} width={704} height={530} rx={6} fill={fill} stroke={INK} strokeWidth={5} />
      <text
        x={x + 56}
        y={200}
        className="font-mono"
        fontSize={44}
        fontWeight={500}
        letterSpacing={3}
        fill={MUTED}
      >
        {label}
      </text>
      <text
        x={x + 46}
        y={430}
        className="font-display"
        style={serif}
        fontSize={240}
        fontWeight={600}
        fill={numberFill}
      >
        3/5
      </text>
      <text x={x + 56} y={540} className="font-sans" fontSize={62} fontWeight={500} fill={INK}>
        {level}
      </text>
    </g>
  );
}

function TranscriptLine({
  y,
  speaker,
  words,
  style,
}: {
  y: number;
  speaker: string;
  words: string;
  style: React.CSSProperties;
}) {
  return (
    <text x={108} y={y} className="font-sans" fontSize={52} fill={INK} style={style}>
      <tspan fontWeight={600}>{speaker}</tspan>
      <tspan dx={22}>{words}</tspan>
    </text>
  );
}

/** The small elbow and label that hang under a transcript line. */
function Note({
  y,
  color,
  children,
  style,
}: {
  y: number;
  color: string;
  children: string;
  style: React.CSSProperties;
}) {
  return (
    <g style={style}>
      <path
        d={`M 132 ${y - 52} V ${y - 16} H 168`}
        fill="none"
        stroke={color}
        strokeWidth={4}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <text x={188} y={y} className="font-sans" fontSize={44} fontWeight={600} fill={color}>
        {children}
      </text>
    </g>
  );
}

export function EviHeroLoop({ note }: { note?: string }) {
  const frame = useRef<HTMLDivElement>(null);
  const [phase, setPhase] = useState<Phase>("scores");
  const [playing, setPlaying] = useState(true);
  const [reduced, setReduced] = useState(false);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReduced(query.matches);
    sync();
    query.addEventListener("change", sync);
    return () => query.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    const el = frame.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), {
      threshold: 0.35,
    });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!playing || reduced || !visible) return;
    const timer = window.setTimeout(() => setPhase((current) => NEXT[current]), HOLD[phase]);
    return () => window.clearTimeout(timer);
  }, [phase, playing, reduced, visible]);

  const inReport = phase !== "class";
  const read = phase === "notes" || phase === "scores";
  const scored = phase === "scores";
  const inClass = phase === "class";

  return (
    <figure>
      <div
        ref={frame}
        className="relative overflow-hidden rounded-sm border bg-white shadow-[0_12px_32px_-12px_rgba(20,20,40,0.25)]"
        style={{ borderColor: "var(--rule)" }}
      >
        <svg
          viewBox="0 0 1600 1280"
          role="img"
          aria-label="Animated example with sample data. A student's interview transcript appears. Evi marks a leading question and a possible false positive, then returns an Interview Score of 3 out of 5 and an Evidence Score of 3 out of 5, Nice to Have. The interview is then counted in a class view of six teams, two of them marked as needing a conversation."
          className="block h-auto w-full"
        >
          {/* One interview: the transcript, Evi's notes on it, then the two scores. */}
          <g style={{ opacity: inReport ? 1 : 0, transition: "opacity 300ms ease" }}>
            <ScoreTile
              x={80}
              label="INTERVIEW SCORE"
              level="Provisional"
              fill="#F7F6FB"
              numberFill={INK}
              style={fade(scored, 350)}
            />
            <ScoreTile
              x={816}
              label="EVIDENCE SCORE"
              level="Nice to Have"
              fill="#FFF8E6"
              numberFill="#C97A00"
              style={fade(scored, 750)}
            />

            {/* The transcript sits mid-frame until the scores arrive, then moves down. The
                move back up waits until the report has faded out, so it is never seen. */}
            <g
              style={{
                transform: `translateY(${scored ? 724 : 436}px)`,
                transition: `transform 700ms cubic-bezier(0.4, 0, 0.2, 1) ${inClass ? 350 : 0}ms`,
              }}
            >
              <text
                x={80}
                y={-30}
                className="font-mono"
                fontSize={36}
                fontWeight={500}
                letterSpacing={2}
                fill={MUTED}
                style={fade(inReport, 0)}
              >
                INTERVIEW TRANSCRIPT · CLINIC MANAGER
              </text>
              <rect
                x={80}
                y={10}
                width={1440}
                height={92}
                rx={8}
                fill="#EFE7FA"
                style={{
                  transformBox: "fill-box",
                  transformOrigin: "left center",
                  transform: `scaleX(${read ? 1 : 0})`,
                  transition: read ? "transform 600ms ease" : "transform 0ms linear 300ms",
                }}
              />
              <TranscriptLine
                y={74}
                speaker="Student:"
                words="“Would this save your staff time each week?”"
                style={fade(inReport, 0)}
              />
              <Note y={158} color={VIOLET} style={fade(read, 500)}>
                Leading question
              </Note>
              <TranscriptLine
                y={266}
                speaker="Customer:"
                words="“It could, yes.”"
                style={fade(inReport, 600)}
              />
              <Note y={350} color={FLAG} style={fade(read, 1500)}>
                Possible false positive
              </Note>
              <TranscriptLine
                y={458}
                speaker="Student:"
                words="“So this is something you’d want?”"
                style={fade(inReport, 1200)}
              />
            </g>
          </g>

          {/* Every interview: the same team, counted with the rest of the class. */}
          <g style={{ pointerEvents: inClass ? undefined : "none" }}>
            <g style={fade(inClass, 100)}>
              <text x={80} y={150} className="font-sans" fontSize={56} fontWeight={600} fill={INK}>
                ENTR 301: Customer Discovery
              </text>
              <text
                x={1520}
                y={146}
                textAnchor="end"
                className="font-mono"
                fontSize={38}
                fontWeight={500}
                letterSpacing={2}
                fill={MUTED}
              >
                SAMPLE DATA
              </text>
              <line x1={80} y1={190} x2={1520} y2={190} stroke="#E0DFE3" strokeWidth={2} />
              <text
                x={80}
                y={264}
                className="font-mono"
                fontSize={40}
                fontWeight={500}
                letterSpacing={2}
                fill={MUTED}
              >
                {teams.length} TEAMS · {totalInterviews} INTERVIEWS
              </text>
            </g>
            {teams.map(([name, interviews, tagged], i) => {
              const top = 310 + i * 140;
              return (
                <g key={name} style={fade(inClass, 250 + i * 110)}>
                  {tagged ? (
                    <>
                      <rect x={80} y={top + 2} width={1440} height={136} fill="#F3EEFA" />
                      <rect x={80} y={top + 2} width={10} height={136} fill={VIOLET} />
                    </>
                  ) : null}
                  <text
                    x={124}
                    y={top + (tagged ? 62 : 90)}
                    className="font-sans"
                    fontSize={56}
                    fontWeight={600}
                    fill={INK}
                  >
                    {name}
                  </text>
                  {tagged ? (
                    <text
                      x={124}
                      y={top + 116}
                      className="font-sans"
                      fontSize={42}
                      fontWeight={600}
                      fill={VIOLET}
                      style={fade(inClass, 1500 + (i ? 400 : 0))}
                    >
                      Needs a conversation
                    </text>
                  ) : null}
                  <rect
                    x={690}
                    y={top + 55}
                    width={(600 * interviews) / mostInterviews}
                    height={30}
                    rx={5}
                    fill={VIOLET}
                  />
                  <text
                    x={1480}
                    y={top + 92}
                    textAnchor="end"
                    className="font-display"
                    style={serif}
                    fontSize={64}
                    fontWeight={600}
                    fill={INK}
                  >
                    {interviews}
                  </text>
                  <line
                    x1={80}
                    y1={top + 140}
                    x2={1520}
                    y2={top + 140}
                    stroke="#E0DFE3"
                    strokeWidth={2}
                  />
                </g>
              );
            })}
          </g>
        </svg>
      </div>
      <figcaption className="mt-3 flex items-center justify-between gap-4 font-mono text-[11px] text-muted-foreground">
        <span>{note}</span>
        {reduced ? null : (
          <button
            type="button"
            onClick={() => setPlaying((current) => !current)}
            className="inline-flex items-center gap-1.5 hover:text-foreground motion-reduce:hidden"
          >
            {playing ? (
              <Pause className="h-3 w-3" aria-hidden="true" />
            ) : (
              <Play className="h-3 w-3" aria-hidden="true" />
            )}
            {playing ? "Pause animation" : "Play animation"}
          </button>
        )}
      </figcaption>
    </figure>
  );
}
