import { NextResponse } from "next/server";
import connectToDatabase from "@/lib/mongodb";
import Contact from "@/models/Contact";
import { requireAdmin } from "@/lib/admin/guard";

export async function GET() {
  const gate = await requireAdmin();
  if (!gate.ok) return gate.response;

  try {
    await connectToDatabase();
    const items = await Contact.find({}).sort({ createdAt: -1 }).limit(500).lean();

    const contacts = items.map((c) => ({
      id: String(c._id),
      name: c.name,
      email: c.email,
      message: c.message,
      createdAt: c.createdAt ? new Date(c.createdAt as Date).toISOString() : null,
    }));

    return NextResponse.json({ contacts });
  } catch (e) {
    console.error("Admin contacts:", e);
    return NextResponse.json({ error: "Failed to list contacts" }, { status: 500 });
  }
}
