import { NextResponse } from "next/server";
import connectToDatabase from "@/lib/mongodb";
import Order from "@/models/Order";
import { requireAdmin } from "@/lib/admin/guard";

const STATUSES = [
  "pending_payment",
  "paid",
  "processing",
  "shipped",
  "delivered",
  "cancelled",
] as const;

export async function PATCH(
  req: Request,
  ctx: { params: Promise<{ id: string }> },
) {
  const gate = await requireAdmin();
  if (!gate.ok) return gate.response;

  const { id } = await ctx.params;
  const json = (await req.json()) as {
    status?: string;
    trackingNumber?: string;
  };
  const patch: Record<string, string> = {};
  if (json.status && STATUSES.includes(json.status as (typeof STATUSES)[number])) {
    patch.status = json.status;
  }
  if (typeof json.trackingNumber === "string") {
    patch.trackingNumber = json.trackingNumber.slice(0, 200);
  }
  if (Object.keys(patch).length === 0) {
    return NextResponse.json({ error: "Invalid body" }, { status: 400 });
  }

  try {
    await connectToDatabase();
    const doc = await Order.findByIdAndUpdate(id, { $set: patch }, { new: true }).lean();
    if (!doc) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }
    return NextResponse.json({ ok: true, id: String(doc._id) });
  } catch (e) {
    console.error("[admin orders patch]", e);
    return NextResponse.json({ error: "Update failed" }, { status: 500 });
  }
}
