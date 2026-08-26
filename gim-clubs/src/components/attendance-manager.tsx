import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { format } from "date-fns";
import { Check, ChevronDown, Users } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { supabase } from "@/integrations/supabase/client";
import { clubEventsQuery, eventRegistrationsQuery, type Club, type EventRow } from "@/lib/queries";

export function AttendanceManager({ clubs }: { clubs: Club[] }) {
  const clubIds = clubs.map((c) => c.id);
  const { data: events = [], isLoading } = useQuery(clubEventsQuery(clubIds));
  const [openId, setOpenId] = useState<string | null>(null);

  if (isLoading) {
    return <p className="mt-4 text-sm text-muted-foreground">Loading your club events…</p>;
  }

  if (events.length === 0) {
    return (
      <p className="mt-4 rounded-xl border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
        You haven't posted any events yet.
      </p>
    );
  }

  return (
    <ul className="mt-4 space-y-3">
      {events.map((event) => (
        <li key={event.id} className="overflow-hidden rounded-xl border border-border bg-card">
          <button
            type="button"
            onClick={() => setOpenId((v) => (v === event.id ? null : event.id))}
            className="flex w-full items-center gap-3 px-5 py-4 text-left"
          >
            <div className="min-w-0 flex-1">
              <p className="truncate font-medium">{event.title}</p>
              <p className="text-xs text-muted-foreground">
                {event.clubs?.name} · {format(new Date(event.starts_at), "d MMM yyyy, h:mm a")}
              </p>
            </div>
            <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
              <Users className="size-3.5" /> Attendance
            </span>
            <ChevronDown
              className={`size-4 shrink-0 transition-transform ${openId === event.id ? "rotate-180" : ""}`}
            />
          </button>
          {openId === event.id ? <AttendanceList event={event} /> : null}
        </li>
      ))}
    </ul>
  );
}

function AttendanceList({ event }: { event: EventRow }) {
  const qc = useQueryClient();
  const { data: registrations = [], isLoading } = useQuery(eventRegistrationsQuery(event.id));

  const toggleAttendance = useMutation({
    mutationFn: async ({ regId, attended }: { regId: string; attended: boolean }) => {
      const { error } = await supabase.from("registrations").update({ attended }).eq("id", regId);
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["registrations", event.id] });
      qc.invalidateQueries({ queryKey: ["leaderboard"] });
      qc.invalidateQueries({ queryKey: ["my-registrations"] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  return (
    <div className="border-t border-border px-5 py-4">
      <p className="text-sm text-muted-foreground">
        {registrations.length} registered · half points on sign-up, full points once marked present.
      </p>
      <Separator className="my-3" />
      {isLoading ? (
        <p className="text-sm text-muted-foreground">Loading registrations…</p>
      ) : registrations.length === 0 ? (
        <p className="text-sm text-muted-foreground">No sign-ups yet.</p>
      ) : (
        <ul className="space-y-2">
          {registrations.map((r) => (
            <li key={r.id} className="flex items-center justify-between gap-3 text-sm">
              <span className="min-w-0 truncate">
                {r.profiles?.full_name || "Student"}
                {r.profiles?.batch ? (
                  <span className="text-muted-foreground"> · {r.profiles.batch}</span>
                ) : null}
              </span>
              <Button
                size="sm"
                variant={r.attended ? "default" : "outline"}
                disabled={toggleAttendance.isPending}
                onClick={() => toggleAttendance.mutate({ regId: r.id, attended: !r.attended })}
              >
                {r.attended ? (
                  <>
                    <Check className="size-3.5" /> Present
                  </>
                ) : (
                  "Mark present"
                )}
              </Button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
