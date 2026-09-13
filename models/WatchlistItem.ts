import { Schema, model, models } from "mongoose";

export interface IWatchlistItem {
  _id?: string;
  userId: string;
  movieId: number;
  createdAt?: Date;
}

const WatchlistItemSchema = new Schema<IWatchlistItem>(
  {
    userId: { type: String, required: true, index: true },
    movieId: { type: Number, required: true },
  },
  {
    timestamps: true,
  }
);

WatchlistItemSchema.index({ userId: 1, movieId: 1 }, { unique: true });

const WatchlistItem =
  models.WatchlistItem || model<IWatchlistItem>("WatchlistItem", WatchlistItemSchema);

export default WatchlistItem;