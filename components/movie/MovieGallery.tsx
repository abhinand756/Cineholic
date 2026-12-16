"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { X, ZoomIn, ChevronLeft, ChevronRight } from "lucide-react";
import type { ImageItem } from "@/types";
import { backdropImage } from "@/lib/movie-utils";
import { CdnImage } from "@/components/ui/CdnImage";

export function MovieGallery({ backdrops }: { backdrops: ImageItem[] }) {
  const items = backdrops.slice(0, 12);
  const [active, setActive] = useState<number | null>(null);
  if (items.length === 0) return null;

  const prev = () => setActive((v) => (v === null ? null : (v + items.length - 1) % items.length));
  const next = () => setActive((v) => (v === null ? null : (v + 1) % items.length));

  return (
    <section className="mt-10">
      <h2 className="mb-4 text-xl font-bold">
        Gallery
        <span className="ml-2 text-sm font-normal text-zinc-500">
          {items.length} backdrops
        </span>
      </h2>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {items.map((img, i) => (
          <button
            key={img.file_path}
            onClick={() => setActive(i)}
            className="group relative aspect-video overflow-hidden rounded-xl border border-line bg-surface-2"
          >
            <CdnImage
              src={backdropImage(img.file_path, "w300")}
              alt={`Backdrop ${i + 1}`}
              fill
              sizes="(max-width: 640px) 50vw, 25vw"
              srcSetWidths={[300, 780]}
              className="object-cover transition-transform duration-300 group-hover:scale-105"
            />
            <span className="absolute inset-0 flex items-center justify-center bg-black/0 opacity-0 transition-all group-hover:bg-black/40 group-hover:opacity-100">
              <ZoomIn className="h-6 w-6 text-white" />
            </span>
          </button>
        ))}
      </div>

      <AnimatePresence>
        {active !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[60] flex items-center justify-center bg-black/90 p-4 backdrop-blur-sm"
            onClick={() => setActive(null)}
          >
            <button
              aria-label="Close"
              className="absolute right-5 top-5 rounded-full bg-white/10 p-2.5 text-white hover:bg-white/20"
              onClick={() => setActive(null)}
            >
              <X className="h-5 w-5" />
            </button>

            <button
              aria-label="Previous"
              className="absolute left-4 top-1/2 -translate-y-1/2 rounded-full bg-white/10 p-2.5 text-white hover:bg-white/20"
              onClick={(e) => {
                e.stopPropagation();
                prev();
              }}
            >
              <ChevronLeft className="h-5 w-5" />
            </button>

            <button
              aria-label="Next"
              className="absolute right-4 top-1/2 -translate-y-1/2 rounded-full bg-white/10 p-2.5 text-white hover:bg-white/20"
              onClick={(e) => {
                e.stopPropagation();
                next();
              }}
            >
              <ChevronRight className="h-5 w-5" />
            </button>

            <motion.div
              key={active}
              initial={{ opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              className="relative aspect-video w-full max-w-5xl"
              onClick={(e) => e.stopPropagation()}
            >
              <CdnImage
                src={backdropImage(items[active].file_path, "w1280")}
                alt={`Backdrop ${active + 1}`}
                fill
                sizes="90vw"
                srcSetWidths={[780, 1280]}
                className="rounded-2xl object-cover"
              />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}