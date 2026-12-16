import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import connectToDatabase from "@/lib/mongodb";
import Comment from "@/models/Comment";
import { getMovieStats } from "@/lib/movie-interactions";
import { recordRecentlyViewed } from "@/lib/recently-viewed";

interface RouteContext {
  params: Promise<{ id: string }>;
}

// GET /api/movies/[id]/user-state — private per-user movie interactions & view tracking
export async function GET(req: Request, { params }: RouteContext) {
  const session = await auth();
  const userId = session?.user?.id ?? null;

  if (!userId) {
    return NextResponse.json(
      { authenticated: false },
      { headers: { "Cache-Control": "private, no-store" } }
    );
  }

  try {
    const { id } = await params;
    const movieId = Number(id);
    if (!movieId) {
      return NextResponse.json(
        { error: "Invalid movie id" },
        { status: 400, headers: { "Cache-Control": "private, no-store" } }
      );
    }

    const { searchParams } = new URL(req.url);
    if (searchParams.get("recordView") === "1") {
      recordRecentlyViewed(userId, movieId).catch(() => undefined);
    }

    await connectToDatabase();

    const [stats, upvotedDocs] = await Promise.all([
      getMovieStats(movieId, userId),
      Comment.find({ movieId, "upvotes.userId": userId })
        .select("_id")
        .lean(),
    ]);

    return NextResponse.json(
      {
        authenticated: true,
        stats,
        upvotedCommentIds: upvotedDocs.map((d) => String(d._id)),
      },
      { headers: { "Cache-Control": "private, no-store" } }
    );
  } catch (error) {
    console.error("Error fetching movie user state:", error);
    return NextResponse.json(
      { error: "Failed to load user state" },
      { status: 500, headers: { "Cache-Control": "private, no-store" } }
    );
  }
}
