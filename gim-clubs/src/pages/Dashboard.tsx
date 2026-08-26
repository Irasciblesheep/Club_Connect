import { Link, useNavigate } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { format } from "date-fns";
import { CalendarPlus, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import {
  leaderboardQuery,
  myClubAdminQuery,
  myRegistrationsQuery,
  profileQuery,
} from "@/lib/queries";
import { EventCard } from "@/components/event-card";
import { AttendanceManager } from "@/components/attendance-manager";

const CATEGORIES = ["Workshop", "Competition", "Speaker Session", "Social Impact", "Cultural", "Flagship", "General"];

export default function Dashboard() {
  const { user, loading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!loading && !user) navigate("/auth");
  }, [loading, user, navigate]);

  const { data: profile } = useQuery(profileQuery(user?.id));
  const { data: regs = [] } = useQuery(myRegistrationsQuery(user?.id));
  const { data: adminClubs = [] } = useQuery(myClubAdminQuery(user?.id));
  const { data: board = [] } = useQuery(leaderboardQuery);

  const me = board.find((r) => r.user_id === user?.id);
  const rank = me ? board.findIndex((r) => r.user_id === user?.id) + 1 : null;

  const upcoming = regs
    .map((r) => r.events)
    .filter((e): e is NonNullable<typeof e> => Boolean(e))
    .filter((e) => new Date(e.starts_at).getTime() >= Date.now())
    .sort((a, b) => new Date(a.starts_at).getTime() - new Date(b.starts_at).getTime());

  const attended = regs.filter((r) => r.attended).length;

  if (!user) return null;

  return (
    <div className="mx-auto max-w-5xl px-4 py-12">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold sm:text-4xl">
            Hi{profile?.full_name ? `, ${profile.full_name.split(" ")[0]}` : ""} 👋
          </h1>
          <p className="mt-2 text-muted-foreground">
            Your events, your points and everything you've signed up for.
          </p>
        </div>
        {adminClubs.length > 0 ? <NewEventDialog clubs={adminClubs} userId={user.id} /> : null}
      </div>

      <div className="mt-8 grid gap-3 sm:grid-cols-4">
        <Stat label="Participation points" value={me?.points ?? 0} highlight />
        <Stat label="Campus rank" value={rank ? `#${rank}` : "—"} />
        <Stat label="Events registered" value={regs.length} />
        <Stat label="Events attended" value={attended} />
      </div>

      <h2 className="mt-12 text-2xl font-bold">Your upcoming events</h2>
      {upcoming.length === 0 ? (
        <div className="mt-4 rounded-xl border border-dashed border-border p-10 text-center">
          <p className="text-sm text-muted-foreground">You haven't registered for anything yet.</p>
          <Button variant="link" asChild>
            <Link to="/events">Browse events</Link>
          </Button>
        </div>
      ) : (
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          {upcoming.map((event) => (
            <EventCard key={event.id} event={event} />
          ))}
        </div>
      )}

      {regs.length > 0 ? (
        <>
          <h2 className="mt-12 text-2xl font-bold">Participation history</h2>
          <ul className="mt-4 divide-y divide-border overflow-hidden rounded-xl border border-border bg-card">
            {regs
              .filter((r) => r.events)
              .sort(
                (a, b) =>
                  new Date(b.events!.starts_at).getTime() - new Date(a.events!.starts_at).getTime(),
              )
              .map((r) => (
                <li key={r.id} className="flex items-center gap-4 px-5 py-3.5 text-sm">
                  <span className="flex-1 truncate font-medium">{r.events!.title}</span>
                  <span className="hidden text-xs text-muted-foreground sm:block">
                    {format(new Date(r.events!.starts_at), "d MMM yyyy")}
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs font-semibold">
                    <Sparkles className="size-3.5 text-accent" />
                    {r.attended ? r.events!.points : Math.floor(r.events!.points / 2)}
                  </span>
                </li>
              ))}
          </ul>
        </>
      ) : null}

      {adminClubs.length > 0 ? (
        <>
          <h2 className="mt-12 text-2xl font-bold">Attendance</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Coordinator tools for{" "}
            <span className="font-medium text-foreground">
              {adminClubs.map((c) => c.name).join(", ")}
            </span>
            . Open an event to mark students present — they get half points on sign-up and the
            other half once you mark them present.
          </p>
          <AttendanceManager clubs={adminClubs} />
        </>
      ) : null}
    </div>
  );
}

function Stat({
  label,
  value,
  highlight,
}: {
  label: string;
  value: string | number;
  highlight?: boolean;
}) {
  return (
    <div
      className={
        highlight
          ? "rounded-xl bg-gradient-accent p-5 text-accent-foreground shadow-soft"
          : "rounded-xl border border-border bg-card p-5 shadow-soft"
      }
    >
      <p className="text-xs uppercase tracking-wider opacity-80">{label}</p>
      <p className="mt-1 font-display text-3xl font-bold">{value}</p>
    </div>
  );
}

function NewEventDialog({
  clubs,
  userId,
}: {
  clubs: Array<{ id: string; name: string }>;
  userId: string;
}) {
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    club_id: clubs[0]?.id ?? "",
    title: "",
    description: "",
    venue: "",
    category: "Workshop",
    starts_at: "",
    registration_opens_at: "",
    capacity: "",
    points: "10",
  });

  const create = useMutation({
    mutationFn: async () => {
      const { error } = await supabase.from("events").insert({
        club_id: form.club_id,
        title: form.title,
        description: form.description,
        venue: form.venue,
        category: form.category,
        starts_at: new Date(form.starts_at).toISOString(),
        registration_opens_at: form.registration_opens_at
          ? new Date(form.registration_opens_at).toISOString()
          : null,
        capacity: form.capacity ? Number(form.capacity) : null,
        points: Number(form.points) || 10,
        created_by: userId,
      });
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Event published");
      setOpen(false);
      qc.invalidateQueries({ queryKey: ["events"] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>
          <CalendarPlus className="size-4" /> Post an event
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Post a new event</DialogTitle>
          <DialogDescription>
            It goes live on the campus feed immediately for students to register.
          </DialogDescription>
        </DialogHeader>

        <form
          className="space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            create.mutate();
          }}
        >
          <div className="space-y-1.5">
            <Label>Club</Label>
            <Select
              value={form.club_id}
              onValueChange={(v) => setForm((f) => ({ ...f, club_id: v }))}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select club" />
              </SelectTrigger>
              <SelectContent>
                {clubs.map((c) => (
                  <SelectItem key={c.id} value={c.id}>
                    {c.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="title">Title</Label>
            <Input
              id="title"
              required
              value={form.title}
              onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="desc">Description</Label>
            <Textarea
              id="desc"
              rows={4}
              value={form.description}
              onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="venue">Venue</Label>
              <Input
                id="venue"
                value={form.venue}
                onChange={(e) => setForm((f) => ({ ...f, venue: e.target.value }))}
              />
            </div>
            <div className="space-y-1.5">
              <Label>Category</Label>
              <Select
                value={form.category}
                onValueChange={(v) => setForm((f) => ({ ...f, category: v }))}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {CATEGORIES.map((c) => (
                    <SelectItem key={c} value={c}>
                      {c}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="starts">Starts at</Label>
              <Input
                id="starts"
                type="datetime-local"
                required
                value={form.starts_at}
                onChange={(e) => setForm((f) => ({ ...f, starts_at: e.target.value }))}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="points">Points</Label>
              <Input
                id="points"
                type="number"
                min={1}
                value={form.points}
                onChange={(e) => setForm((f) => ({ ...f, points: e.target.value }))}
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="regopen">Registration opens at (optional)</Label>
            <Input
              id="regopen"
              type="datetime-local"
              value={form.registration_opens_at}
              onChange={(e) => setForm((f) => ({ ...f, registration_opens_at: e.target.value }))}
            />
            <p className="text-xs text-muted-foreground">
              Leave blank to open registration right away (event shows as Live).
            </p>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="cap">Capacity (optional)</Label>
            <Input
              id="cap"
              type="number"
              min={1}
              value={form.capacity}
              onChange={(e) => setForm((f) => ({ ...f, capacity: e.target.value }))}
            />
          </div>

          <Button type="submit" className="w-full" disabled={create.isPending}>
            Publish event
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
