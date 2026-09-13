import Link from "next/link";
import { Clapperboard } from "lucide-react";

export default function NotFound() {
  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center px-4 text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-brand/15">
        <Clapperboard className="h-8 w-8 text-brand" />
      </div>
      <h1 className="mt-6 text-5xl font-extrabold tracking-tight">404</h1>
      <p className="mt-3 text-zinc-500">
        This scene doesn&apos;t exist. The page you&apos;re looking for was cut.
      </p>
      <div className="mt-8 flex gap-3">
        <Link
          href="/"
          className="inline-flex h-11 items-center rounded-full bg-brand px-6 text-sm font-medium text-white transition-colors hover:bg-brand-dim"
        >
          Back to home
        </Link>
        <Link
          href="/movies"
          className="inline-flex h-11 items-center rounded-full border border-line bg-white/5 px-6 text-sm font-medium text-white transition-colors hover:bg-white/10"
        >
          Browse movies
        </Link>
      </div>
    </div>
  );
}