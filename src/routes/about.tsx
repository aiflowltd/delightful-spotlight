import { createFileRoute, Link } from "@tanstack/react-router";
import { WaitlistForm } from "@/components/WaitlistForm";
import { SiteNav } from "@/components/SiteNav";
import { SocialLinks } from "@/components/SocialLinks";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "About — The Discovery Ladder" },
      {
        name: "description",
        content:
          "Who built the Discovery Ladder, and why — Darren Yee at the NYU Entrepreneurial Institute.",
      },
      { property: "og:title", content: "About — The Discovery Ladder" },
      {
        property: "og:description",
        content:
          "The people and the thinking behind a customer discovery framework for the age of AI",
      },
      { property: "og:type", content: "website" },
    ],
    links: [
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      {
        rel: "preconnect",
        href: "https://fonts.gstatic.com",
        crossOrigin: "",
      },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,400;9..144,500;9..144,600&family=Inter:wght@400;500;600&display=swap",
      },
    ],
  }),
  component: AboutPage,
});

type Person = {
  name: string;
  role: string;
  img?: string;
  bio: React.ReactNode;
};

const people: Person[] = [
  {
    name: "Darren Yee",
    role: "Venture Principal, NYU Leslie Entrepreneurial Institute | Creator of The Discovery Ladder",
    img: "/darren-yee.jpg",
    bio: (
      <>
        <p>
          Darren Yee is a Venture Principal at the NYU Leslie Entrepreneurial Institute. He designs
          and teaches the curriculum for the Institute's accelerator programs, where he coaches
          hundreds of founders a year, and invests in pre-seed and seed startups through the NYU
          Innovation Venture Fund.
        </p>
        <p>
          He created the Discovery Ladder in 2026 to give founders and their instructors a shared
          definition of what counts as evidence at each stage of customer discovery. The framework
          builds on the established customer discovery canon. He has taught it in NYU's Startup
          Sprint and Summer Launchpad and presented it at the 2026 GCEC conference.
        </p>
        <p>
          In practice the framework runs on scoring rubrics and AI skills that he wrote in May 2026
          and refined over the summer. That fall he built Evi, a web app that delivers those same
          rubrics and skills as a platform other programs can use to adopt the Discovery Ladder.
        </p>
        <p>
          Earlier in his career, Darren co-founded Acculis, a construction tech startup (Techstars
          NYC '18), and held operating roles at startups in real estate tech, mental health tech and
          online education. He is an alumnus of the accelerator he now runs and welcomes
          conversations with educators who teach discovery.
        </p>
      </>
    ),
  },
];

function AboutPage() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <SiteNav />

      <section className="border-b" style={{ borderColor: "var(--rule)" }}>
        <div className="mx-auto max-w-6xl px-6 pt-20 pb-16">
          <h1 className="font-display text-[2.4rem] sm:text-5xl leading-[1.05] tracking-tight max-w-3xl">
            We built the tool we wished we'd had as founders.
          </h1>
          <p className="mt-7 text-lg leading-relaxed text-muted-foreground max-w-2xl">
            The Discovery Ladder is a synthesis of the customer discovery canon, recalibrated for a
            moment when the hard part of startups has moved from building to knowing what's worth
            building.
          </p>
        </div>
      </section>

      <section className="border-b" style={{ borderColor: "var(--rule)" }}>
        <div className="mx-auto max-w-6xl px-6 py-20">
          <h2 className="font-display text-3xl sm:text-[2.5rem] leading-[1.1] tracking-tight">
            Who's behind it.
          </h2>
          <div className="mt-12 grid max-w-3xl gap-px" style={{ background: "var(--rule)" }}>
            {people.map((p) => (
              <article key={p.name} className="bg-background p-8">
                <div className="flex items-center gap-4">
                  {p.img ? (
                    <img
                      src={p.img}
                      alt={p.name}
                      className="h-16 w-16 rounded-sm object-cover"
                      style={{ background: "var(--violet-tint)" }}
                    />
                  ) : (
                    <div
                      className="h-16 w-16 rounded-sm grid place-items-center font-display text-lg"
                      style={{ background: "var(--violet-tint)", color: "var(--violet)" }}
                      aria-hidden="true"
                    >
                      {p.name
                        .split(" ")
                        .map((w) => w[0])
                        .join("")}
                    </div>
                  )}
                  <div>
                    <h3 className="font-display text-2xl">{p.name}</h3>
                    <div className="mt-1 text-sm text-muted-foreground">{p.role}</div>
                  </div>
                </div>
                <div className="mt-5 space-y-4 text-[0.98rem] leading-relaxed text-ink">
                  {p.bio}
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section style={{ background: "var(--violet)" }}>
        <div className="mx-auto max-w-6xl px-6 py-20 text-white grid lg:grid-cols-[1.2fr_1fr] gap-10 lg:gap-14 items-end">
          <div>
            <h2
              className="font-display text-3xl sm:text-4xl leading-[1.05] tracking-tight max-w-2xl"
              style={{ color: "white" }}
            >
              Be first to try it.
            </h2>
            <p className="mt-5 max-w-xl text-lg opacity-85">
              Join the waitlist for early access to the Discovery Ladder and Evi.
            </p>
          </div>
          <WaitlistForm />
        </div>
      </section>

      <footer>
        <div className="mx-auto max-w-6xl px-6 py-12 flex flex-col md:flex-row gap-6 md:items-center md:justify-end text-sm text-muted-foreground">
          <div className="flex flex-wrap items-center gap-6">
            <Link to="/" className="hover:text-foreground">
              Home
            </Link>
            <Link to="/about" className="hover:text-foreground">
              About
            </Link>
            <span className="hidden sm:block h-4 w-px" style={{ background: "var(--rule)" }} />
            <SocialLinks />
          </div>
        </div>
      </footer>
    </div>
  );
}
