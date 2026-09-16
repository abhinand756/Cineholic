"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession, signOut } from "next-auth/react";
import { AnimatePresence, motion, type Variants } from "framer-motion";
import {
  Clapperboard,
  Compass,
  Home,
  LogOut,
  Menu,
  Search,
  User,
  Users,
  X,
} from "lucide-react";

import { Button, ButtonLink } from "@/components/ui/Button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/Avatar";

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/movies", label: "Movies" },
  { href: "/explore", label: "Explore" },
  { href: "/people", label: "People" },
];

const MOBILE_LINKS = [
  { href: "/", label: "Home", icon: Home },
  { href: "/movies", label: "Movies", icon: Clapperboard },
  { href: "/explore", label: "Explore", icon: Compass },
  { href: "/people", label: "People", icon: Users },
];

const listVariants: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.06, delayChildren: 0.1 } },
  exit: { transition: { staggerChildren: 0.04, staggerDirection: -1 } },
};

const itemVariants: Variants = {
  hidden: { opacity: 0, x: 28 },
  show: {
    opacity: 1,
    x: 0,
    transition: { type: "spring", stiffness: 360, damping: 30 },
  },
  exit: { opacity: 0, x: 24, transition: { duration: 0.15 } },
};

export function Navbar() {
  const pathname = usePathname();
  const { data: session, status } = useSession();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);

  useEffect(() => {
    if (status !== "authenticated" || session?.user?.image) return;
    let cancelled = false;
    fetch("/api/current-user")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!cancelled) setAvatarUrl(data?.user?.image ?? null);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [status, session?.user?.image]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  const close = () => setMobileOpen(false);

  const initials = session?.user?.name
    ?.split(" ")
    .map((n) => n[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  const avatarSrc = session?.user?.image ?? avatarUrl;

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
        scrolled
          ? "border-b border-line/60 bg-background/80 backdrop-blur-xl"
          : "bg-transparent"
      }`}
    >
      <nav className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-4 lg:gap-8">
          <Link href="/" className="group flex items-center gap-2">
            <motion.span
              whileHover={{ rotate: -8, scale: 1.05 }}
              className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand shadow-lg shadow-brand/30"
            >
              <Clapperboard className="h-5 w-5 text-white" />
            </motion.span>
            <span className="hidden text-lg font-extrabold tracking-tight sm:block">
              Cine<span className="text-brand">holic</span>
            </span>
          </Link>

          <div className="hidden items-center gap-1 sm:flex">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={`relative rounded-full px-4 py-2 text-sm font-medium transition-colors hover:text-white ${
                  pathname === link.href ? "text-white" : "text-zinc-400"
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
            aria-label="Search movies and people"
            className={`hidden sm:flex ${
              pathname === "/search" ? "text-white" : "text-zinc-400 hover:text-white"
            }`}
            variant="ghost"
            size="icon"
          >
            <Search className="h-5 w-5" />
          </ButtonLink>

          {status === "loading" ? (
            <div className="hidden h-9 w-24 animate-pulse rounded-[8px] border border-zinc-400 sm:block" />
          ) : session?.user ? (
            <div className="group relative hidden sm:block">
              <div className="flex cursor-pointer items-center gap-2 rounded-full border border-white/10 bg-white/5 py-1 pl-1 pr-1 sm:pr-3 transition-colors hover:bg-white/10">
                <Avatar className="h-8 w-8">
                  {avatarSrc ? (
                    <AvatarImage src={avatarSrc} alt={session.user.name ?? ""} />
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
                  <MenuLink
                    href="/watchlist"
                    icon={<Clapperboard className="h-4 w-4" />}
                  >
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
            <div className="hidden items-center gap-2 sm:flex">
              <ButtonLink href="/login" variant="ghost" size="sm">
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
            className="sm:hidden"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="Toggle menu"
          >
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={mobileOpen ? "close" : "menu"}
                initial={{ rotate: -90, opacity: 0, scale: 0.6 }}
                animate={{ rotate: 0, opacity: 1, scale: 1 }}
                exit={{ rotate: 90, opacity: 0, scale: 0.6 }}
                transition={{ duration: 0.18 }}
                className="flex"
              >
                {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
              </motion.span>
            </AnimatePresence>
          </Button>
        </div>
      </nav>

      {/* Mobile drawer — below sm */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.button
              key="mobile-overlay"
              aria-label="Close menu"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
              onClick={close}
              className="fixed inset-0 z-40 sm:hidden"
              style={{ background: "rgba(0,0,0,0.65)", backdropFilter: "blur(6px)" }}
            />
            <motion.aside
              key="mobile-panel"
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", stiffness: 340, damping: 32 }}
              className="fixed inset-y-0 right-0 z-50 flex w-[86vw] max-w-sm flex-col border-l border-line bg-background/95 backdrop-blur-2xl sm:hidden"
            >
              {/* Brand row */}
              <div className="flex items-center justify-between px-5 pb-4 pt-5">
                <Link href="/" onClick={close} className="flex items-center gap-2">
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand shadow-lg shadow-brand/30">
                    <Clapperboard className="h-5 w-5 text-white" />
                  </span>
                  <span className="text-lg font-extrabold tracking-tight">
                    Cine<span className="text-[#ff5252]">holic</span>
                  </span>
                </Link>
                <motion.button
                  initial={{ rotate: -90, opacity: 0 }}
                  animate={{ rotate: 0, opacity: 1 }}
                  transition={{ delay: 0.05, type: "spring", stiffness: 350, damping: 26 }}
                  onClick={close}
                  aria-label="Close menu"
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-white/5 text-zinc-300 transition-colors hover:bg-white/10 hover:text-white"
                >
                  <X className="h-5 w-5" />
                </motion.button>
              </div>

              {/* Account section */}
              <div className="px-5 pb-4">
                <motion.div
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.08, type: "spring", stiffness: 300, damping: 28 }}
                >
                  {status === "loading" ? (
                    <div className="animate-pulse rounded-2xl border border-line bg-white/5 p-3">
                      <div className="flex items-center gap-3">
                        <div className="h-11 w-11 rounded-full bg-white/10" />
                        <div className="space-y-2">
                          <div className="h-3.5 w-28 rounded bg-white/10" />
                          <div className="h-3 w-36 rounded bg-white/10" />
                        </div>
                      </div>
                    </div>
                  ) : session?.user ? (
                    <div className="flex items-center gap-3 rounded-2xl border border-brand/20 bg-brand/5 p-3">
                      <Avatar className="h-11 w-11 border border-white/10">
                        {avatarSrc ? (
                          <AvatarImage
                            src={avatarSrc}
                            alt={session.user.name ?? ""}
                          />
                        ) : null}
                        <AvatarFallback>{initials ?? "U"}</AvatarFallback>
                      </Avatar>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold">
                          {session.user.name ?? "User"}
                        </p>
                        <p className="truncate text-xs text-zinc-500">
                          {session.user.email}
                        </p>
                      </div>
                    </div>
                  ) : (
                    <div className="grid grid-cols-2 gap-2">
                      <ButtonLink href="/login" onClick={close} variant="outline" size="sm">
                        Log in
                      </ButtonLink>
                      <ButtonLink href="/register" onClick={close} size="sm">
                        Sign up
                      </ButtonLink>
                    </div>
                  )}
                </motion.div>
              </div>

              {/* Nav links */}
              <motion.nav
                variants={listVariants}
                initial="hidden"
                animate="show"
                exit="exit"
                className="flex-1 overflow-y-auto border-t border-line px-3 py-3"
              >
                {MOBILE_LINKS.map((link) => {
                  const active = pathname === link.href;
                  const Icon = link.icon;
                  return (
                    <motion.div key={link.href} variants={itemVariants}>
                      <Link
                        href={link.href}
                        onClick={close}
                        className={`relative flex items-center gap-3 rounded-2xl px-4 py-3 text-[15px] font-medium transition-colors ${
                          active
                            ? "bg-white/8 text-white"
                            : "text-zinc-400 hover:bg-white/5 hover:text-white"
                        }`}
                      >
                        {active && (
                          <motion.span
                            layoutId="mnav-accent"
                            className="absolute left-0 top-1/2 h-6 w-1 -translate-y-1/2 rounded-full bg-brand"
                            transition={{ type: "spring", stiffness: 400, damping: 30 }}
                          />
                        )}
                        <Icon className={`h-5 w-5 ${active ? "text-brand" : ""}`} />
                        {link.label}
                      </Link>
                    </motion.div>
                  );
                })}

                <motion.div variants={itemVariants}>
                  <Link
                    href="/search"
                    onClick={close}
                    className="mt-2 flex items-center gap-3 rounded-2xl border border-line bg-white/5 px-4 py-3 text-[15px] font-medium text-zinc-400 transition-colors hover:border-brand/40 hover:bg-brand/10 hover:text-white"
                  >
                    <Search className="h-5 w-5 text-brand" />
                    Search films &amp; people
                    <span className="ml-auto rounded-md border border-line px-1.5 py-0.5 text-[10px] text-zinc-500">
                      ⌘K
                    </span>
                  </Link>
                </motion.div>
              </motion.nav>

              {/* Footer */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0, y: 12 }}
                transition={{ delay: 0.35, duration: 0.25 }}
                className="border-t border-line px-5 py-4"
              >
                {session?.user ? (
                  <div className="space-y-2">
                    <div className="grid grid-cols-2 gap-2">
                      <ButtonLink
                        href="/profile"
                        onClick={close}
                        variant="outline"
                        size="sm"
                      >
                        <User className="h-4 w-4" /> Profile
                      </ButtonLink>
                      <ButtonLink
                        href="/watchlist"
                        onClick={close}
                        variant="outline"
                        size="sm"
                      >
                        <Clapperboard className="h-4 w-4" /> Watchlist
                      </ButtonLink>
                    </div>
                    <button
                      onClick={() => signOut({ callbackUrl: "/" })}
                      className="flex w-full items-center justify-center gap-2 rounded-full border border-red-500/30 bg-red-500/10 px-4 py-2 text-sm font-medium text-red-400 transition-colors hover:bg-red-500/20"
                    >
                      <LogOut className="h-4 w-4" /> Sign out
                    </button>
                  </div>
                ) : (
                  <p className="text-center text-[11px] uppercase tracking-[0.2em] text-zinc-400">
                    Cine<span className="text-[#ff5252]">holic</span> · your cinematic home
                  </p>
                )}
              </motion.div>
            </motion.aside>
          </>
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