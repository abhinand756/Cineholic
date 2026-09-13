import { Schema, model, models } from "mongoose";

export interface ILike {
  _id?: string;
  movieId: number;
  userId: string;
  createdAt?: Date;
}

const LikeSchema = new Schema<ILike>(
  {
    movieId: { type: Number, required: true },
    userId: { type: String, required: true },
  },
  {
    timestamps: true,
  }
);

LikeSchema.index({ movieId: 1, userId: 1 }, { unique: true });

const Like = models.Like || model<ILike>("Like", LikeSchema);

export default Like;