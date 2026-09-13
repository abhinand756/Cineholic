"use client";

import { useEffect } from "react";
import { Clapperboard } from "lucide-react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Page error:", error);
  }, [error]);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background px-4 text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-brand/15">
        <Clapperboard className="h-8 w-8 text-brand" />
      </div>
      <h1 className="mt-6 text-2xl font-bold">Something went wrong</h1>
      <p className="mt-2 max-w-md text-sm text-zinc-500">
        The projector hit a snag. Try again.
      </p>
      <button
        onClick={reset}
        className="mt-8 inline-flex h-11 items-center rounded-full bg-brand px-6 text-sm font-medium text-white transition-colors hover:bg-brand-dim"
      >
        Try again
      </button>
    </div>
  );
}