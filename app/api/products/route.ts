import { NextResponse } from "next/server";
import mongoose from "mongoose";
import connectToDatabase from "@/lib/mongodb";
import Product from "@/models/Product";
import Shop from "@/models/Shop";
import { requireAdmin } from "@/lib/admin/guard";
import { escapeRegex, parsePagination } from "@/lib/query";

export async function GET(req: Request) {
  const gate = await requireAdmin();
  if (!gate.ok) return gate.response;

  try {
    await connectToDatabase();
    const { page, limit, q, skip } = parsePagination(req);
    const url = new URL(req.url);
    const shopId = url.searchParams.get("shopId")?.trim();

    const filter: Record<string, unknown> = {};
    if (shopId && mongoose.Types.ObjectId.isValid(shopId)) {
      filter.shopId = new mongoose.Types.ObjectId(shopId);
    }
    if (q) {
      const rx = new RegExp(escapeRegex(q), "i");
      filter.$or = [
        { name: rx },
        { category: rx },
        { description: rx },
      ];
    }

    const [total, rows] = await Promise.all([
      Product.countDocuments(filter),
      Product.find(filter).sort({ updatedAt: -1 }).skip(skip).limit(limit).lean(),
    ]);

    const shopIds = [...new Set(rows.map((r) => String(r.shopId)))];
    const shops =
      shopIds.length > 0
        ? await Shop.find({
            _id: {
              $in: shopIds
                .filter((x) => mongoose.Types.ObjectId.isValid(x))
                .map((x) => new mongoose.Types.ObjectId(x)),
            },
          })
            .select("name location")
            .lean()
        : [];
    const shopMap = new Map(
      shops.map((s) => [
        String(s._id),
        { name: s.name, location: s.location },
      ]),
    );

    const products = rows.map((p) => ({
      id: String(p._id),
      name: p.name,
      price: p.price,
      stock: p.stock,
      category: p.category,
      shopId: String(p.shopId),
      shop: shopMap.get(String(p.shopId)) ?? null,
      createdAt: p.createdAt
        ? new Date(p.createdAt as Date).toISOString()
        : null,
      updatedAt: p.updatedAt
        ? new Date(p.updatedAt as Date).toISOString()
        : null,
    }));

    return NextResponse.json({
      products,
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    });
  } catch (e) {
    console.error("[admin products]", e);
    return NextResponse.json({ error: "Failed to list products" }, { status: 500 });
  }
}
