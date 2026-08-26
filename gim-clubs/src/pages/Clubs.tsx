import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { ArrowUpRight } from "lucide-react";
import { clubsQuery, eventsQuery } from "@/lib/queries";
import { AuthGate } from "@/components/auth-gate";

export default function ClubsPageGated() {
  return (
    <AuthGate what="the club directory">
      <ClubsPage />
    </AuthGate>
  );
}

function ClubsPage() {
  const { data: clubs = [], isLoading } = useQuery(clubsQuery);
  const { data: events = [] } = useQuery(eventsQuery);

  return (
    <div className="mx-auto max-w-6xl px-4 py-12">
      <h1 className="text-3xl font-bold sm:text-4xl">Student clubs</h1>
      <p className="mt-2 max-w-xl text-muted-foreground">
        Twenty clubs driving the academic, cultural, social and entrepreneurial life at GIM Sanquelim.
      </p>

      {isLoading ? (
        <p className="mt-10 text-sm text-muted-foreground">Loading clubs…</p>
      ) : (
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {clubs.map((club) => {
            const count = events.filter(
              (e) => e.club_id === club.id && new Date(e.starts_at).getTime() >= Date.now(),
            ).length;
            return (
              <Link
                key={club.id}
                to={`/clubs/${club.slug}`}
                className="group flex flex-col rounded-xl border border-border bg-card p-6 shadow-soft transition-all hover:-translate-y-0.5 hover:shadow-lift"
              >
                <div className="flex items-start justify-between gap-3">
                  <h2 className="text-lg font-semibold group-hover:text-primary">{club.name}</h2>
                  <ArrowUpRight className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:-translate-y-0.5 group-hover:text-primary" />
                </div>
                <p className="mt-1 text-sm font-medium text-accent-foreground">{club.tagline}</p>
                <p className="mt-3 flex-1 text-sm text-muted-foreground">{club.description}</p>
                <p className="mt-4 text-xs font-medium uppercase tracking-wider text-muted-foreground">
                  {count} upcoming {count === 1 ? "event" : "events"}
                </p>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
