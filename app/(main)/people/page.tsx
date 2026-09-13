import type { Metadata } from "next";
import Link from "next/link";
import { Flame, Star, TrendingUp } from "lucide-react";

import { tmdb } from "@/lib/tmdb";
import type { PersonSearchResult } from "@/types";
import { PersonCard } from "@/components/person/PersonCard";
import { Pagination } from "@/components/movie/CategoryTabs";
import { EmptyResult, LoadError } from "@/components/ui/StateMessages";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "People — Actors & Directors",
  description: "Browse popular and trending actors and directors.",
};

interface SearchParams {
  category?: string;
  page?: string;
}

export default async function PeoplePage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const { category: raw, page: pageParam } = await searchParams;
  const category = raw === "trending" ? "trending" : "popular";
  const page = Math.max(1, Math.min(Number(pageParam) || 1, 500));

  let data;
  try {
    data = await tmdb.peopleByCategory(category, page);
  } catch {
    return <LoadError message="Couldn't load people right now." backHref="/" />;
  }

  const tabs: { key: "popular" | "trending"; label: string; icon: React.ReactNode; description: string }[] = [
    {
      key: "popular",
      label: "Popular",
      icon: <Star className="h-4 w-4" />,
      description: "The most celebrated stars of the moment",
    },
    {
      key: "trending",
      label: "Trending",
      icon: <Flame className="h-4 w-4" />,
      description: "People generating buzz this week",
    },
  ];
  const active = tabs.find((t) => t.key === category)!;

  return (
    <div id="top" className="mx-auto w-full px-4 py-8 sm:px-6 lg:px-8 xl:px-12">
      <div className="mb-8">
        <div className="flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-brand/15 text-brand">
            <TrendingUp className="h-5 w-5" />
          </span>
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight">
              <span className="text-gradient">People</span> of cinema
            </h1>
            <p className="mt-1 text-sm text-zinc-500">Explore actors, directors and filmmakers.</p>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-2">
          {tabs.map((tab) => {
            const selected = tab.key === category;
            return (
              <Link
                key={tab.key}
                href={
                  tab.key === "popular"
                    ? "/people"
                    : "/people?category=trending"
                }
                className={`flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium transition-colors ${
                  selected
                    ? "border-brand bg-brand text-white"
                    : "border-line bg-white/5 text-zinc-400 hover:bg-white/10 hover:text-white"
                }`}
              >
                {tab.icon}
                {tab.label}
              </Link>
            );
          })}
        </div>
      </div>

      <div className="mb-6 flex items-center justify-between">
        <h2 className="text-lg font-bold text-zinc-200">
          {active.label}{" "}
          <span className="text-sm font-normal text-zinc-500">{active.description}</span>
        </h2>
        {data.total_results > 0 && (
          <span className="text-xs text-zinc-600">{data.total_results.toLocaleString()} people</span>
        )}
      </div>

      {data.results.length === 0 ? (
        <EmptyResult />
      ) : (
        <>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
            {data.results.map((person: PersonSearchResult) => (
              <PersonCard key={person.id} person={person} />
            ))}
          </div>
          <Pagination page={page} totalPages={data.total_pages} />
        </>
      )}
    </div>
  );
}