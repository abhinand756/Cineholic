import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { auth } from "@/lib/auth";
import connectToDatabase from "@/lib/mongodb";
import Rating from "@/models/Rating";

interface RouteContext {
  params: Promise<{ id: string }>;
}

function badRequest(message: string) {
  return NextResponse.json({ error: message }, { status: 400 });
}

// POST /api/movies/[id]/ratings
// Body: { value: number } where value is 1-10.
// Upserts the user's rating; a value of null deletes it (un-rate).
export async function POST(req: Request, { params }: RouteContext) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Authentication required" }, { status: 401 });
  }

  try {
    const { id } = await params;
    const movieId = Number(id);
    if (!movieId) return badRequest("Invalid movie id");

    const body = (await req.json()) as { value?: number | null };
    const value = body.value;

    await connectToDatabase();

    if (value === null) {
      await Rating.deleteOne({ movieId, userId: session.user.id });
      revalidatePath(`/movies/${movieId}`);
      return NextResponse.json({ rating: null, message: "Rating removed" });
    }

    if (typeof value !== "number" || value < 1 || value > 10) {
      return badRequest("Rating must be a number between 1 and 10");
    }

    const rating = await Rating.findOneAndUpdate(
      { movieId, userId: session.user.id },
      { $set: { value } },
      { new: true, upsert: true }
    );
    revalidatePath(`/movies/${movieId}`);

    return NextResponse.json({ rating }, { status: 200 });
  } catch (error) {
    console.error("Error saving rating:", error);
    return NextResponse.json({ error: "Failed to save rating" }, { status: 500 });
  }
}