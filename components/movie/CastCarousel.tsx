"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";

import { profileImage } from "@/lib/movie-utils";
import type { CastMember } from "@/types";
import { CdnImage } from "@/components/ui/CdnImage";

export function CastCarousel({ cast }: { cast: CastMember[] }) {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const [showLeft, setShowLeft] = useState(false);
  const [showRight, setShowRight] = useState(true);

  if (cast.length === 0) return null;

  const onScroll = () => {
    const el = scrollerRef.current;
    if (!el) return;
    setShowLeft(el.scrollLeft > 10);
    setShowRight(el.scrollLeft < el.scrollWidth - el.clientWidth - 10);
  };

  const scroll = (dir: 1 | -1) => {
    scrollerRef.current?.scrollBy({ left: dir * 300, behavior: "smooth" });
  };

  return (
    <div className="relative">
      <div
        ref={scrollerRef}
        onScroll={onScroll}
        className="no-scrollbar smooth-scroll -mx-4 flex snap-x gap-3 overflow-x-auto overflow-y-hidden scroll-px-4 px-4 py-2"
      >
        {cast.map((member, i) => {
          const photo = profileImage(member.profile_path);
          return (
            <motion.div
              key={`${member.id}-${i}`}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ duration: 0.3, delay: i * 0.02 }}
              className="w-[120px] flex-shrink-0 snap-start"
            >
              <Link
                href={`/person/${member.id}`}
                className="group block"
              >
                <div className="relative aspect-[3/4] w-full overflow-hidden rounded-2xl border border-line/60 bg-surface-2">
                  {photo ? (
                    <CdnImage
                      src={photo}
                      alt={member.name}
                      fill
                      sizes="120px"
                      srcSetWidths={[185]}
                      className="object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-surface-2 to-surface">
                      <span className="text-2xl font-bold text-zinc-600">
                        {member.name[0]}
                      </span>
                    </div>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
                  <div className="absolute inset-x-2 bottom-2">
                    <p className="truncate text-xs font-semibold">
                      {member.name}
                    </p>
                    <p className="truncate text-[11px] text-zinc-400">
                      {member.character || "—"}
                    </p>
                  </div>
                </div>
              </Link>
            </motion.div>
          );
        })}
      </div>

      {showLeft && (
        <button
          onClick={() => scroll(-1)}
          aria-label="Previous cast"
          className="absolute -left-3 top-1/2 z-10 hidden h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-line bg-black/80 backdrop-blur lg:flex"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>
      )}
      {showRight && (
        <button
          onClick={() => scroll(1)}
          aria-label="Next cast"
          className="absolute -right-3 top-1/2 z-10 hidden h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-line bg-black/80 backdrop-blur lg:flex"
        >
          <ChevronRight className="h-5 w-5" />
        </button>
      )}
    </div>
  );
}