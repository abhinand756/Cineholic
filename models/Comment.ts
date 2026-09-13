import { Schema, model, models } from "mongoose";

export interface IComment {
  _id?: string;
  movieId: number;
  userId: string;
  username: string;
  userImage?: string | null;
  text: string;
  upvotes: { userId: string; createdAt: Date }[];
  createdAt?: Date;
  updatedAt?: Date;
}

const CommentSchema = new Schema<IComment>(
  {
    movieId: { type: Number, required: true, index: true },
    userId: { type: String, required: true },
    username: { type: String, required: true },
    userImage: { type: String, default: null },
    text: { type: String, required: true, maxlength: 600 },
    upvotes: {
      type: [
        {
          userId: { type: String, required: true },
          createdAt: { type: Date, default: Date.now },
        },
      ],
      default: [],
    },
  },
  {
    timestamps: true,
  }
);

CommentSchema.index({ movieId: 1, createdAt: -1 });

const Comment = models.Comment || model<IComment>("Comment", CommentSchema);

export default Comment;