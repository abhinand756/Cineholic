import { Star } from "lucide-react";

export function RatingBadge({
  value,
  size = "md",
  votes,
}: {
  value: number;
  size?: "sm" | "md";
  votes?: number;
}) {
  const rounded = Math.round(value * 10) / 10;
  const color =
    rounded >= 7 ? "text-emerald-400" : rounded >= 5 ? "text-accent" : "text-red-400";

  return (
    <div className="flex items-center gap-1.5">
      <Star
        className={
          size === "sm" ? "h-3.5 w-3.5 fill-accent text-accent" : "h-4 w-4 fill-accent text-accent"
        }
      />
      <span className={`font-semibold ${color} ${size === "sm" ? "text-xs" : "text-sm"}`}>
        {rounded.toFixed(1)}
      </span>
      {votes !== undefined && (
        <span className="text-xs text-zinc-500">({votes.toLocaleString()})</span>
      )}
    </div>
  );
}