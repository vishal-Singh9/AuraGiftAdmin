import { NextResponse } from "next/server";
import mongoose from "mongoose";
import connectToDatabase from "@/lib/mongodb";
import Shop from "@/models/Shop";
import User from "@/models/User";
import { requireAdmin } from "@/lib/admin/guard";
import { escapeRegex, parsePagination } from "@/lib/query";

export async function GET(req: Request) {
  const gate = await requireAdmin();
  if (!gate.ok) return gate.response;

  try {
    await connectToDatabase();
    const { page, limit, q, skip } = parsePagination(req);

    const filter: Record<string, unknown> = {};
    if (q) {
      const rx = new RegExp(escapeRegex(q), "i");
      filter.$or = [{ name: rx }, { location: rx }];
    }

    const [total, rows] = await Promise.all([
      Shop.countDocuments(filter),
      Shop.find(filter).sort({ updatedAt: -1 }).skip(skip).limit(limit).lean(),
    ]);

    const ownerIds = [
      ...new Set(
        rows
          .map((r) => r.ownerId && String(r.ownerId))
          .filter(Boolean) as string[],
      ),
    ];
    const owners =
      ownerIds.length > 0
        ? await User.find({
            _id: {
              $in: ownerIds
                .filter((x) => mongoose.Types.ObjectId.isValid(x))
                .map((x) => new mongoose.Types.ObjectId(x)),
            },
          })
            .select("name email")
            .lean()
        : [];
    const ownerMap = new Map(
      owners.map((o) => [String(o._id), { name: o.name, email: o.email }]),
    );

    const shops = rows.map((s) => ({
      id: String(s._id),
      name: s.name,
      location: s.location,
      ownerId: s.ownerId ? String(s.ownerId) : null,
      owner: s.ownerId
        ? ownerMap.get(String(s.ownerId)) ?? null
        : null,
      createdAt: s.createdAt
        ? new Date(s.createdAt as Date).toISOString()
        : null,
      updatedAt: s.updatedAt
        ? new Date(s.updatedAt as Date).toISOString()
        : null,
    }));

    return NextResponse.json({
      shops,
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    });
  } catch (e) {
    console.error("[admin shops]", e);
    return NextResponse.json({ error: "Failed to list shops" }, { status: 500 });
  }
}
