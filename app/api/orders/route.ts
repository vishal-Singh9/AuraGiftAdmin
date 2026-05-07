import { NextResponse } from "next/server";
import mongoose from "mongoose";
import connectToDatabase from "@/lib/mongodb";
import Order from "@/models/Order";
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
    const status = url.searchParams.get("status")?.trim();

    const filter: Record<string, unknown> = {};
    if (
      status &&
      [
        "pending_payment",
        "paid",
        "processing",
        "shipped",
        "delivered",
        "cancelled",
      ].includes(status)
    ) {
      filter.status = status;
    }

    let userIdFilter: string[] | null = null;
    if (q) {
      const rx = new RegExp(escapeRegex(q), "i");
      const users = await User.find({
        $or: [{ name: rx }, { email: rx }],
      })
        .select("_id")
        .lean();
      userIdFilter = users.map((u) => String(u._id));
      if (userIdFilter.length === 0) {
        return NextResponse.json({
          orders: [],
          page,
          limit,
          total: 0,
          totalPages: 1,
        });
      }
      filter.userId = {
        $in: userIdFilter.map((x) => new mongoose.Types.ObjectId(x)),
      };
    }

    const [total, rows] = await Promise.all([
      Order.countDocuments(filter),
      Order.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
    ]);

    const uids = [...new Set(rows.map((r) => String(r.userId)))];
    const buyers =
      uids.length > 0
        ? await User.find({ _id: { $in: uids } })
            .select("name email")
            .lean()
        : [];
    const buyerMap = new Map(
      buyers.map((b) => [String(b._id), { name: b.name, email: b.email }]),
    );

    const orders = rows.map((o) => ({
      id: String(o._id),
      userId: String(o.userId),
      customer: buyerMap.get(String(o.userId)) ?? null,
      status: o.status,
      subtotal: o.subtotal,
      currency: o.currency,
      provider: o.provider,
      itemCount: Array.isArray(o.items) ? o.items.length : 0,
      stripeCheckoutSessionId: o.stripeCheckoutSessionId || "",
      razorpayOrderId: o.razorpayOrderId || "",
      trackingNumber: o.trackingNumber || "",
      shippingCity: o.shipping?.city,
      createdAt: o.createdAt
        ? new Date(o.createdAt as Date).toISOString()
        : null,
    }));

    return NextResponse.json({
      orders,
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    });
  } catch (e) {
    console.error("[admin orders]", e);
    return NextResponse.json({ error: "Failed to list orders" }, { status: 500 });
  }
}
