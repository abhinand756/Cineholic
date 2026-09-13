import connectToDatabase from "@/lib/mongodb";
import Comment from "@/models/Comment";
import Like from "@/models/Like";
import Rating from "@/models/Rating";
import WatchlistItem from "@/models/WatchlistItem";

export interface MovieStats {
  ratingCount: number;
  ratingAverage: number;
  userRating: number | null;
  likeCount: number;
  userLiked: boolean;
  watchlisted: boolean;
  commentCount: number;
  ratingDistribution: number[];
}

export async function getMovieStats(
  movieId: number,
  userId?: string | null
): Promise<MovieStats> {
  await connectToDatabase();

  const [ratingAgg, likeCount, commentCount, userRating, userLike, watchlist] =
    await Promise.all([
      Rating.aggregate<
        {
          stats: { avg: number; count: number }[];
          values: { value: number; count: number }[];
        }
      >([
        { $match: { movieId } },
        {
          $facet: {
            stats: [
              { $group: { _id: null, avg: { $avg: "$value" }, count: { $sum: 1 } } },
            ],
            values: [
              {
                $group: {
                  _id: "$value",
                  count: { $sum: 1 },
                },
              },
            ],
          },
        },
      ]),
      Like.countDocuments({ movieId }),
      Comment.countDocuments({ movieId }),
      userId ? Rating.findOne({ movieId, userId }).select("value") : null,
      userId ? Like.findOne({ movieId, userId }) : null,
      userId ? WatchlistItem.findOne({ movieId, userId }) : null,
    ]);

  const stats = ratingAgg[0]?.stats?.[0];
  const distribution: number[] = Array(10).fill(0);
  ratingAgg[0]?.values?.forEach((v) => {
    if (v.value >= 1 && v.value <= 10) distribution[v.value - 1] = v.count;
  });

  return {
    ratingCount: stats?.count ?? 0,
    ratingAverage: stats ? Math.round(stats.avg * 10) / 10 : 0,
    userRating: userRating?.value ?? null,
    likeCount,
    userLiked: Boolean(userLike),
    watchlisted: Boolean(watchlist),
    commentCount,
    ratingDistribution: distribution,
  };
}