"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { User } from "lucide-react";

import { profileImage } from "@/lib/movie-utils";
import type { PersonSearchResult } from "@/types";
import { CdnImage } from "@/components/ui/CdnImage";

export function PersonCard({ person }: { person: PersonSearchResult }) {
  const photo = profileImage(person.profile_path);

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.35 }}
    >
      <Link href={`/person/${person.id}`} className="group block">
        <div className="relative aspect-[3/4] overflow-hidden rounded-2xl border border-line/60 bg-surface-2">
          {photo ? (
            <CdnImage
              src={photo}
              alt={person.name}
              fill
              sizes="(max-width: 640px) 50vw, 200px"
              srcSetWidths={[185, 342]}
              className="object-cover transition-transform duration-300 group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-surface-2 to-surface">
              <User className="h-10 w-10 text-zinc-600" />
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
          <div className="absolute inset-x-2 bottom-2">
            <p className="truncate text-sm font-semibold">{person.name}</p>
            {person.known_for?.length > 0 && (
              <p className="truncate text-[11px] text-zinc-400">
                {person.known_for[0].title}
              </p>
            )}
          </div>
        </div>
      </Link>
    </motion.div>
  );
}