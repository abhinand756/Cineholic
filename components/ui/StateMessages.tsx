import Link from "next/link";
import { Clapperboard, RefreshCw } from "lucide-react";

export function LoadError({
  message = "We couldn't load this content right now.",
  backHref = "/",
  backLabel = "Back home",
}: {
  message?: string;
  backHref?: string;
  backLabel?: string;
}) {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center px-4 py-20 text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-brand/10">
        <Clapperboard className="h-8 w-8 text-brand" />
      </div>
      <p className="mt-6 max-w-md text-lg font-semibold text-zinc-300">
        {message}
      </p>
      <p className="mt-2 max-w-md text-sm text-zinc-500">
        This is usually a temporary hiccup with the movie database. Give it a
        moment and try again.
      </p>
      <div className="mt-8 flex gap-3">
        <a
          href=""
          onClick={(e) => {
            e.preventDefault();
            window.location.reload();
          }}
          className="inline-flex h-11 items-center gap-2 rounded-full bg-brand px-6 text-sm font-medium text-white transition-colors hover:bg-brand-dim"
        >
          <RefreshCw className="h-4 w-4" /> Try again
        </a>
        <Link
          href={backHref}
          className="inline-flex h-11 items-center rounded-full border border-line bg-white/5 px-6 text-sm font-medium text-white transition-colors hover:bg-white/10"
        >
          {backLabel}
        </Link>
      </div>
    </div>
  );
}

export function EmptyResult({
  title = "Nothing here yet",
  message = "Try adjusting your filters or search.",
}: {
  title?: string;
  message?: string;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-line py-24 text-center">
      <p className="text-lg font-medium text-zinc-400">{title}</p>
      <p className="mt-1 text-sm text-zinc-600">{message}</p>
    </div>
  );
}