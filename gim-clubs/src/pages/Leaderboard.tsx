import { useQuery } from "@tanstack/react-query";
import { Crown, Medal, Trophy } from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuth } from "@/lib/auth";
import { leaderboardQuery } from "@/lib/queries";
import { AuthGate } from "@/components/auth-gate";

export default function LeaderboardPageGated() {
  return (
    <AuthGate what="the leaderboard">
      <LeaderboardPage />
    </AuthGate>
  );
}

const podiumIcons = [Crown, Trophy, Medal];

const sampleRows = [
  { user_id: "s1", full_name: "Ananya Rane", batch: "PGDM 2025-27", events_joined: 14, points: 260 },
  { user_id: "s2", full_name: "Rohit Naik", batch: "PGDM 2025-27", events_joined: 12, points: 235 },
  { user_id: "s3", full_name: "Ishita Kamat", batch: "PGDM 2026-28", events_joined: 12, points: 220 },
  { user_id: "s4", full_name: "Aditya Shenoy", batch: "PGDM 2025-27", events_joined: 11, points: 205 },
  { user_id: "s5", full_name: "Meghna Pai", batch: "PGDM 2026-28", events_joined: 10, points: 190 },
  { user_id: "s6", full_name: "Kabir Fernandes", batch: "PGDM-HCM 2025-27", events_joined: 10, points: 180 },
  { user_id: "s7", full_name: "Sneha Desai", batch: "PGDM 2026-28", events_joined: 9, points: 165 },
  { user_id: "s8", full_name: "Arjun Kulkarni", batch: "PGDM-BDA 2025-27", events_joined: 8, points: 150 },
  { user_id: "s9", full_name: "Tanvi Salgaonkar", batch: "PGDM 2026-28", events_joined: 7, points: 135 },
  { user_id: "s10", full_name: "Dev Menon", batch: "PGDM 2025-27", events_joined: 7, points: 120 },
  { user_id: "s11", full_name: "Riya Gaonkar", batch: "PGDM-HCM 2026-28", events_joined: 6, points: 110 },
  { user_id: "s12", full_name: "Yash Prabhu", batch: "PGDM 2025-27", events_joined: 5, points: 95 },
];

function LeaderboardPage() {
  const { data, isLoading } = useQuery(leaderboardQuery);
  const { user } = useAuth();

  const isSample = !isLoading && (data ?? []).length === 0;
  const rows = isSample ? sampleRows : (data ?? []);

  const top3 = rows.slice(0, 3);
  const rest = rows.slice(3);

  return (
    <div className="mx-auto max-w-4xl px-4 py-12">
      <h1 className="text-3xl font-bold sm:text-4xl">Participation leaderboard</h1>
      <p className="mt-2 max-w-xl text-muted-foreground">
        Points come from registering for club events, and double when the club marks you present.
      </p>

      {isSample ? (
        <p className="mt-4 inline-block rounded-full border border-border bg-muted px-3 py-1 text-xs font-medium text-muted-foreground">
          Sample standings — real rankings appear once students register for events.
        </p>
      ) : null}

      {isLoading ? (
        <p className="mt-10 text-sm text-muted-foreground">Crunching the numbers…</p>
      ) : rows.length === 0 ? (
        <p className="mt-10 rounded-xl border border-dashed border-border p-10 text-center text-sm text-muted-foreground">
          No participation yet. Be the first to register for an event.
        </p>
      ) : (
        <>
          <div className="mt-8 grid gap-3 sm:grid-cols-3">
            {top3.map((row, i) => {
              const Icon = podiumIcons[i];
              return (
                <div
                  key={row.user_id}
                  className={cn(
                    "rounded-xl border p-5 shadow-soft",
                    i === 0
                      ? "border-gold bg-gradient-accent text-accent-foreground"
                      : "border-border bg-card",
                  )}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-display text-2xl font-bold">#{i + 1}</span>
                    {Icon ? <Icon className="size-5" /> : null}
                  </div>
                  <p className="mt-3 truncate font-semibold">{row.full_name || "Student"}</p>
                  <p className={cn("text-xs", i === 0 ? "opacity-80" : "text-muted-foreground")}>
                    {row.batch ?? "GIM"} · {row.events_joined} events
                  </p>
                  <p className="mt-3 font-display text-3xl font-bold">{row.points}</p>
                  <p className={cn("text-xs", i === 0 ? "opacity-80" : "text-muted-foreground")}>
                    points
                  </p>
                </div>
              );
            })}
          </div>

          <ul className="mt-6 divide-y divide-border overflow-hidden rounded-xl border border-border bg-card">
            {rest.map((row, i) => (
              <li
                key={row.user_id}
                className={cn(
                  "flex items-center gap-4 px-5 py-3.5 text-sm",
                  row.user_id === user?.id && "bg-primary-soft",
                )}
              >
                <span className="w-8 font-display font-bold text-muted-foreground">{i + 4}</span>
                <span className="flex-1 truncate font-medium">{row.full_name || "Student"}</span>
                <span className="hidden text-xs text-muted-foreground sm:block">
                  {row.events_joined} events
                </span>
                <span className="w-16 text-right font-display font-bold">{row.points}</span>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
