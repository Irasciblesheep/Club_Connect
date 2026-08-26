import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight, CalendarDays, Trophy, Users } from "lucide-react";
import heroImage from "@/assets/hero-campus.jpg";
import { Button } from "@/components/ui/button";
import { EventCard } from "@/components/event-card";
import { clubsQuery, eventsQuery, leaderboardQuery } from "@/lib/queries";
import { useAuth } from "@/lib/auth";
import { ClubSlideshow } from "@/components/club-slideshow";

export default function Home() {
  const { user, loading } = useAuth();
  const { data: events = [] } = useQuery(eventsQuery);
  const { data: clubs = [] } = useQuery(clubsQuery);
  const { data: leaders = [] } = useQuery(leaderboardQuery);

  const now = Date.now();
  const upcoming = events.filter((e) => new Date(e.starts_at).getTime() >= now).slice(0, 6);

  if (!loading && !user) {
    return (
      <div>
        <section className="relative isolate overflow-hidden">
          <img
            src={heroImage}
            alt="Students gathered at an outdoor stage on the GIM campus at sunset"
            width={1920}
            height={1088}
            className="absolute inset-0 size-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-hero" />
          <div className="relative mx-auto max-w-4xl px-4 py-24 text-center sm:py-28">
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-gold">
              Goa Institute of Management
            </p>
            <h1 className="mt-4 text-4xl font-bold leading-[1.05] text-ink-foreground sm:text-6xl">
              Every club. Every event. One campus feed.
            </h1>
            <p className="mx-auto mt-5 max-w-xl text-base text-ink-foreground/80 sm:text-lg">
              Sign in with your GIM account to see what the clubs are running, register in a tap and
              climb the participation leaderboard.
            </p>
            <div className="mt-8 flex justify-center">
              <Button size="lg" asChild>
                <Link to="/auth">
                  Sign in to see events <ArrowRight className="size-4" />
                </Link>
              </Button>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-5xl px-4 py-16">
          <h2 className="text-center text-2xl font-bold sm:text-3xl">Our student clubs</h2>
          <p className="mt-2 text-center text-sm text-muted-foreground">
            {clubs.length} clubs driving campus life at GIM Sanquelim.
          </p>
          <div className="mt-8">
            <ClubSlideshow />
          </div>
        </section>
      </div>
    );
  }

  return (
    <div>
      <section className="relative isolate overflow-hidden">
        <img
          src={heroImage}
          alt="Students gathered at an outdoor stage on the GIM campus at sunset"
          width={1920}
          height={1088}
          className="absolute inset-0 size-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-hero" />
        <div className="relative mx-auto max-w-6xl px-4 py-24 sm:py-32">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-gold">
            Goa Institute of Management
          </p>
          <h1 className="mt-4 max-w-3xl text-4xl font-bold leading-[1.05] text-ink-foreground sm:text-6xl">
            Every club. Every event. One campus feed.
          </h1>
          <p className="mt-5 max-w-xl text-base text-ink-foreground/80 sm:text-lg">
            Clubs post what they're running. Students register in a tap. Participation earns points,
            and the most involved batch-mates rise up the leaderboard.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button size="lg" asChild>
              <Link to="/events">
                Browse events <ArrowRight className="size-4" />
              </Link>
            </Button>
            <Button size="lg" variant="secondary" asChild>
              <Link to="/leaderboard">See the leaderboard</Link>
            </Button>
          </div>

          <dl className="mt-14 grid max-w-2xl grid-cols-3 gap-6">
            {[
              { icon: CalendarDays, label: "Events listed", value: events.length },
              { icon: Users, label: "Active clubs", value: clubs.length },
              { icon: Trophy, label: "Students ranked", value: leaders.length },
            ].map((stat) => (
              <div key={stat.label}>
                <dt className="flex items-center gap-2 text-xs uppercase tracking-wider text-ink-foreground/70">
                  <stat.icon className="size-3.5" />
                  {stat.label}
                </dt>
                <dd className="mt-1 font-display text-3xl font-bold text-ink-foreground">
                  {stat.value}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold sm:text-3xl">Happening soon</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              The next set of workshops, competitions and campus nights.
            </p>
          </div>
          <Button variant="ghost" asChild>
            <Link to="/events">
              All events <ArrowRight className="size-4" />
            </Link>
          </Button>
        </div>

        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {upcoming.map((event) => (
            <EventCard key={event.id} event={event} />
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 pb-4">
        <div className="grid gap-4 rounded-2xl border border-border bg-surface p-8 md:grid-cols-3">
          {[
            {
              step: "01",
              title: "Clubs post an event",
              body: "Club coordinators publish the brief, venue, capacity and the points on offer.",
            },
            {
              step: "02",
              title: "Students register",
              body: "One tap to lock a seat. Your dashboard keeps every upcoming commitment in one place.",
            },
            {
              step: "03",
              title: "Points stack up",
              body: "Attendance is marked by the club and your participation score climbs the leaderboard.",
            },
          ].map((item) => (
            <div key={item.step}>
              <span className="font-display text-sm font-bold text-accent">{item.step}</span>
              <h3 className="mt-2 text-lg font-semibold">{item.title}</h3>
              <p className="mt-1.5 text-sm text-muted-foreground">{item.body}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
