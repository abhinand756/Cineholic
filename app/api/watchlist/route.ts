import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import connectToDatabase from "@/lib/mongodb";
import WatchlistItem from "@/models/WatchlistItem";

// GET /api/watchlist — returns movie ids in the user's watchlist
export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Authentication required" }, { status: 401 });
  }

  try {
    await connectToDatabase();
    const items = await WatchlistItem.find({ userId: session.user.id })
      .sort({ createdAt: -1 })
      .select("movieId")
      .lean();

    return NextResponse.json({ movieIds: items.map((i) => i.movieId) });
  } catch (error) {
    console.error("Error fetching watchlist:", error);
    return NextResponse.json({ error: "Failed to load watchlist" }, { status: 500 });
  }
}

// POST /api/watchlist — add a movie
export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Authentication required" }, { status: 401 });
  }

  try {
    const body = (await req.json()) as { movieId?: number };
    const movieId = Number(body.movieId);
    if (!movieId) {
      return NextResponse.json({ error: "movieId is required" }, { status: 400 });
    }

    await connectToDatabase();
    await WatchlistItem.updateOne(
      { userId: session.user.id, movieId },
      { $setOnInsert: { userId: session.user.id, movieId } },
      { upsert: true }
    );

    return NextResponse.json({ added: true });
  } catch (error) {
    console.error("Error adding to watchlist:", error);
    return NextResponse.json({ error: "Failed to update watchlist" }, { status: 500 });
  }
}

// DELETE /api/watchlist — remove a movie
export async function DELETE(req: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Authentication required" }, { status: 401 });
  }

  try {
    const body = (await req.json()) as { movieId?: number };
    const movieId = Number(body.movieId);
    if (!movieId) {
      return NextResponse.json({ error: "movieId is required" }, { status: 400 });
    }

    await connectToDatabase();
    await WatchlistItem.deleteOne({ userId: session.user.id, movieId });

    return NextResponse.json({ removed: true });
  } catch (error) {
    console.error("Error removing from watchlist:", error);
    return NextResponse.json({ error: "Failed to update watchlist" }, { status: 500 });
  }
}