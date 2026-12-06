import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifyAntiSpam } from "@/lib/spam";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const spam = verifyAntiSpam(body);
    if (!spam.ok) return NextResponse.json({ error: spam.error }, { status: 400 });

    const { eventId, fullName, email, phone, notes } = body;
    if (!eventId || !fullName || !email || !phone) {
      return NextResponse.json(
        { error: "Veuillez renseigner votre nom, email et téléphone." },
        { status: 400 }
      );
    }

    const registration = await prisma.eventRegistration.create({
      data: {
        eventId: String(eventId),
        fullName: String(fullName).trim(),
        email: String(email).trim(),
        phone: String(phone).trim(),
        notes: notes ? String(notes).trim() : null,
      },
    });

    return NextResponse.json({ registration }, { status: 201 });
  } catch (err) {
    console.error("Event registration error:", err);
    return NextResponse.json({ error: "Erreur lors de l'inscription." }, { status: 500 });
  }
}
