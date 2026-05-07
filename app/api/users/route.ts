import { NextResponse } from "next/server";
import connectToDatabase from "@/lib/mongodb";
import User from "@/models/User";
import { requireAdmin } from "@/lib/admin/guard";
import { escapeRegex, parsePagination } from "@/lib/query";

export async function GET(req: Request) {
  const gate = await requireAdmin();
  if (!gate.ok) return gate.response;

  try {
    await connectToDatabase();
    const { page, limit, q, skip } = parsePagination(req);
    const url = new URL(req.url);
    const role = url.searchParams.get("role")?.trim();

    const filter: Record<string, unknown> = {};
    if (role === "vendor" || role === "customer" || role === "admin") {
      filter.role = role;
    }
    if (q) {
      const rx = new RegExp(escapeRegex(q), "i");
      filter.$or = [{ name: rx }, { email: rx }];
    }

    const [total, users] = await Promise.all([
      User.countDocuments(filter),
      User.find(filter)
        .select("-password")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
    ]);

    const serialized = users.map((u) => ({
      id: String(u._id),
      name: u.name,
      email: u.email,
      role: (u as { role?: string }).role ?? "customer",
      isPremium: Boolean(u.isPremium),
      usageCount: u.usageCount ?? 0,
      usageLimit: u.usageLimit ?? 2,
      likedGifts: u.likedGifts ?? [],
      dislikedGifts: u.dislikedGifts ?? [],
      wishlistCount: Array.isArray(u.wishlist) ? u.wishlist.length : 0,
      createdAt: u.createdAt ? new Date(u.createdAt as Date).toISOString() : null,
    }));

    return NextResponse.json({
      users: serialized,
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    });
  } catch (e) {
    console.error("Admin users list:", e);
    return NextResponse.json({ error: "Failed to list users" }, { status: 500 });
  }
}
