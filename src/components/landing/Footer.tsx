import { Link } from "react-router-dom";

export function Footer() {
  return (
    <footer className="border-t border-border py-10">
      <div className="mx-auto flex max-w-6xl flex-col items-center gap-4 px-4 text-center sm:flex-row sm:justify-between sm:text-left">
        <Link
          to="/"
          className="font-display text-sm font-semibold tracking-tight"
        >
          Campus<span className="text-primary">Connect</span>
        </Link>
        <p className="text-xs text-muted-foreground">
          Built for students, one connected step at a time.
        </p>
      </div>
    </footer>
  );
}
