import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { auth } from "@/lib/auth";
import connectToDatabase from "@/lib/mongodb";
import Comment from "@/models/Comment";

interface RouteContext {
  params: Promise<{ id: string; commentId: string }>;
}

// DELETE /api/movies/[id]/comments/[commentId]
export async function DELETE(_req: Request, { params }: RouteContext) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Authentication required" }, { status: 401 });
  }

  try {
    const { id, commentId } = await params;

    await connectToDatabase();
    const result = await Comment.deleteOne({
      _id: commentId,
      userId: session.user.id,
    });

    if (result.deletedCount === 0) {
      return NextResponse.json(
        { error: "Comment not found or you don't own it" },
        { status: 404 }
      );
    }

    revalidatePath(`/movies/${id}`);

    return NextResponse.json({ deleted: true });
  } catch (error) {
    console.error("Error deleting comment:", error);
    return NextResponse.json({ error: "Failed to delete comment" }, { status: 500 });
  }
}