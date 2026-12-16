import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import connectToDatabase from "@/lib/mongodb";
import User from "@/models/User";

// GET /api/current-user
export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json(
      { user: null },
      { headers: { "Cache-Control": "private, no-store" } }
    );
  }

  await connectToDatabase();
  const dbUser = await User.findById(session.user.id)
    .select("name email image")
    .lean();

  return NextResponse.json(
    {
      user: {
        id: session.user.id,
        name: dbUser?.name ?? session.user.name ?? null,
        email: dbUser?.email ?? session.user.email ?? null,
        image: dbUser?.image ?? null,
      },
    },
    { headers: { "Cache-Control": "private, no-store" } }
  );
}