import { Schema, model, models } from "mongoose";

export interface IRecentlyViewed {
  userId: string;
  movieId: number;
  viewedAt: Date;
}

const RecentlyViewedSchema = new Schema<IRecentlyViewed>(
  {
    userId: { type: String, required: true },
    movieId: { type: Number, required: true },
    viewedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

RecentlyViewedSchema.index({ userId: 1, movieId: 1 }, { unique: true });
RecentlyViewedSchema.index({ userId: 1, viewedAt: -1 });

const RecentlyViewed =
  models.RecentlyViewed ||
  model<IRecentlyViewed>("RecentlyViewed", RecentlyViewedSchema);

export default RecentlyViewed;