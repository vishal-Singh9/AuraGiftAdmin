import { NextResponse } from "next/server";
import connectToDatabase from "@/lib/mongodb";
import Reminder from "@/models/Reminder";
import { requireAdmin } from "@/lib/admin/guard";

export async function DELETE(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  const gate = await requireAdmin();
  if (!gate.ok) return gate.response;

  const { id } = await ctx.params;
  try {
    await connectToDatabase();
    const deleted = await Reminder.findByIdAndDelete(id);
    if (!deleted) {
      return NextResponse.json({ error: "Reminder not found" }, { status: 404 });
    }
    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error("Admin reminder delete:", e);
    return NextResponse.json({ error: "Delete failed" }, { status: 500 });
  }
}
