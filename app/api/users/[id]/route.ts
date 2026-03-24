import { NextResponse } from "next/server";
import connectToDatabase from "@/lib/mongodb";
import User from "@/models/User";
import { requireAdmin } from "@/lib/admin/guard";

export async function PATCH(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const gate = await requireAdmin();
  if (!gate.ok) return gate.response;

  const { id } = await ctx.params;
  try {
    const body = await req.json();
    await connectToDatabase();
    const user = await User.findById(id);
    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    if (typeof body.isPremium === "boolean") {
      user.isPremium = body.isPremium;
      if (body.isPremium && (body.usageLimit == null || body.usageLimit === "")) {
        user.usageLimit = 1000;
      }
      if (!body.isPremium && body.usageLimit == null) {
        user.usageLimit = 3;
      }
    }
    if (body.usageLimit != null && body.usageLimit !== "") {
      const n = Number(body.usageLimit);
      if (!Number.isFinite(n) || n < 0) {
        return NextResponse.json({ error: "Invalid usageLimit" }, { status: 400 });
      }
      user.usageLimit = Math.floor(n);
    }
    if (body.usageCount != null && body.usageCount !== "") {
      const n = Number(body.usageCount);
      if (!Number.isFinite(n) || n < 0) {
        return NextResponse.json({ error: "Invalid usageCount" }, { status: 400 });
      }
      user.usageCount = Math.floor(n);
    }

    await user.save();

    return NextResponse.json({
      user: {
        id: String(user._id),
        name: user.name,
        email: user.email,
        isPremium: user.isPremium,
        usageCount: user.usageCount,
        usageLimit: user.usageLimit,
      },
    });
  } catch (e) {
    console.error("Admin user patch:", e);
    return NextResponse.json({ error: "Update failed" }, { status: 500 });
  }
}
