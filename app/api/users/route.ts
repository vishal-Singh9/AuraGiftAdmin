import { NextResponse } from "next/server";
import connectToDatabase from "@/lib/mongodb";
import User from "@/models/User";
import { requireAdmin } from "@/lib/admin/guard";

export async function GET() {
  const gate = await requireAdmin();
  if (!gate.ok) return gate.response;

  try {
    await connectToDatabase();
    const users = await User.find({}).select("-password").sort({ createdAt: -1 }).lean();

    const serialized = users.map((u) => ({
      id: String(u._id),
      name: u.name,
      email: u.email,
      isPremium: Boolean(u.isPremium),
      usageCount: u.usageCount ?? 0,
      usageLimit: u.usageLimit ?? 3,
      likedGifts: u.likedGifts ?? [],
      dislikedGifts: u.dislikedGifts ?? [],
      wishlistCount: Array.isArray(u.wishlist) ? u.wishlist.length : 0,
      createdAt: u.createdAt ? new Date(u.createdAt as Date).toISOString() : null,
    }));

    return NextResponse.json({ users: serialized });
  } catch (e) {
    console.error("Admin users list:", e);
    return NextResponse.json({ error: "Failed to list users" }, { status: 500 });
  }
}
