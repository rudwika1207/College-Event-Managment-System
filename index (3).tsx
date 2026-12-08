import { useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight, Search, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageShell } from "@/components/campus/page-shell";
import { EmptyEvents, EventCard, EventGridSkeleton } from "@/components/campus/event-card";
import { CategoryIcon } from "@/components/campus/category-icon";
import { useAuth } from "@/hooks/use-auth";
import { upcomingEventsQuery } from "@/lib/queries";
import { CATEGORIES, CATEGORY_BLURBS } from "@/lib/campus";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "CampusConnect — Discover & register for college events" },
      {
        name: "description",
        content: "Browse upcoming fests, workshops, seminars and sports on campus and register in one click.",
      },
      { property: "og:title", content: "CampusConnect — Discover & register for college events" },
      {
        property: "og:description",
        content: "Browse upcoming fests, workshops, seminars and sports on campus and register in one click.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(upcomingEventsQuery()),
  component: Index,
});

function Index() {
  const { data: events, isLoading } = useQuery(upcomingEventsQuery());
  const { user } = useAuth();
  const navigate = useNavigate();
  const [q, setQ] = useState("");

  const countFor = (c: string) => events?.filter((e) => e.category === c).length ?? 0;

  return (
    <PageShell>
      {/* Hero */}
      <section className="relative overflow-hidden bg-hero text-navy-foreground">
        <div className="grid-lines absolute inset-0" aria-hidden="true" />
        <div className="relative mx-auto max-w-7xl px-4 pb-20 pt-16 sm:px-6 md:pb-28 md:pt-24">
          <div className="max-w-3xl animate-rise">
            <span className="inline-flex items-center gap-2 rounded-full border border-navy-foreground/15 bg-navy-foreground/5 px-3 py-1 text-xs font-medium text-navy-foreground/80">
              <Sparkles className="size-3.5 text-violet-soft" /> Your campus, all in one place
            </span>
            <h1 className="mt-6 text-4xl font-extrabold leading-[1.05] sm:text-5xl md:text-7xl">
              Never miss a <span className="text-violet-soft">moment</span> on campus.
            </h1>
            <p className="mt-6 max-w-xl text-lg text-navy-foreground/70">
              Fests, hackathons, workshops and matches — find what's happening and grab your seat before it fills up.
            </p>
          </div>

          <form
            className="mt-10 flex max-w-2xl animate-rise flex-col gap-2 rounded-2xl bg-card p-2 shadow-lift sm:flex-row"
            style={{ animationDelay: "120ms" }}
            onSubmit={(e) => {
              e.preventDefault();
              navigate({ to: "/events", search: { q: q.trim() || undefined } });
            }}
          >
            <label className="flex flex-1 items-center gap-3 px-3">
              <Search className="size-5 text-muted-foreground" />
              <span className="sr-only">Search events</span>
              <input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                maxLength={100}
                placeholder="Search events, venues, topics…"
                className="h-12 w-full bg-transparent text-base text-foreground outline-none placeholder:text-muted-foreground"
              />
            </label>
            <Button type="submit" variant="hero" size="xl">Search</Button>
          </form>

          <div className="mt-8 flex flex-wrap gap-3">
            {user ? (
              <Button variant="onDark" size="lg" asChild>
                <Link to="/dashboard">Go to my dashboard <ArrowRight /></Link>
              </Button>
            ) : (
              <>
                <Button variant="onDark" size="lg" asChild>
                  <Link to="/auth" search={{ mode: "signup" }}>Create student account</Link>
                </Button>
                <Button variant="link" size="lg" className="text-navy-foreground" asChild>
                  <Link to="/auth" search={{ mode: "login" }}>I already have an account →</Link>
                </Button>
              </>
            )}
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-violet">Browse by category</p>
            <h2 className="mt-2 text-3xl font-bold md:text-4xl">What are you into?</h2>
          </div>
        </div>
        <div className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">
          {CATEGORIES.map((c) => (
            <Link
              key={c}
              to="/events"
              search={{ category: c }}
              className="group flex flex-col rounded-2xl border bg-card p-5 shadow-card transition-all hover:-translate-y-0.5 hover:border-violet/40 hover:shadow-lift"
            >
              <span className="grid size-11 place-items-center rounded-xl bg-accent text-accent-foreground transition-colors group-hover:bg-gradient-violet group-hover:text-primary-foreground">
                <CategoryIcon category={c} className="size-5" />
              </span>
              <span className="mt-4 font-display text-lg font-semibold">{c}</span>
              <span className="mt-1 text-xs leading-relaxed text-muted-foreground">{CATEGORY_BLURBS[c]}</span>
              <span className="mt-3 text-xs font-medium text-accent-foreground">
                {countFor(c)} upcoming
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* Upcoming */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-violet">Coming up</p>
            <h2 className="mt-2 text-3xl font-bold md:text-4xl">Upcoming events</h2>
          </div>
          <Button variant="outline" asChild>
            <Link to="/events">View all events <ArrowRight /></Link>
          </Button>
        </div>
        <div className="mt-8">
          {isLoading ? (
            <EventGridSkeleton />
          ) : events && events.length > 0 ? (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {events.slice(0, 6).map((e) => (
                <EventCard key={e.id} event={e} />
              ))}
            </div>
          ) : (
            <EmptyEvents />
          )}
        </div>
      </section>

      {/* CTA */}
      {!user && (
        <section className="mx-auto mt-20 max-w-7xl px-4 sm:px-6">
          <div className="relative overflow-hidden rounded-3xl bg-hero px-8 py-12 text-navy-foreground md:px-14">
            <div className="grid-lines absolute inset-0" aria-hidden="true" />
            <div className="relative flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
              <div>
                <h2 className="text-3xl font-bold">Ready to join in?</h2>
                <p className="mt-2 text-navy-foreground/70">Sign up with your department and register for events in seconds.</p>
              </div>
              <Button variant="hero" size="xl" asChild>
                <Link to="/auth" search={{ mode: "signup" }}>Sign up free <ArrowRight /></Link>
              </Button>
            </div>
          </div>
        </section>
      )}
    </PageShell>
  );
}
