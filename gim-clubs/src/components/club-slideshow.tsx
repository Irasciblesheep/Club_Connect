import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { clubsQuery } from "@/lib/queries";
import { cn } from "@/lib/utils";

export function ClubSlideshow() {
  const { data: clubs = [] } = useQuery(clubsQuery);
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (clubs.length < 2) return;
    const t = setInterval(() => setIndex((i) => (i + 1) % clubs.length), 4000);
    return () => clearInterval(t);
  }, [clubs.length]);

  if (clubs.length === 0) return null;

  return (
    <div className="relative">
      <div className="relative h-72 overflow-hidden rounded-2xl border border-border sm:h-96">
        {clubs.map((club, i) => {
          const isActive = i === index;
          return (
            <div
              key={club.id}
              aria-hidden={!isActive}
              className={cn(
                "absolute inset-0 transition-opacity duration-700",
                isActive ? "opacity-100" : "pointer-events-none opacity-0",
              )}
            >
              <div
                className="absolute inset-0"
                style={{
                  background: `linear-gradient(135deg, ${club.accent} 0%, ${club.accent}99 55%, ${club.accent}55 100%)`,
                }}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/55 to-ink/10" />

              <div className="absolute inset-0 flex flex-col justify-end p-8 sm:p-12">
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-ink-foreground/70">
                  Student club
                </p>
                <h2 className="mt-2 font-display text-3xl font-bold text-ink-foreground sm:text-5xl">
                  {club.name}
                </h2>
                {club.tagline ? (
                  <p className="mt-2 text-lg text-ink-foreground/85">{club.tagline}</p>
                ) : null}
                {club.description ? (
                  <p className="mt-3 max-w-xl text-sm text-ink-foreground/70">{club.description}</p>
                ) : null}
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-4 flex flex-wrap justify-center gap-1.5">
        {clubs.map((club, i) => (
          <button
            key={club.id}
            type="button"
            aria-label={`Show ${club.name}`}
            onClick={() => setIndex(i)}
            className={cn(
              "h-1.5 rounded-full transition-all",
              i === index ? "w-6 bg-primary" : "w-3 bg-border hover:bg-muted-foreground/50",
            )}
          />
        ))}
      </div>
    </div>
  );
}
