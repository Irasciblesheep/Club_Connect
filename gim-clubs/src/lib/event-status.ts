import type { EventRow } from "@/lib/queries";

export type EventStatus = "live" | "upcoming" | "past";

/** live = registration open now, upcoming = registration hasn't opened yet, past = already started */
export function eventStatus(event: Pick<EventRow, "starts_at" | "registration_opens_at">): EventStatus {
  const now = Date.now();
  if (new Date(event.starts_at).getTime() < now) return "past";
  const opens = event.registration_opens_at ? new Date(event.registration_opens_at).getTime() : null;
  if (opens && opens > now) return "upcoming";
  return "live";
}
