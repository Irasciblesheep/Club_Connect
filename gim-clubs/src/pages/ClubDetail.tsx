import { Link, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { EventCard } from "@/components/event-card";
import { clubsQuery, eventsQuery } from "@/lib/queries";
import { AuthGate } from "@/components/auth-gate";

export default function ClubDetailGated() {
  return (
    <AuthGate what="club pages">
      <ClubDetail />
    </AuthGate>
  );
}

function ClubDetail() {
  const { slug = "" } = useParams<{ slug: string }>();
  const { data: clubs = [], isLoading } = useQuery(clubsQuery);
  const { data: events = [] } = useQuery(eventsQuery);

  const club = clubs.find((c) => c.slug === slug);

  if (isLoading) {
    return <p className="mx-auto max-w-5xl px-4 py-16 text-muted-foreground">Loading club…</p>;
  }

  if (!club) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-16">
        <h1 className="text-2xl font-bold">Club not found</h1>
        <Button variant="link" asChild className="mt-2 px-0">
          <Link to="/clubs">Back to all clubs</Link>
        </Button>
      </div>
    );
  }

  const clubEvents = events.filter((e) => e.club_id === club.id);
  const upcoming = clubEvents.filter((e) => new Date(e.starts_at).getTime() >= Date.now());
  const past = clubEvents
    .filter((e) => new Date(e.starts_at).getTime() < Date.now())
    .sort((a, b) => new Date(b.starts_at).getTime() - new Date(a.starts_at).getTime());

  return (
    <div>
      <div className="border-b border-border bg-gradient-ink">
        <div className="mx-auto max-w-5xl px-4 py-14">
          <Button variant="ghost" size="sm" asChild className="-ml-2 mb-5 text-ink-foreground hover:text-ink-foreground">
            <Link to="/clubs">
              <ArrowLeft className="size-4" /> All clubs
            </Link>
          </Button>
          <h1 className="text-3xl font-bold text-ink-foreground sm:text-5xl">{club.name}</h1>
          <p className="mt-2 text-lg text-gold">{club.tagline}</p>
          <p className="mt-4 max-w-2xl text-ink-foreground/80">{club.description}</p>
        </div>
      </div>

      <div className="mx-auto max-w-5xl px-4 py-12">
        <h2 className="text-2xl font-bold">Upcoming events</h2>
        {upcoming.length === 0 ? (
          <p className="mt-4 rounded-xl border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
            Nothing scheduled right now. Check back soon.
          </p>
        ) : (
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            {upcoming.map((event) => (
              <EventCard key={event.id} event={event} />
            ))}
          </div>
        )}

        {past.length > 0 ? (
          <>
            <h2 className="mt-14 text-2xl font-bold">Past events</h2>
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              {past.map((event) => (
                <EventCard key={event.id} event={event} />
              ))}
            </div>
          </>
        ) : null}
      </div>
    </div>
  );
}
