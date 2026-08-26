import { Link } from "react-router-dom";
import { Lock } from "lucide-react";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/lib/auth";

export function AuthGate({ children, what = "this page" }: { children: ReactNode; what?: string }) {
  const { user, loading } = useAuth();

  if (loading) {
    return <p className="mx-auto max-w-5xl px-4 py-20 text-sm text-muted-foreground">Loading…</p>;
  }

  if (!user) {
    return (
      <div className="mx-auto flex max-w-md flex-col items-center px-4 py-24 text-center">
        <span className="flex size-12 items-center justify-center rounded-full bg-secondary">
          <Lock className="size-5 text-muted-foreground" />
        </span>
        <h1 className="mt-5 text-2xl font-bold">Sign in to continue</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Only GIM students with an account can view {what}. Sign in to browse events, register and
          track your participation points.
        </p>
        <Button asChild className="mt-6">
          <Link to="/auth">Sign in</Link>
        </Button>
        <Button variant="ghost" asChild className="mt-2">
          <Link to="/">Back to home</Link>
        </Button>
      </div>
    );
  }

  return <>{children}</>;
}
