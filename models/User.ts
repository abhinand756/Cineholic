import { Schema, model, models } from "mongoose";

export interface IUser {
  _id?: string;
  name?: string | null;
  email?: string | null;
  emailVerified?: Date | null;
  image?: string | null;
  coverImage?: string | null;
  password?: string | null;
  createdAt?: Date;
}

const UserSchema = new Schema<IUser>(
  {
    name: { type: String },
    email: { type: String, unique: true, sparse: true },
    emailVerified: { type: Date },
    image: { type: String },
    coverImage: { type: String },
    password: { type: String, select: false },
  },
  {
    strict: false,
    timestamps: true,
  }
);

const User = models["User"] || model<IUser>("User", UserSchema);

export default User;