import { Schema, model, models } from "mongoose";

export interface IRating {
  _id?: string;
  movieId: number;
  userId: string;
  value: number;
  createdAt?: Date;
  updatedAt?: Date;
}

const RatingSchema = new Schema<IRating>(
  {
    movieId: { type: Number, required: true },
    userId: { type: String, required: true },
    value: { type: Number, required: true, min: 1, max: 10 },
  },
  {
    timestamps: true,
  }
);

RatingSchema.index({ movieId: 1, userId: 1 }, { unique: true });

const Rating = models.Rating || model<IRating>("Rating", RatingSchema);

export default Rating;