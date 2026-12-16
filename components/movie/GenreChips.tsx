"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import type { Genre } from "@/types";

const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.03 } },
};

const item = {
  hidden: { opacity: 0, scale: 0.9 },
  show: { opacity: 1, scale: 1 },
};

export function GenreChips({ genres }: { genres: Genre[] }) {
  return (
    <motion.div
      variants={container}
      initial="hidden"
      animate="show"
      className="flex flex-wrap gap-2"
    >
      {genres.map((genre) => (
        <motion.div key={genre.id} variants={item}>
          <Link
            href={`/genre/${genre.id}`}
            prefetch={false}
            className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-4 py-2 text-sm font-medium text-zinc-300 transition-all duration-200 hover:border-brand/50 hover:bg-brand/10 hover:text-white"
          >
            {genre.name}
          </Link>
        </motion.div>
      ))}
    </motion.div>
  );
}