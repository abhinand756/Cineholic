import Link from "next/link";
import { Clapperboard } from "lucide-react";

export function Footer() {
  return (
    <footer className="mt-6 lg:mt-10 border-t border-line bg-[#0b0b0d]">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-4">
          <div className="md:col-span-2">
            <Link href="/" className="flex items-center gap-2">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand">
                <Clapperboard className="h-5 w-5 text-white" />
              </span>
              <span className="text-lg font-extrabold tracking-tight">
                Cine<span className="text-brand">holic</span>
              </span>
            </Link>
            <p className="mt-4 max-w-sm text-sm leading-6 text-zinc-400">
              Your one-stop destination for discovering, rating and reviewing movies.
              Explore trending hits, timeless classics and everything in between.
            </p>

            <p className="mt-4 text-sm text-white font-medium">Created by{" "}
              <Link href="https://abhinand.dev" target="_blank" rel="noopener noreferrer" className="text-brand hover:underline">Abhinand</Link>
            </p>
          </div>

          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-zinc-400">
              Explore
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              {[
                { href: "/movies", label: "Browse Movies" },
                { href: "/movies?category=top_rated", label: "Top Rated" },
                { href: "/movies?category=now_playing", label: "Now Playing" },
                { href: "/movies?category=upcoming", label: "Upcoming" },
              ].map((l) => (
                <li key={l.href}>
                  <Link href={l.href} prefetch={false} className="text-zinc-400 transition-colors hover:text-white">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-zinc-400">
              Account
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              {[
                { href: "/profile", label: "My Profile" },
                { href: "/watchlist", label: "Watchlist" },
                { href: "/login", label: "Log in" },
                { href: "/register", label: "Sign up" },
              ].map((l) => (
                <li key={l.href}>
                  <Link href={l.href} prefetch={false} className="text-zinc-400 transition-colors hover:text-white">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-line pt-6 sm:flex-row">
          <p className="text-xs text-zinc-400">
            © {new Date().getFullYear()} Cineholic. All rights reserved.
          </p>
          <p className="text-xs text-zinc-400">
            Movie data & imagery provided by{" "}
            <a
              href="https://www.themoviedb.org"
              target="_blank"
              rel="noreferrer noopener"
              className="font-medium text-white underline decoration-white/40 underline-offset-2 transition-colors hover:text-accent"
            >
              TMDB
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}