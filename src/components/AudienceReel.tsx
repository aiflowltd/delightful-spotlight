import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";

// A horizontal row of cards that steps forward on its own every few seconds.
// - Holds while hovered or focused, and stops for good once the visitor takes over
//   (swipe, arrow keys, or the buttons); the play button starts it again.
// - Touch swipes are native scrolling with scroll snap.
// - Under prefers-reduced-motion it is a static grid with no controls.

export interface AudienceCard {
  title: string;
  line: string;
}

const STEP_MS = 5000;

export function AudienceReel({ cards, label }: { cards: AudienceCard[]; label: string }) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [playing, setPlaying] = useState(true);
  const [reduced, setReduced] = useState(false);
  const held = useRef(false); // hover or focus
  const visible = useRef(false);

  const step = useCallback((direction: 1 | -1, wrap: boolean) => {
    const track = trackRef.current;
    if (!track) return;
    const cards = track.querySelectorAll("li");
    if (cards.length < 2) return;
    const distance = cards[1].offsetLeft - cards[0].offsetLeft;
    const max = track.scrollWidth - track.clientWidth;
    if (wrap && direction === 1 && track.scrollLeft >= max - 4) {
      track.scrollTo({ left: 0, behavior: "smooth" });
    } else {
      track.scrollBy({ left: direction * distance, behavior: "smooth" });
    }
  }, []);

  useEffect(() => {
    const track = trackRef.current;
    if (!track || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(([entry]) => (visible.current = entry.isIntersecting), {
      threshold: 0.4,
    });
    io.observe(track);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReduced(query.matches);
    sync();
    query.addEventListener("change", sync);
    return () => query.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    if (!playing || reduced) return;
    const timer = window.setInterval(() => {
      if (held.current || !visible.current || document.hidden) return;
      step(1, true);
    }, STEP_MS);
    return () => window.clearInterval(timer);
  }, [playing, reduced, step]);

  const control =
    "grid h-10 w-10 place-items-center border-2 text-ink transition-colors hover:bg-[var(--violet-tint)]";

  return (
    <div
      onMouseEnter={() => (held.current = true)}
      onMouseLeave={() => (held.current = false)}
      onFocus={() => (held.current = true)}
      onBlur={() => (held.current = false)}
    >
      {/* The scroll area is a focusable region so arrow keys can move it. */}
      <div
        ref={trackRef}
        role="region"
        aria-label={label}
        tabIndex={reduced ? undefined : 0}
        onTouchStart={() => setPlaying(false)}
        onKeyDown={(e) => {
          if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
          e.preventDefault();
          setPlaying(false);
          step(e.key === "ArrowRight" ? 1 : -1, false);
        }}
        className="overflow-x-auto snap-x snap-mandatory [scrollbar-width:none] [&::-webkit-scrollbar]:hidden focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--violet)] motion-reduce:overflow-visible"
      >
        <ul className="flex gap-4 motion-reduce:grid motion-reduce:sm:grid-cols-2 motion-reduce:lg:grid-cols-3">
          {cards.map((card, i) => (
            <li
              key={card.title}
              className="snap-start motion-safe:shrink-0 motion-safe:w-[84%] motion-safe:sm:w-[20rem] flex flex-col bg-background border-2 p-6 sm:p-7"
              style={{ borderColor: "var(--ink)" }}
            >
              <div className="font-mono text-xs text-muted-foreground">
                {String(i + 1).padStart(2, "0")}
              </div>
              <h3 className="mt-10 sm:mt-14 font-display text-[1.4rem] leading-[1.15]">
                {card.title}
              </h3>
              <p className="mt-3 text-[0.95rem] leading-relaxed text-muted-foreground">
                {card.line}
              </p>
            </li>
          ))}
        </ul>
      </div>

      <div className="mt-6 flex items-center gap-2 motion-reduce:hidden">
        <button
          type="button"
          aria-label="Previous card"
          className={control}
          style={{ borderColor: "var(--ink)" }}
          onClick={() => {
            setPlaying(false);
            step(-1, false);
          }}
        >
          <ChevronLeft className="h-4 w-4" aria-hidden="true" />
        </button>
        <button
          type="button"
          aria-label="Next card"
          className={control}
          style={{ borderColor: "var(--ink)" }}
          onClick={() => {
            setPlaying(false);
            step(1, true);
          }}
        >
          <ChevronRight className="h-4 w-4" aria-hidden="true" />
        </button>
        <button
          type="button"
          aria-label={playing ? "Pause the reel" : "Play the reel"}
          className={`${control} ml-2`}
          style={{ borderColor: "var(--ink)" }}
          onClick={() => setPlaying((p) => !p)}
        >
          {playing ? (
            <Pause className="h-4 w-4" aria-hidden="true" />
          ) : (
            <Play className="h-4 w-4" aria-hidden="true" />
          )}
        </button>
      </div>
    </div>
  );
}
