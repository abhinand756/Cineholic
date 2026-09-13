"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import { Search, X } from "lucide-react";

export function SearchBox({ autoFocus = false }: { autoFocus?: boolean }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initial = searchParams.get("q") ?? "";
  const [query, setQuery] = useState(initial);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (autoFocus) inputRef.current?.focus();
  }, [autoFocus]);

  useEffect(() => {
    const handler = setTimeout(() => {
      const value = query.trim();
      if (value) {
        router.push(`/search?q=${encodeURIComponent(value)}`, { scroll: false });
      } else {
        router.push("/search", { scroll: false });
      }
    }, 350);
    return () => clearTimeout(handler);
  }, [query, router]);

  return (
    <motion.div
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="relative"
    >
      <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-zinc-500" />
      <input
        ref={inputRef}
        type="text"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Search for movies, cast or crew…"
        className="h-13 w-full rounded-2xl border border-line bg-surface px-12 text-base text-foreground placeholder:text-zinc-500 focus:border-brand/50 focus:outline-none focus:ring-4 focus:ring-brand/10"
      />
      {query && (
        <button
          onClick={() => {
            setQuery("");
            router.push("/search", { scroll: false });
          }}
          aria-label="Clear search"
          className="absolute right-4 top-1/2 -translate-y-1/2 rounded-full p-1 text-zinc-500 transition-colors hover:bg-white/10 hover:text-white"
        >
          <X className="h-4 w-4" />
        </button>
      )}
    </motion.div>
  );
}