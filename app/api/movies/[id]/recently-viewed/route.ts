import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import connectToDatabase from "@/lib/mongodb";
import RecentlyViewed from "@/models/RecentlyViewed";

interface RouteContext {
  params: Promise<{ id: string }>;
}

// POST /api/movies/[id]/recently-viewed
export async function POST(_req: Request, { params }: RouteContext) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({}, { status: 204 });
  }

  try {
    const { id } = await params;
    const movieId = Number(id);
    if (!movieId) {
      return NextResponse.json({ error: "Invalid movie id" }, { status: 400 });
    }

    await connectToDatabase();

    await RecentlyViewed.updateOne(
      { userId: session.user.id, movieId },
      { $set: { viewedAt: new Date() } },
      { upsert: true }
    );

    const count = await RecentlyViewed.countDocuments({ userId: session.user.id });
    if (count > 24) {
      const oldest = await RecentlyViewed.find({ userId: session.user.id })
        .sort({ viewedAt: 1 })
        .limit(count - 24)
        .select("_id");
      await RecentlyViewed.deleteMany({
        _id: { $in: oldest.map((d) => d._id) },
      });
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Error recording recent view:", error);
    return NextResponse.json(
      { error: "Failed to record view" },
      { status: 500 }
    );
  }
}