import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin/guard";
import { assertAdminEnv } from "@/lib/admin/auth";

export async function GET() {
  const gate = await requireAdmin();
  if (!gate.ok) return gate.response;

  const adminEnv = assertAdminEnv();
  return NextResponse.json({
    nodeEnv: process.env.NODE_ENV ?? "development",
    siteUrl: process.env.NEXT_PUBLIC_SITE_URL ?? null,
    mainAppUrl: process.env.NEXT_PUBLIC_MAIN_APP_URL ?? null,
    mongodbConfigured: Boolean(process.env.MONGODB_URI),
    openaiOnMainApp: Boolean(process.env.OPENAI_API_KEY),
    adminPanelConfigured: adminEnv.ok,
    appFeatures: {
      aiGiftSuggestions: true,
      aiMessageGenerator: true,
      aiChat: true,
      imageGeneration: true,
      reminders: true,
      wishlistAndFeedback: true,
      userTiers: true,
      contactFormPersistsToDb: true,
    },
  });
}
