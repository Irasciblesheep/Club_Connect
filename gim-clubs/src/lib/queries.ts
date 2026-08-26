import { supabase } from "@/integrations/supabase/client";

export type Club = {
  id: string;
  name: string;
  slug: string;
  tagline: string | null;
  description: string | null;
  accent: string;
};

export type EventRow = {
  id: string;
  club_id: string;
  title: string;
  description: string | null;
  venue: string | null;
  category: string;
  starts_at: string;
  registration_opens_at?: string | null;
  ends_at: string | null;
  capacity: number | null;
  registered_count?: number;
  points: number;
  cover_url: string | null;
  clubs?: Pick<Club, "id" | "name" | "slug" | "accent"> | null;
};

export type LeaderboardRow = {
  user_id: string;
  full_name: string;
  batch: string | null;
  events_joined: number;
  points: number;
};

const EVENT_SELECT = "*, clubs(id, name, slug, accent)";

export const clubsQuery = {
  queryKey: ["clubs"],
  queryFn: async (): Promise<Club[]> => {
    const { data, error } = await supabase.from("clubs").select("*").order("name");
    if (error) throw error;
    return (data ?? []) as Club[];
  },
};

export const eventsQuery = {
  queryKey: ["events"],
  queryFn: async (): Promise<EventRow[]> => {
    const { data, error } = await supabase
      .from("events")
      .select(EVENT_SELECT)
      .order("starts_at", { ascending: true });
    if (error) throw error;
    return (data ?? []) as unknown as EventRow[];
  },
};

export function eventQuery(id: string) {
  return {
    queryKey: ["event", id],
    queryFn: async (): Promise<EventRow | null> => {
      const { data, error } = await supabase
        .from("events")
        .select(EVENT_SELECT)
        .eq("id", id)
        .maybeSingle();
      if (error) throw error;
      return (data ?? null) as unknown as EventRow | null;
    },
  };
}

export function eventRegistrationsQuery(eventId: string) {
  return {
    queryKey: ["registrations", eventId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("registrations")
        .select("id, user_id, attended, created_at")
        .eq("event_id", eventId);
      if (error) throw error;

      const rows = (data ?? []) as Array<{
        id: string;
        user_id: string;
        attended: boolean;
        created_at: string;
      }>;
      if (rows.length === 0) return [];

      const { data: profs, error: pErr } = await supabase
        .from("profiles")
        .select("id, full_name, batch")
        .in("id", rows.map((r) => r.user_id));
      if (pErr) throw pErr;

      const byId = new Map((profs ?? []).map((p) => [p.id, p]));
      return rows.map((r) => ({
        ...r,
        profiles: byId.get(r.user_id)
          ? {
              full_name: byId.get(r.user_id)!.full_name,
              batch: byId.get(r.user_id)!.batch,
            }
          : null,
      })) as Array<{
        id: string;
        user_id: string;
        attended: boolean;
        created_at: string;
        profiles: { full_name: string; batch: string | null } | null;
      }>;
    },
  };
}


export const leaderboardQuery = {
  queryKey: ["leaderboard"],
  queryFn: async (): Promise<LeaderboardRow[]> => {
    const { data, error } = await supabase
      .from("leaderboard")
      .select("*")
      .order("points", { ascending: false })
      .limit(100);
    if (error) throw error;
    return (data ?? []) as unknown as LeaderboardRow[];
  },
};

export function myRegistrationsQuery(userId: string | undefined) {
  return {
    queryKey: ["my-registrations", userId],
    enabled: Boolean(userId),
    queryFn: async () => {
      if (!userId) return [];
      const { data, error } = await supabase
        .from("registrations")
        .select(`id, attended, event_id, events(${EVENT_SELECT.replace("*, ", "*, ")})`)
        .eq("user_id", userId);
      if (error) throw error;
      return (data ?? []) as unknown as Array<{
        id: string;
        attended: boolean;
        event_id: string;
        events: EventRow | null;
      }>;
    },
  };
}

export function myClubAdminQuery(userId: string | undefined) {
  return {
    queryKey: ["club-admin", userId],
    enabled: Boolean(userId),
    queryFn: async (): Promise<Club[]> => {
      if (!userId) return [];
      const { data, error } = await supabase
        .from("club_admins")
        .select("clubs(*)")
        .eq("user_id", userId);
      if (error) throw error;
      return ((data ?? []) as unknown as Array<{ clubs: Club | null }>)
        .map((row) => row.clubs)
        .filter((c): c is Club => Boolean(c));
    },
  };
}

export function profileQuery(userId: string | undefined) {
  return {
    queryKey: ["profile", userId],
    enabled: Boolean(userId),
    queryFn: async () => {
      if (!userId) return null;
      const { data, error } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", userId)
        .maybeSingle();
      if (error) throw error;
      return data;
    },
  };
}

export function clubEventsQuery(clubIds: string[]) {
  return {
    queryKey: ["club-events", clubIds.slice().sort().join(",")],
    enabled: clubIds.length > 0,
    queryFn: async (): Promise<EventRow[]> => {
      if (clubIds.length === 0) return [];
      const { data, error } = await supabase
        .from("events")
        .select(EVENT_SELECT)
        .in("club_id", clubIds)
        .order("starts_at", { ascending: false });
      if (error) throw error;
      return (data ?? []) as unknown as EventRow[];
    },
  };
}
