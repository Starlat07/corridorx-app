import { Link, useRouterState } from "@tanstack/react-router";
import { Logo } from "./Logo";

const links = [
  { to: "/app", label: "Dashboard" },
  { to: "/app/send", label: "Send" },
  { to: "/app/transfers", label: "Transfers" },
  { to: "/app/scheduled", label: "Scheduled" },
];

export function Navbar() {
  const { location } = useRouterState();
  return (
    <header className="sticky top-0 z-40 border-b border-border/50 bg-background/70 backdrop-blur-xl">
      <div className="container-page flex h-16 items-center justify-between">
        <Link to="/" className="flex items-center">
          <Logo size={30} />
        </Link>
        <nav className="hidden gap-1 md:flex">
          {links.map((l) => {
            const active =
              l.to === "/app"
                ? location.pathname === "/app"
                : location.pathname.startsWith(l.to);
            return (
              <Link
                key={l.to}
                to={l.to}
                className={`rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                  active
                    ? "bg-surface-elevated text-primary"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {l.label}
              </Link>
            );
          })}
        </nav>
        <Link to="/app/send" className="btn-primary text-sm">
          Send money
        </Link>
      </div>
    </header>
  );
}
