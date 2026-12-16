import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { auth } from "@/lib/auth";
import connectToDatabase from "@/lib/mongodb";
import Comment from "@/models/Comment";

interface RouteContext {
  params: Promise<{ id: string; commentId: string }>;
}

// POST /api/movies/[id]/comments/[commentId]/upvote
export async function POST(_req: Request, { params }: RouteContext) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Authentication required" }, { status: 401 });
  }

  try {
    const { id, commentId } = await params;

    await connectToDatabase();

    const comment = await Comment.findById(commentId);
    if (!comment) {
      return NextResponse.json({ error: "Comment not found" }, { status: 404 });
    }

    const existingIndex = comment.upvotes.findIndex(
      (u: { userId: string }) => u.userId === session.user.id
    );
    if (existingIndex >= 0) {
      comment.upvotes.splice(existingIndex, 1);
    } else {
      comment.upvotes.push({ userId: session.user.id, createdAt: new Date() });
    }
    await comment.save();
    revalidatePath(`/movies/${id}`);

    return NextResponse.json({
      upvoted: existingIndex < 0,
      upvoteCount: comment.upvotes.length,
    });
  } catch (error) {
    console.error("Error toggling comment upvote:", error);
    return NextResponse.json(
      { error: "Failed to update comment upvote" },
      { status: 500 }
    );
  }
}