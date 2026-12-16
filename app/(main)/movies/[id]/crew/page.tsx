import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, User } from "lucide-react";

import { getMovie } from "@/lib/tmdb";
import { profileImage } from "@/lib/movie-utils";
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
    const movie = await getMovie(Number(id));
    return { title: `${movie.title} — Full Cast & Crew` };
  } catch {
    return { title: "Cast & Crew" };
  }
}

export default async function CrewPage({ params }: RouteParams) {
  const { id } = await params;
  const movieId = Number(id);
  if (!movieId) notFound();

  let movie;
  try {
    movie = await getMovie(movieId);
  } catch {
    return <LoadError message="Couldn't load the cast & crew." backHref="/movies" />;
  }

  const departments = movie.credits?.crew
    ? Array.from(new Set(movie.credits.crew.map((c) => c.department))).map((d) => ({
        name: d,
        members: movie.credits!.crew.filter((c) => c.department === d),
      }))
    : [];

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <Link
        href={`/movies/${movieId}`}
        prefetch={false}
        className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-zinc-400 transition-colors hover:text-brand"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to {movie.title}
      </Link>

      <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
        {movie.title}
        <span className="ml-2 text-lg font-semibold text-zinc-500">
          Cast &amp; Crew
        </span>
      </h1>

      {/* Cast */}
      <section className="mt-8">
        <h2 className="mb-4 text-lg font-bold">
          Cast
          <span className="ml-2 text-sm font-normal text-zinc-500">
            {movie.credits?.cast.length ?? 0}
          </span>
        </h2>
        {movie.credits && movie.credits.cast.length > 0 ? (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
            {movie.credits.cast.map((member) => (
              <Link
                key={member.id}
                href={`/person/${member.id}`}
                prefetch={false}
                className="group flex items-start gap-3 rounded-2xl border border-line bg-surface p-3.5 transition-colors hover:border-brand/40"
              >
                <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl">
                  {member.profile_path ? (
                    <CdnImage
                      src={profileImage(member.profile_path, "w185")}
                      alt={member.name}
                      fill
                      sizes="64px"
                      className="object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-surface-2 text-zinc-600">
                      <User className="h-6 w-6" />
                    </div>
                  )}
                </div>
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold group-hover:text-brand">
                    {member.name}
                  </p>
                  <p className="truncate text-xs text-zinc-500">
                    {member.character ?? "—"}
                  </p>
                  <p className="mt-1 text-[11px] uppercase tracking-wider text-zinc-600">
                    {member.order < 5 ? "Lead" : "Supporting"}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <p className="text-sm text-zinc-600">No cast information available.</p>
        )}
      </section>

      {/* Crew by department */}
      {departments.map((dept) => (
        <section key={dept.name} className="mt-10">
          <h2 className="mb-4 text-lg font-bold">
            {dept.name}
            <span className="ml-2 text-sm font-normal text-zinc-500">
              {dept.members.length}
            </span>
          </h2>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {dept.members.slice(0, 30).map((member) => (
              <Link
                key={`${member.id}-${member.job}`}
                href={`/person/${member.id}`}
                prefetch={false}
                className="group flex items-center gap-3 rounded-2xl border border-line bg-surface px-4 py-3 transition-colors hover:border-brand/40"
              >
                <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-full">
                  {member.profile_path ? (
                    <CdnImage
                      src={profileImage(member.profile_path, "w185")}
                      alt={member.name}
                      fill
                      sizes="44px"
                      className="object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-surface-2 text-sm font-bold text-zinc-600">
                      {member.name[0]}
                    </div>
                  )}
                </div>
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold group-hover:text-brand">
                    {member.name}
                  </p>
                  <p className="truncate text-xs text-zinc-500">{member.job}</p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}