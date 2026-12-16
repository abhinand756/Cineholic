import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Cake, Calendar, Clapperboard, Globe, MapPin, Star, User } from "lucide-react";

import { getPerson, getPersonCredits } from "@/lib/tmdb";
import { profileImage } from "@/lib/movie-utils";
import { CdnImage } from "@/components/ui/CdnImage";
import type { Movie } from "@/types";
import { MovieGrid } from "@/components/movie/MovieGrid";
import { LoadError } from "@/components/ui/StateMessages";

export const revalidate = 86400;

export function generateStaticParams() {
  return [];
}

interface RouteParams {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: RouteParams): Promise<Metadata> {
  const { id } = await params;
  const personId = Number(id);
  if (!personId) return { title: "Actor" };

  try {
    const person = await getPerson(personId);
    return {
      title: person.name,
      description:
        person.biography?.slice(0, 160) ??
        `${person.name} — filmography, biography and known for.`,
    };
  } catch {
    return { title: "Actor" };
  }
}

function ageFrom(birthday: string, deathday?: string | null): number | null {
  const start = new Date(birthday);
  const end = deathday ? new Date(deathday) : new Date();
  if (isNaN(start.getTime())) return null;
  let age = end.getFullYear() - start.getFullYear();
  const m = end.getMonth() - start.getMonth();
  if (m < 0 || (m === 0 && end.getDate() < start.getDate())) age--;
  return age;
}

export default async function PersonPage({ params }: RouteParams) {
  const { id } = await params;
  const personId = Number(id);
  if (!personId) notFound();

  let person;
  let credits;
  try {
    [person, credits] = await Promise.all([
      getPerson(personId),
      getPersonCredits(personId),
    ]);
  } catch {
    return <LoadError message="We couldn't load this actor's page right now." />;
  }

  const age = person.birthday ? ageFrom(person.birthday, person.deathday) : null;

  const knownFor: Movie[] = credits.cast
    .filter((c) => c.poster_path && c.release_date)
    .sort((a, b) => b.vote_count - a.vote_count)
    .filter((c, i, arr) => arr.findIndex((x) => x.id === c.id) === i)
    .slice(0, 18)
    .map((c) => ({
      adult: false,
      backdrop_path: c.backdrop_path,
      genre_ids: c.genre_ids,
      id: c.id,
      original_language: "",
      original_title: c.original_title,
      overview: c.overview,
      popularity: c.popularity,
      poster_path: c.poster_path,
      release_date: c.release_date,
      title: c.title,
      video: false,
      vote_average: c.vote_average,
      vote_count: c.vote_count,
    }));

  const allCredits = [
    ...credits.cast.map((c) => ({ ...c, role: c.character ?? "Actor" })),
    ...credits.crew.map((c) => ({ ...c, role: c.job ?? "Crew" })),
  ]
    .filter((c) => c.release_date)
    .sort((a, b) => (b.release_date < a.release_date ? -1 : 1))
    .filter((c, i, arr) => arr.findIndex((x) => x.id === c.id) === i)
    .slice(0, 120);

  const photo = profileImage(person.profile_path, "h632");

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="grid gap-10 lg:grid-cols-[300px_1fr]">
        {/* --- Profile column --- */}
        <div className="lg:sticky lg:top-24 lg:self-start">
          <div className="relative aspect-[2/3] w-full max-w-[300px] overflow-hidden rounded-3xl border border-line bg-surface shadow-2xl shadow-black/50">
            {photo ? (
              <CdnImage
                src={photo}
                alt={person.name}
                fill
                sizes="300px"
                className="object-cover"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-surface-2 to-surface">
                <User className="h-24 w-24 text-zinc-700" />
              </div>
            )}
          </div>
        </div>

        {/* --- Info column --- */}
        <div className="min-w-0">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl">
                {person.name}
              </h1>
              <p className="mt-2 text-zinc-400">
                {person.known_for_department || "Actor/Actress"}
              </p>
            </div>
            <div className="flex items-center gap-3 rounded-2xl border border-line bg-surface px-5 py-3">
              <Star className="h-5 w-5 fill-accent text-accent" />
              <div>
                <p className="text-xl font-extrabold">
                  {(person.popularity ?? 0).toFixed(1)}
                </p>
                <p className="text-xs text-zinc-500">Popularity</p>
              </div>
            </div>
          </div>

          {/* Quick facts */}
          <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:max-w-2xl">
            <Fact
              icon={<Cake className="h-4 w-4" />}
              label="Born"
              value={person.birthday ?? "—"}
            />
            {person.deathday ? (
              <Fact
                icon={<Calendar className="h-4 w-4" />}
                label="Died"
                value={person.deathday}
              />
            ) : (
              <Fact
                icon={<Calendar className="h-4 w-4" />}
                label="Age"
                value={age ? `${age} years` : "—"}
              />
            )}
            <Fact
              icon={<MapPin className="h-4 w-4" />}
              label="Place of birth"
              value={person.place_of_birth ?? "—"}
            />
            <Fact
              icon={<Globe className="h-4 w-4" />}
              label="Known for"
              value={person.known_for_department || "—"}
            />
          </div>

          {person.homepage && (
            <a
              href={person.homepage}
              target="_blank"
              rel="noreferrer noopener"
              className="mt-6 inline-flex items-center gap-2 rounded-full border border-line bg-white/5 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:border-brand hover:text-brand"
            >
              <Globe className="h-4 w-4" />
              Official homepage
            </a>
          )}

          {/* Biography */}
          <section className="mt-10">
            <h2 className="mb-3 text-2xl font-bold">Biography</h2>
            <p className="text-[15px] leading-relaxed text-zinc-300">
              {person.biography
                ? person.biography.length > 2400
                  ? `${person.biography.slice(0, 2400)}…`
                  : person.biography
                : "No biography available for this person yet."}
            </p>
          </section>

          {/* Also known as */}
          {person.also_known_as?.length > 0 && (
            <section className="mt-8">
              <h2 className="mb-3 text-lg font-bold">Also known as</h2>
              <div className="flex flex-wrap gap-2">
                {person.also_known_as.slice(0, 12).map((alias) => (
                  <span
                    key={alias}
                    className="rounded-full border border-line bg-white/5 px-3 py-1 text-xs text-zinc-300"
                  >
                    {alias}
                  </span>
                ))}
              </div>
            </section>
          )}
        </div>
      </div>

      {/* Known for */}
      {knownFor.length > 0 && (
        <section className="mt-16">
          <div className="mb-5 flex items-center gap-2">
            <Clapperboard className="h-5 w-5 text-brand" />
            <h2 className="text-2xl font-bold">
              Known for
              <span className="ml-2 text-sm font-normal text-zinc-500">
                {knownFor.length} titles
              </span>
            </h2>
          </div>
          <MovieGrid movies={knownFor} />
        </section>
      )}

      {/* Filmography */}
      {allCredits.length > 0 && (
        <section className="mt-16">
          <h2 className="mb-5 text-2xl font-bold">
            Filmography
            <span className="ml-2 text-sm font-normal text-zinc-500">
              {allCredits.length} credits
            </span>
          </h2>
          <div className="overflow-hidden rounded-2xl border border-line">
            {allCredits.map((credit, i) => (
              <Link
                key={`${credit.id}-${i}`}
                href={`/movies/${credit.id}`}
                prefetch={false}
                className="flex items-center gap-4 border-b border-line/60 bg-surface px-4 py-3 transition-colors last:border-b-0 hover:bg-surface-2"
              >
                <span className="w-14 shrink-0 text-sm font-semibold text-zinc-500">
                  {credit.release_date.slice(0, 4) || "—"}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{credit.title}</p>
                  <p className="truncate text-xs text-zinc-500">{credit.role}</p>
                </div>
                <span className="flex shrink-0 items-center gap-1 text-xs font-semibold text-accent">
                  <Star className="h-3.5 w-3.5 fill-accent" />
                  {credit.vote_average?.toFixed(1)}
                </span>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

function Fact({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-2xl border border-line bg-surface p-4">
      <div className="flex items-center gap-2 text-zinc-500">
        {icon}
        <span className="text-xs uppercase tracking-wider">{label}</span>
      </div>
      <p className="mt-2 truncate text-sm font-semibold" title={value}>
        {value}
      </p>
    </div>
  );
}