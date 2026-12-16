import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { auth } from "@/lib/auth";
import connectToDatabase from "@/lib/mongodb";
import Comment from "@/models/Comment";
import User from "@/models/User";

interface RouteContext {
  params: Promise<{ id: string }>;
}

// GET /api/movies/[id]/comments
export async function GET(_req: Request, { params }: RouteContext) {
  try {
    const { id } = await params;
    const movieId = Number(id);
    if (!movieId) {
      return NextResponse.json({ error: "Invalid movie id" }, { status: 400 });
    }

    await connectToDatabase();
    const comments = await Comment.find({ movieId })
      .sort({ createdAt: -1 })
      .limit(50)
      .lean();
    const serialized = comments.map((c) => ({
      _id: (c._id as string).toString(),
      movieId: c.movieId,
      userId: String(c.userId),
      username: c.username,
      userImage: c.userImage ?? undefined,
      text: c.text,
      upvoteCount: c.upvotes?.length ?? 0,
      createdAt: (c.createdAt as Date).toISOString(),
    }));

    return NextResponse.json({ comments: serialized });
  } catch (error) {
    console.error("Error fetching comments:", error);
    return NextResponse.json({ error: "Failed to load comments" }, { status: 500 });
  }
}

// POST /api/movies/[id]/comments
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

    const body = (await req.json()) as { text?: string };
    const text = body.text?.trim();

    if (!text) {
      return NextResponse.json({ error: "Comment cannot be empty" }, { status: 400 });
    }
    if (text.length > 600) {
      return NextResponse.json({ error: "Comment is too long (max 600 chars)" }, { status: 400 });
    }

    await connectToDatabase();

    const dbUser = await User.findById(session.user.id).select("image name").lean();

    const doc = await Comment.create({
      movieId,
      userId: session.user.id,
      username: dbUser?.name ?? session.user.name ?? "Anonymous",
      userImage: dbUser?.image ?? null,
      text,
    });

    const comment = {
      _id: (doc._id as string).toString(),
      movieId: doc.movieId,
      userId: doc.userId as string,
      username: doc.username,
      userImage: doc.userImage ?? undefined,
      text: doc.text,
      upvoteCount: 0,
      createdAt: (doc.createdAt as Date).toISOString(),
    };

    revalidatePath(`/movies/${movieId}`);

    return NextResponse.json({ comment }, { status: 201 });
  } catch (error) {
    console.error("Error creating comment:", error);
    return NextResponse.json({ error: "Failed to post comment" }, { status: 500 });
  }
}