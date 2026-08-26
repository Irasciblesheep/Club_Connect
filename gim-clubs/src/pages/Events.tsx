import { useQuery } from "@tanstack/react-query";
import { useMemo, useState, type ReactNode } from "react";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { EventCard } from "@/components/event-card";
import { AuthGate } from "@/components/auth-gate";
import { clubsQuery, eventsQuery } from "@/lib/queries";
import { eventStatus, type EventStatus } from "@/lib/event-status";

export default function EventsPageGated() {
  return (
    <AuthGate what="campus events">
      <EventsPage />
    </AuthGate>
  );
}

function EventsPage() {
  const { data: events = [], isLoading } = useQuery(eventsQuery);
  const { data: clubs = [] } = useQuery(clubsQuery);
  const [search, setSearch] = useState("");
  const [club, setClub] = useState<string>("all");
  const [when, setWhen] = useState<EventStatus>("live");

  const filtered = useMemo(() => {
    return events
      .filter((e) => eventStatus(e) === when)
      .filter((e) => (club === "all" ? true : e.club_id === club))
      .filter((e) =>
        search.trim() ? e.title.toLowerCase().includes(search.trim().toLowerCase()) : true,
      )
      .sort((a, b) =>
        when === "past"
          ? new Date(b.starts_at).getTime() - new Date(a.starts_at).getTime()
          : new Date(a.starts_at).getTime() - new Date(b.starts_at).getTime(),
      );
  }, [events, club, search, when]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-12">
      <h1 className="text-3xl font-bold sm:text-4xl">Campus events</h1>
      <p className="mt-2 max-w-xl text-muted-foreground">
        Everything the clubs are running this term. Register early — seats are capped.
      </p>

      <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <Tabs value={when} onValueChange={(v) => setWhen(v as EventStatus)}>
          <TabsList>
            <TabsTrigger value="live" className="gap-1.5">
              <span className="relative flex size-1.5">
                <span className="absolute inline-flex size-full animate-ping rounded-full bg-destructive opacity-75" />
                <span className="relative inline-flex size-1.5 rounded-full bg-destructive" />
              </span>
              Live
            </TabsTrigger>
            <TabsTrigger value="upcoming">Upcoming</TabsTrigger>
            <TabsTrigger value="past">Past</TabsTrigger>
          </TabsList>
        </Tabs>
        <Input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search events…"
          className="sm:max-w-xs"
        />
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        <FilterChip active={club === "all"} onClick={() => setClub("all")}>
          All clubs
        </FilterChip>
        {clubs.map((c) => (
          <FilterChip key={c.id} active={club === c.id} onClick={() => setClub(c.id)}>
            {c.name}
          </FilterChip>
        ))}
      </div>

      {isLoading ? (
        <p className="mt-10 text-sm text-muted-foreground">Loading events…</p>
      ) : filtered.length === 0 ? (
        <p className="mt-10 rounded-xl border border-dashed border-border p-10 text-center text-sm text-muted-foreground">
          No events match these filters yet.
        </p>
      ) : (
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((event) => (
            <EventCard key={event.id} event={event} />
          ))}
        </div>
      )}
    </div>
  );
}

function FilterChip({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button type="button" onClick={onClick}>
      <Badge
        variant={active ? "default" : "outline"}
        className="cursor-pointer rounded-full px-3 py-1 text-xs font-medium"
      >
        {children}
      </Badge>
    </button>
  );
}
