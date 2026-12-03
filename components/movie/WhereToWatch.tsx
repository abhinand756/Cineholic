import { Tv, MonitorPlay, ShoppingBag, DollarSign } from "lucide-react";
import type { WatchProvidersResult } from "@/types";
import { pickWatchProviderCountry } from "@/lib/movie-utils";
import { CdnImage } from "@/components/ui/CdnImage";

const providerIcons: Record<string, React.ReactNode> = {
  flatrate: <MonitorPlay className="h-4 w-4" />,
  rent: <ShoppingBag className="h-4 w-4" />,
  buy: <DollarSign className="h-4 w-4" />,
  ads: <Tv className="h-4 w-4" />,
};

const providerLabels: Record<string, string> = {
  flatrate: "Stream",
  rent: "Rent",
  buy: "Buy",
  free: "Free",
  ads: "Free (ads)",
  cinema: "Now playing",
};

export function WhereToWatch({ data }: { data?: WatchProvidersResult }) {
  const pick = pickWatchProviderCountry(data);
  if (!pick) return null;

  const { entry, country } = pick;
  const kinds = (
    ["flatrate", "rent", "buy", "free", "ads"] as const
  ).filter((k) => entry[k] && entry[k].length > 0);

  if (kinds.length === 0) return null;

  return (
    <section className="mt-8 rounded-2xl border border-line bg-surface p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-lg font-bold">Where to watch</h2>
        <span className="rounded-full bg-white/5 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-widest text-zinc-500">
          {country}
        </span>
      </div>

      <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {kinds.map((kind) => {
          const providers = entry[kind];
          if (!providers || providers.length === 0) return null;
          return (
            <div
              key={kind}
              className="rounded-xl border border-line bg-white/[0.03] p-3.5"
            >
              <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-zinc-500">
                {providerIcons[kind]}
                {providerLabels[kind]}
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                {providers.slice(0, 6).map((p) => (
                  <div
                    key={p.provider_id}
                    className="flex items-center gap-2 rounded-full border border-line bg-white/5 py-1 pl-1 pr-3"
                    title={p.provider_name}
                  >
                    {p.logo_path ? (
                      <CdnImage
                        src={`https://image.tmdb.org/t/p/w92${p.logo_path}`}
                        alt={p.provider_name}
                        width={28}
                        height={28}
                        className="h-7 w-7 rounded-full bg-white object-contain"
                      />
                    ) : (
                      <span className="flex h-7 w-7 items-center justify-center rounded-full bg-surface-2 text-xs font-bold">
                        {p.provider_name[0]}
                      </span>
                    )}
                    <span className="max-w-[100px] truncate text-xs font-medium text-zinc-300">
                      {p.provider_name}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}