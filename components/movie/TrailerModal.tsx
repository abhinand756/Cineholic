"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import { Clapperboard, Play, X } from "lucide-react";

import type { Video } from "@/types";

interface TrailerModalProps {
  trailer: Video;
}

export function TrailerModal({ trailer }: TrailerModalProps) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="mt-5 flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl border border-brand/30 bg-gradient-to-r from-brand/20 to-brand/5 px-4 py-3 text-sm font-semibold text-white transition-all hover:from-brand hover:to-brand-dim hover:shadow-lg hover:shadow-brand/30 active:scale-[0.98]"
      >
        <Play className="h-5 w-5 fill-current" />
        Watch Trailer
      </button>

      {typeof document !== "undefined" &&
        createPortal(
          <AnimatePresence>
            {open && (
              <motion.div
                className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                <motion.div
                  className="absolute inset-0 bg-black/80 backdrop-blur-md"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  onClick={() => setOpen(false)}
                />

                <motion.div
                  className="relative w-full max-w-6xl"
                  initial={{ opacity: 0, scale: 0.92, y: 24 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95, y: 12 }}
                  transition={{ type: "spring", damping: 26, stiffness: 320 }}
                >
                  <div className="mb-3 flex items-center justify-between">
                    <div className="flex min-w-0 items-center gap-3">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-brand to-brand-dim text-white shadow-lg shadow-brand/40">
                        <Clapperboard className="h-4.5 w-4.5" />
                      </span>
                      <div className="min-w-0">
                        <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-brand">
                          Official Trailer
                        </p>
                        <p className="truncate text-sm font-medium text-zinc-200">
                          {trailer.name}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setOpen(false)}
                      aria-label="Close trailer"
                      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/10 bg-white/5 text-zinc-300 backdrop-blur transition-all hover:bg-white/15 hover:text-white active:scale-95"
                    >
                      <X className="h-5 w-5" />
                    </button>
                  </div>

                  <div className="relative aspect-video w-full overflow-hidden rounded-3xl border border-white/10 bg-black shadow-2xl shadow-brand/20 ring-1 ring-white/10">
                    {open && (
                      <iframe
                        src={`https://www.youtube-nocookie.com/embed/${trailer.key}?autoplay=1&mute=1&rel=0&modestbranding=1&playsinline=1&color=white`}
                        title={trailer.name}
                        allow="autoplay; encrypted-media; picture-in-picture"
                        allowFullScreen
                        className="absolute inset-0 h-full w-full"
                      />
                    )}
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body
        )}
    </>
  );
}