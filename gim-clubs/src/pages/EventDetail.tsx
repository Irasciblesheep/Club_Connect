import { Link, useNavigate, useParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { format, isPast } from "date-fns";
import { ArrowLeft, CalendarDays, Check, MapPin, Sparkles, Users } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { eventQuery, eventRegistrationsQuery, myClubAdminQuery } from "@/lib/queries";
import { eventStatus } from "@/lib/event-status";
import { LiveDot } from "@/components/event-card";
import { AuthGate } from "@/components/auth-gate";

export default function EventDetailGated() {
  return (
    <AuthGate what="event details">
      <EventDetail />
    </AuthGate>
  );
}

function EventDetail() {
  const { id = "" } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const qc = useQueryClient();

  const { data: event, isLoading } = useQuery(eventQuery(id));
  const { data: registrations = [] } = useQuery(eventRegistrationsQuery(id));
  const { data: adminClubs = [] } = useQuery(myClubAdminQuery(user?.id));

  const mine = registrations.find((r) => r.user_id === user?.id);
  const isAdmin = Boolean(event && adminClubs.some((c) => c.id === event.club_id));
  const isCoordinator = adminClubs.length > 0;
  const registeredCount = event?.registered_count ?? registrations.length;
  const full = Boolean(event?.capacity && registeredCount >= event.capacity);
  const past = event ? isPast(new Date(event.starts_at)) : false;
  const status = event ? eventStatus(event) : "upcoming";

  const register = useMutation({
    mutationFn: async () => {
      if (!user) throw new Error("not signed in");
      const { error } = await supabase
        .from("registrations")
        .insert({ event_id: id, user_id: user.id });
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("You're registered! See you there.");
      qc.invalidateQueries({ queryKey: ["registrations", id] });
      qc.invalidateQueries({ queryKey: ["my-registrations"] });
      qc.invalidateQueries({ queryKey: ["leaderboard"] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const cancel = useMutation({
    mutationFn: async () => {
      if (!mine) return;
      const { error } = await supabase.from("registrations").delete().eq("id", mine.id);
      if (error) throw error;
    },
    onSuccess: () => {
      toast("Registration cancelled");
      qc.invalidateQueries({ queryKey: ["registrations", id] });
      qc.invalidateQueries({ queryKey: ["my-registrations"] });
      qc.invalidateQueries({ queryKey: ["leaderboard"] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const toggleAttendance = useMutation({
    mutationFn: async ({ regId, attended }: { regId: string; attended: boolean }) => {
      const { error } = await supabase.from("registrations").update({ attended }).eq("id", regId);
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["registrations", id] });
      qc.invalidateQueries({ queryKey: ["leaderboard"] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  if (isLoading) {
    return <p className="mx-auto max-w-3xl px-4 py-16 text-muted-foreground">Loading event…</p>;
  }

  if (!event) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16">
        <h1 className="text-2xl font-bold">Event not found</h1>
        <Button variant="link" asChild className="mt-2 px-0">
          <Link to="/events">Back to all events</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <Button variant="ghost" size="sm" asChild className="mb-6 -ml-2">
        <Link to="/events">
          <ArrowLeft className="size-4" /> All events
        </Link>
      </Button>

      <div className="grid gap-8 lg:grid-cols-[1fr_320px]">
        <article>
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="secondary" className="rounded-full">
              {event.category}
            </Badge>
            {event.clubs ? (
              <Link
                to={`/clubs/${event.clubs.slug}`}
                className="text-sm font-semibold text-primary hover:underline"
              >
                {event.clubs.name}
              </Link>
            ) : null}
            {status === "live" ? <LiveDot /> : null}
          </div>

          <h1 className="mt-3 text-3xl font-bold leading-tight sm:text-4xl">{event.title}</h1>
          <p className="mt-4 whitespace-pre-line text-base leading-relaxed text-muted-foreground">
            {event.description}
          </p>

          {isAdmin ? (
            <div className="mt-10 rounded-xl border border-border bg-card p-5">
              <h2 className="text-lg font-semibold">Registrations ({registrations.length})</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Mark attendance to award full participation points.
              </p>
              <Separator className="my-4" />
              <ul className="space-y-2">
                {registrations.length === 0 ? (
                  <li className="text-sm text-muted-foreground">No sign-ups yet.</li>
                ) : (
                  registrations.map((r) => (
                    <li key={r.id} className="flex items-center justify-between gap-3 text-sm">
                      <span>
                        {r.profiles?.full_name || "Student"}
                        {r.profiles?.batch ? (
                          <span className="text-muted-foreground"> · {r.profiles.batch}</span>
                        ) : null}
                      </span>
                      <Button
                        size="sm"
                        variant={r.attended ? "default" : "outline"}
                        onClick={() =>
                          toggleAttendance.mutate({ regId: r.id, attended: !r.attended })
                        }
                      >
                        {r.attended ? (
                          <>
                            <Check className="size-3.5" /> Attended
                          </>
                        ) : (
                          "Mark attended"
                        )}
                      </Button>
                    </li>
                  ))
                )}
              </ul>
            </div>
          ) : null}
        </article>

        <aside className="h-fit rounded-xl border border-border bg-card p-6 shadow-soft lg:sticky lg:top-24">
          <dl className="space-y-4 text-sm">
            <div className="flex gap-3">
              <CalendarDays className="mt-0.5 size-4 text-primary" />
              <div>
                <dt className="font-medium">{format(new Date(event.starts_at), "EEEE, d MMMM")}</dt>
                <dd className="text-muted-foreground">
                  {format(new Date(event.starts_at), "h:mm a")}
                  {event.ends_at ? ` – ${format(new Date(event.ends_at), "h:mm a")}` : ""}
                </dd>
              </div>
            </div>
            {event.venue ? (
              <div className="flex gap-3">
                <MapPin className="mt-0.5 size-4 text-primary" />
                <div>
                  <dt className="font-medium">Venue</dt>
                  <dd className="text-muted-foreground">{event.venue}</dd>
                </div>
              </div>
            ) : null}
            <div className="flex gap-3">
              <Users className="mt-0.5 size-4 text-primary" />
              <div>
                <dt className="font-medium">
                  {registeredCount}
                  {event.capacity ? ` / ${event.capacity}` : ""} registered
                </dt>
                <dd className="text-muted-foreground">
                  {event.capacity ? `${Math.max(event.capacity - registeredCount, 0)} seats left` : "Open entry"}
                </dd>
              </div>
            </div>
            <div className="flex gap-3">
              <Sparkles className="mt-0.5 size-4 text-accent" />
              <div>
                <dt className="font-medium">{event.points} participation points</dt>
                <dd className="text-muted-foreground">Half on sign-up, full on attendance</dd>
              </div>
            </div>
          </dl>

          <Separator className="my-5" />

          {!user ? (
            <Button className="w-full" onClick={() => navigate("/auth")}>
              Sign in to register
            </Button>
          ) : mine ? (
            <div className="space-y-2">
              <p className="rounded-md bg-primary-soft px-3 py-2 text-center text-sm font-medium text-secondary-foreground">
                You're registered
              </p>
              <Button
                variant="outline"
                className="w-full"
                onClick={() => cancel.mutate()}
                disabled={cancel.isPending || past}
              >
                Withdraw registration
              </Button>
            </div>
          ) : past ? (
            <p className="text-center text-sm text-muted-foreground">This event has ended.</p>
          ) : isCoordinator ? (
            <p className="rounded-md border border-border px-3 py-2 text-center text-sm text-muted-foreground">
              Club coordinators can't register for events.
            </p>
          ) : status === "upcoming" ? (
            <p className="rounded-md border border-border px-3 py-2 text-center text-sm text-muted-foreground">
              Registration opens{" "}
              {event.registration_opens_at
                ? format(new Date(event.registration_opens_at), "d MMM, h:mm a")
                : "soon"}
              .
            </p>
          ) : (
            <Button
              className="w-full"
              onClick={() => register.mutate()}
              disabled={register.isPending || full}
            >
              {full ? "Event full" : "Register now"}
            </Button>
          )}
        </aside>
      </div>
    </div>
  );
}
