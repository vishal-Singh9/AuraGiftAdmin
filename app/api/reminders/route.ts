import { NextResponse } from "next/server";
import connectToDatabase from "@/lib/mongodb";
import Reminder from "@/models/Reminder";
import { requireAdmin } from "@/lib/admin/guard";

export async function GET() {
  const gate = await requireAdmin();
  if (!gate.ok) return gate.response;

  try {
    await connectToDatabase();
    const reminders = await Reminder.find({}).sort({ date: 1 }).lean();

    const serialized = reminders.map((r) => ({
      id: String(r._id),
      userId: r.userId,
      name: r.name,
      type: r.type,
      date: r.date instanceof Date ? r.date.toISOString() : String(r.date),
      notified: Boolean(r.notified),
      createdAt: r.createdAt ? new Date(r.createdAt as Date).toISOString() : null,
    }));

    return NextResponse.json({ reminders: serialized });
  } catch (e) {
    console.error("Admin reminders:", e);
    return NextResponse.json({ error: "Failed to list reminders" }, { status: 500 });
  }
}
