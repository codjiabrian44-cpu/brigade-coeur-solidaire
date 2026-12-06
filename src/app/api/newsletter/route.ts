import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest) {
  try {
    const { email, locale } = await req.json();
    const cleanEmail = String(email || "").toLowerCase().trim();
    if (!cleanEmail || !cleanEmail.includes("@")) {
      return NextResponse.json({ error: "Adresse email invalide." }, { status: 400 });
    }

    await prisma.newsletterSubscriber.upsert({
      where: { email: cleanEmail },
      update: { locale: locale === "en" ? "en" : "fr" },
      create: { email: cleanEmail, locale: locale === "en" ? "en" : "fr" },
    });

    return NextResponse.json({ ok: true }, { status: 201 });
  } catch (err) {
    console.error("Newsletter error:", err);
    return NextResponse.json({ error: "Impossible d'enregistrer l'inscription." }, { status: 500 });
  }
}
