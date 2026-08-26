import { Link } from "react-router-dom";

export function SiteFooter() {
  return (
    <footer className="mt-24 border-t border-border bg-surface">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-10 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="font-display text-sm font-bold">GIM Clubs</p>
          <p className="mt-1 max-w-md text-sm text-muted-foreground">
            The student club events platform for Goa Institute of Management — Sanquelim campus.
          </p>
        </div>
        <nav className="flex flex-wrap gap-5 text-sm text-muted-foreground">
          <Link to="/events" className="hover:text-foreground">
            Events
          </Link>
          <Link to="/clubs" className="hover:text-foreground">
            Clubs
          </Link>
          <Link to="/leaderboard" className="hover:text-foreground">
            Leaderboard
          </Link>
        </nav>
      </div>
    </footer>
  );
}
