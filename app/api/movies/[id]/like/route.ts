import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { auth } from "@/lib/auth";
import connectToDatabase from "@/lib/mongodb";
import Like from "@/models/Like";

interface RouteContext {
  params: Promise<{ id: string }>;
}

// POST /api/movies/[id]/like — toggles like
export async function POST(req: Request, { params }: RouteContext) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Authentication required" }, { status: 401 });
  }

  try {
    const { id } = await params;
    const movieId = Number(id);
    if (!movieId) {
      return NextResponse.json({ error: "Invalid movie id" }, { status: 400 });
    }

    const body = (await req.json()) as { liked?: boolean };
    const liked = Boolean(body.liked);

    await connectToDatabase();

    if (liked) {
      await Like.updateOne(
        { movieId, userId: session.user.id },
        { $setOnInsert: { movieId, userId: session.user.id } },
        { upsert: true }
      );
    } else {
      await Like.deleteOne({ movieId, userId: session.user.id });
    }

    const count = await Like.countDocuments({ movieId });
    revalidatePath(`/movies/${movieId}`);

    return NextResponse.json({ liked, count });
  } catch (error) {
    console.error("Error toggling like:", error);
    return NextResponse.json({ error: "Failed to update like" }, { status: 500 });
  }
}