import { Star } from "lucide-react";
import type { Review } from "@/types";
import {
  Avatar,
  AvatarFallback,
  getInitials,
} from "@/components/ui/Avatar";
import { CdnImage } from "@/components/ui/CdnImage";

function reviewAvatarPath(avatarPath: string | null): string | null {
  if (!avatarPath) return null;
  if (avatarPath.startsWith("/")) return `https://image.tmdb.org/t/p/w185${avatarPath}`;
  return avatarPath;
}

export function CriticReviews({ reviews }: { reviews: Review[] }) {
  if (!reviews || reviews.length === 0) return null;

  return (
    <section className="mt-10">
      <h2 className="mb-4 text-xl font-bold">
        Reviews
        <span className="ml-2 text-sm font-normal text-zinc-500">
          from critics
        </span>
      </h2>

      <div className="grid gap-4 lg:grid-cols-2">
        {reviews.slice(0, 4).map((review) => {
          const avatar = reviewAvatarPath(review.author_details.avatar_path);
          const authorName =
            review.author_details.name || review.author_details.username || review.author;
          return (
            <article
              key={review.id}
              className="flex flex-col rounded-2xl border border-line bg-surface p-5"
            >
              <div className="flex items-center gap-3">
                {avatar ? (
                  <CdnImage
                    src={avatar}
                    alt={authorName}
                    width={40}
                    height={40}
                    className="h-10 w-10 rounded-full object-cover"
                  />
                ) : (
                  <Avatar className="h-10 w-10 bg-surface-2">
                    <AvatarFallback className="text-xs">
                      {getInitials(authorName)}
                    </AvatarFallback>
                  </Avatar>
                )}
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold">{authorName}</p>
                  <div className="flex items-center gap-1.5">
                    {review.author_details.rating ? (
                      <span className="flex items-center gap-1 text-xs font-semibold text-accent">
                        <Star className="h-3 w-3 fill-accent" />
                        {review.author_details.rating.toFixed(1)}
                      </span>
                    ) : null}
                    <span className="text-[11px] text-zinc-500">
                      {new Date(review.created_at).toLocaleDateString("en-US", {
                        year: "numeric",
                        month: "short",
                        day: "numeric",
                      })}
                    </span>
                  </div>
                </div>
              </div>

              <div className="mt-3 line-clamp-5 text-sm leading-relaxed text-zinc-300">
                {review.content}
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}