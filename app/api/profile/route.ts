import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import connectToDatabase from "@/lib/mongodb";
import User from "@/models/User";

const MAX_IMAGE_LENGTH = 2_000_000;
const IMAGE_SRC_RE = /^(https?:\/\/|data:image\/)/i;

function parseImage(value: string): string | null {
  const image = value.trim();
  if (!image) return null;
  if (image.length > MAX_IMAGE_LENGTH) {
    throw new Error("Image is too large (max ~2MB)");
  }
  if (!IMAGE_SRC_RE.test(image)) {
    throw new Error("Image must be a valid URL or image");
  }
  return image;
}

// PATCH /api/profile  { name, image, coverImage }
export async function PATCH(req: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Authentication required" }, { status: 401 });
  }

  let body: { name?: string; image?: string; coverImage?: string };
  try {
    body = (await req.json()) as { name?: string; image?: string; coverImage?: string };
  } catch {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }

  const updates: { name?: string; image?: string | null; coverImage?: string | null } = {};

  if (typeof body.name === "string") {
    const name = body.name.trim().slice(0, 40);
    if (!name) {
      return NextResponse.json({ error: "Name cannot be empty" }, { status: 400 });
    }
    updates.name = name;
  }

  try {
    if (typeof body.image === "string") updates.image = parseImage(body.image);
    if (typeof body.coverImage === "string") updates.coverImage = parseImage(body.coverImage);
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Invalid image" },
      { status: 400 }
    );
  }

  if (Object.keys(updates).length === 0) {
    return NextResponse.json({ error: "Nothing to update" }, { status: 400 });
  }

  try {
    await connectToDatabase();
    await User.updateOne({ _id: session.user.id }, { $set: updates });
    return NextResponse.json({ ok: true, ...updates });
  } catch (error) {
    console.error("Error updating profile:", error);
    return NextResponse.json({ error: "Failed to update profile" }, { status: 500 });
  }
}