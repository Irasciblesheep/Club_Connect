import { Link } from "react-router-dom";
import { CalendarDays, MapPin, Sparkles } from "lucide-react";
import { format } from "date-fns";
import { Badge } from "@/components/ui/badge";
import type { EventRow } from "@/lib/queries";
import { eventStatus } from "@/lib/event-status";
import { WithdrawButton } from "@/components/withdraw-button";

export function EventCard({ event }: { event: EventRow }) {
  const status = eventStatus(event);

  return (
    <Link
      to={`/events/${event.id}`}
      className="group flex flex-col rounded-xl border border-border bg-card p-5 shadow-soft transition-all hover:-translate-y-0.5 hover:shadow-lift"
    >
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Badge variant="secondary" className="rounded-full">
            {event.category}
          </Badge>
          {status === "live" ? <LiveDot /> : null}
        </div>
        <span className="inline-flex items-center gap-1 text-xs font-semibold text-accent-foreground">
          <Sparkles className="size-3.5 text-accent" />
          {event.points} pts
        </span>
      </div>

      <h3 className="mt-3 text-lg font-semibold leading-snug group-hover:text-primary">
        {event.title}
      </h3>
      {event.clubs ? (
        <p className="mt-1 text-sm font-medium text-primary">{event.clubs.name}</p>
      ) : null}

      <p className="mt-2 line-clamp-2 text-sm text-muted-foreground">{event.description}</p>

      <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-muted-foreground">
        <span className="inline-flex items-center gap-1.5">
          <CalendarDays className="size-3.5" />
          {format(new Date(event.starts_at), "EEE, d MMM · h:mm a")}
        </span>
        {event.venue ? (
          <span className="inline-flex items-center gap-1.5">
            <MapPin className="size-3.5" />
            {event.venue}
          </span>
        ) : null}
        {status === "past" ? (
          <span className="font-medium text-muted-foreground">Completed</span>
        ) : null}
        {status === "upcoming" && event.registration_opens_at ? (
          <span className="font-medium">
            Registration opens {format(new Date(event.registration_opens_at), "d MMM, h:mm a")}
          </span>
        ) : null}
      </div>

      <WithdrawButton
        eventId={event.id}
        startsAt={event.starts_at}
        className="mt-4 w-full"
      />
    </Link>
  );
}

export function LiveDot({ label = "LIVE" }: { label?: string }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-destructive/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-destructive">
      <span className="relative flex size-1.5">
        <span className="absolute inline-flex size-full animate-ping rounded-full bg-destructive opacity-75" />
        <span className="relative inline-flex size-1.5 rounded-full bg-destructive" />
      </span>
      {label}
    </span>
  );
}
