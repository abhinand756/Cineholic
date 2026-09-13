import connectToDatabase from "@/lib/mongodb";
import RecentlyViewed from "@/models/RecentlyViewed";

export interface RecentlyViewedItem {
  movieId: number;
  viewedAt: string;
}

export async function recordRecentlyViewed(userId: string, movieId: number) {
  await connectToDatabase();
  await RecentlyViewed.updateOne(
    { userId, movieId },
    { $set: { viewedAt: new Date() } },
    { upsert: true }
  );
  const count = await RecentlyViewed.countDocuments({ userId });
  if (count > 24) {
    const oldest = await RecentlyViewed.find({ userId })
      .sort({ viewedAt: 1 })
      .limit(count - 24)
      .select("_id");
    if (oldest.length) {
      await RecentlyViewed.deleteMany({ _id: { $in: oldest.map((d) => d._id) } });
    }
  }
}

export async function getRecentlyViewed(
  userId: string,
  limit = 12
): Promise<RecentlyViewedItem[]> {
  await connectToDatabase();
  const docs = await RecentlyViewed.find({ userId })
    .sort({ viewedAt: -1 })
    .limit(limit)
    .lean();
  return docs.map((d) => ({
    movieId: d.movieId,
    viewedAt: (d.viewedAt as Date).toISOString(),
  }));
}