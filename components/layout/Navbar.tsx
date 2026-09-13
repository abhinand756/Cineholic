"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession } from "next-auth/react";
import { AnimatePresence, motion } from "framer-motion";
import { Clapperboard, LogOut, Menu, Search, User, X } from "lucide-react";

import { Button, ButtonLink } from "@/components/ui/Button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/Avatar";
import { signOut } from "next-auth/react";

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/movies", label: "Movies" },
  { href: "/explore", label: "Explore" },
  { href: "/people", label: "People" },
];

export function Navbar() {
  const pathname = usePathname();
  const { data: session, status } = useSession();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const initials = session?.user?.name
    ?.split(" ")
    .map((n) => n[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${scrolled ? "border-b border-line/60 bg-background/80 backdrop-blur-xl" : "bg-transparent"
        }`}
    >
      <nav className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-8">
          <Link href="/" className="group flex items-center gap-2">
            <motion.span
              whileHover={{ rotate: -8, scale: 1.05 }}
              className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand shadow-lg shadow-brand/30"
            >
              <Clapperboard className="h-5 w-5 text-white" />
            </motion.span>
            <span className="text-lg font-extrabold tracking-tight">
              Cine<span className="text-brand">holic</span>
            </span>
          </Link>

          <div className="hidden items-center gap-1 md:flex">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={`relative rounded-full px-4 py-2 text-sm font-medium transition-colors hover:text-white ${pathname === link.href ? "text-white" : "text-zinc-400"
                  }`}
              >
                {pathname === link.href && (
                  <motion.span
                    layoutId="nav-pill"
                    className="absolute inset-0 -z-10 rounded-full bg-white/8"
                    transition={{ type: "spring", stiffness: 380, damping: 30 }}
                  />
                )}
                {link.label}
              </Link>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <ButtonLink
            href="/search"
            className={`hidden sm:flex ${pathname === "/search" ? "text-white" : "text-zinc-400 hover:text-white"}`}
            variant="ghost"
            size="icon"
          >
            <Search className="h-5 w-5" />
          </ButtonLink>

          {status === "loading" ? (
            <div className="bg-transparent h-9 w-24 rounded-[8px] border border-zinc-400" />
          ) : session?.user ? (
            <div className="group relative">
              <div className="flex cursor-pointer items-center gap-2 rounded-full border border-white/10 bg-white/5 py-1 pl-1 pr-3 transition-colors hover:bg-white/10">
                <Avatar className="h-8 w-8">
                  {session.user.image ? (
                    <AvatarImage src={session.user.image} alt={session.user.name ?? ""} />
                  ) : null}
                  <AvatarFallback>{initials ?? "U"}</AvatarFallback>
                </Avatar>
                <span className="hidden text-sm font-medium lg:block">
                  {session.user.name ?? "User"}
                </span>
              </div>

              <div className="invisible absolute right-0 top-full z-50 w-56 translate-y-2 pt-2 opacity-0 transition-all duration-200 group-hover:visible group-hover:translate-y-0 group-hover:opacity-100">
                <div className="overflow-hidden rounded-2xl border border-line bg-surface shadow-2xl shadow-black/50">
                  <div className="border-b border-line px-4 py-3">
                    <p className="truncate text-sm font-semibold">
                      {session.user.name ?? "User"}
                    </p>
                    <p className="truncate text-xs text-zinc-500">
                      {session.user.email}
                    </p>
                  </div>
                  <MenuLink href="/profile" icon={<User className="h-4 w-4" />}>
                    My Profile
                  </MenuLink>
                  <MenuLink href="/watchlist" icon={<Clapperboard className="h-4 w-4" />}>
                    Watchlist
                  </MenuLink>
                  <button
                    onClick={() => signOut({ callbackUrl: "/" })}
                    className="flex w-full items-center gap-3 px-4 py-3 text-sm text-zinc-400 transition-colors hover:bg-white/5 hover:text-red-400"
                  >
                    <LogOut className="h-4 w-4" />
                    Sign out
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <ButtonLink href="/login" variant="ghost" size="sm" className="hidden sm:inline-flex">
                Log in
              </ButtonLink>
              <ButtonLink href="/register" size="sm">
                Sign up
              </ButtonLink>
            </div>
          )}

          <Button
            variant="ghost"
            size="icon"
            className="md:hidden"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </Button>
        </div>
      </nav>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="border-b border-line bg-background md:hidden"
          >
            <div className="space-y-1 px-4 py-4">
              {NAV_LINKS.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className={`block rounded-xl px-4 py-3 text-sm font-medium ${pathname === link.href
                    ? "bg-white/8 text-white"
                    : "text-zinc-400 hover:bg-white/5"
                    }`}
                >
                  {link.label}
                </Link>
              ))}
              <Link
                href="/search"
                onClick={() => setMobileOpen(false)}
                className="flex items-center gap-2 rounded-xl px-4 py-3 text-sm font-medium text-zinc-400 hover:bg-white/5"
              >
                <Search className="h-4 w-4" /> Search
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}

function MenuLink({
  href,
  icon,
  children,
}: {
  href: string;
  icon: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      className="flex items-center gap-3 px-4 py-3 text-sm text-zinc-400 transition-colors hover:bg-white/5 hover:text-white"
    >
      {icon}
      {children}
    </Link>
  );
}