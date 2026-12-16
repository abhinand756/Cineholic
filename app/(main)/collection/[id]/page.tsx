import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Clapperboard, Film } from "lucide-react";

import { getCollection } from "@/lib/tmdb";
import { backdropImage, posterImage } from "@/lib/movie-utils";
import { MovieGrid } from "@/components/movie/MovieGrid";
import { CdnImage } from "@/components/ui/CdnImage";
import { LoadError } from "@/components/ui/StateMessages";

export const revalidate = 21600;

export function generateStaticParams() {
  return [];
}

interface RouteParams {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: RouteParams): Promise<Metadata> {
  const { id } = await params;
  try {
    const collection = await getCollection(Number(id));
    return {
      title: collection.name,
      description: collection.overview?.slice(0, 160) ?? `${collection.name} collection.`,
    };
  } catch {
    return { title: "Collection" };
  }
}

export default async function CollectionPage({ params }: RouteParams) {
  const { id } = await params;
  const collectionId = Number(id);
  if (!collectionId) notFound();

  let collection;
  try {
    collection = await getCollection(collectionId);
  } catch {
    return <LoadError message="Couldn't load this collection." backHref="/movies" />;
  }

  const backdrop = backdropImage(collection.backdrop_path, "w1280");
  const poster = posterImage(collection.poster_path, "w500");

  return (
    <article className="-mt-16">
      <div className="relative">
        <div className="relative h-[46vh] min-h-[280px] w-full overflow-hidden">
          {backdrop ? (
            <CdnImage
              src={backdrop}
              alt={collection.name}
              fill
              preload
              sizes="100vw"
              srcSetWidths={[780, 1280]}
              className="object-cover object-center"
            />
          ) : (
            <div className="absolute inset-0 bg-gradient-to-br from-brand/20 via-surface-2 to-surface" />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-background via-background/40 to-background/20" />
        </div>

        <div className="absolute inset-x-0 bottom-0 z-10">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex items-end gap-5 pb-10">
              {poster && (
                <CdnImage
                  src={poster}
                  alt={collection.name}
                  width={160}
                  height={240}
                  srcSetWidths={[342, 500]}
                  className="hidden w-40 rounded-2xl border border-line shadow-2xl shadow-black/50 sm:block"
                />
              )}
              <div className="flex flex-wrap items-center gap-3">
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand/15 text-brand">
                  <Clapperboard className="h-6 w-6" />
                </span>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-widest text-zinc-500">
                    Collection
                  </p>
                  <h1 className="text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl">
                    {collection.name}
                  </h1>
                  <p className="mt-1 text-sm text-zinc-400">
                    {collection.parts.length} movies
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
        {collection.overview && (
          <p className="mt-6 max-w-3xl text-[15px] leading-relaxed text-zinc-300">
            {collection.overview}
          </p>
        )}

        {collection.parts.length > 0 ? (
          <div className="mt-8">
            <div className="mb-4 flex items-center gap-2">
              <Film className="h-5 w-5 text-brand" />
              <h2 className="text-xl font-bold">Movies in this collection</h2>
            </div>
            <MovieGrid movies={collection.parts} />
          </div>
        ) : (
          <p className="mt-8 text-sm text-zinc-600">
            No movies found in this collection yet.
          </p>
        )}
      </div>
    </article>
  );
}