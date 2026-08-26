import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { myRegistrationsQuery } from "@/lib/queries";

/**
 * Shows a "Withdraw registration" action when the signed-in student is
 * registered for the event and the event hasn't started yet.
 */
export function WithdrawButton({
  eventId,
  startsAt,
  className,
  size = "sm",
}: {
  eventId: string;
  startsAt: string;
  className?: string;
  size?: "sm" | "default";
}) {
  const { user } = useAuth();
  const qc = useQueryClient();
  const { data: regs = [] } = useQuery(myRegistrationsQuery(user?.id));
  const mine = regs.find((r) => r.event_id === eventId);
  const past = new Date(startsAt).getTime() < Date.now();

  const withdraw = useMutation({
    mutationFn: async () => {
      if (!mine) return;
      const { error } = await supabase.from("registrations").delete().eq("id", mine.id);
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Registration withdrawn");
      qc.invalidateQueries({ queryKey: ["my-registrations"] });
      qc.invalidateQueries({ queryKey: ["registrations", eventId] });
      qc.invalidateQueries({ queryKey: ["leaderboard"] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  if (!user || !mine || past) return null;

  return (
    <Button
      type="button"
      variant="outline"
      size={size}
      className={className}
      disabled={withdraw.isPending}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        withdraw.mutate();
      }}
    >
      {withdraw.isPending ? "Withdrawing…" : "Withdraw registration"}
    </Button>
  );
}
