import { NextResponse } from "next/server";
import connectToDatabase from "@/lib/mongodb";
import User from "@/models/User";
import Reminder from "@/models/Reminder";
import Contact from "@/models/Contact";
import { requireAdmin } from "@/lib/admin/guard";

export async function GET() {
  const gate = await requireAdmin();
  if (!gate.ok) return gate.response;

  try {
    await connectToDatabase();
    const [userCount, premiumCount, reminderCount, contactCount, usageAgg] =
      await Promise.all([
        User.countDocuments(),
        User.countDocuments({ isPremium: true }),
        Reminder.countDocuments(),
        Contact.countDocuments(),
        User.aggregate<{ total: number }>([
          { $group: { _id: null, total: { $sum: "$usageCount" } } },
        ]),
      ]);

    const totalAiUsage = usageAgg[0]?.total ?? 0;

    return NextResponse.json({
      userCount,
      premiumCount,
      freeCount: userCount - premiumCount,
      reminderCount,
      contactCount,
      totalAiUsage,
    });
  } catch (e) {
    console.error("Admin stats:", e);
    return NextResponse.json({ error: "Failed to load stats" }, { status: 500 });
  }
}
