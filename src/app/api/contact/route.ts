import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifyAntiSpam } from "@/lib/spam";
import { sendEmail } from "@/lib/mailer";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const spam = verifyAntiSpam(body);
    if (!spam.ok) return NextResponse.json({ error: spam.error }, { status: 400 });

    const name = String(body.name || "").trim();
    const email = String(body.email || "").trim();
    const subject = String(body.subject || "").trim();
    const message = String(body.message || "").trim();

    if (!name || !email || !subject || !message) {
      return NextResponse.json({ error: "Tous les champs sont requis." }, { status: 400 });
    }

    const saved = await prisma.contactMessage.create({
      data: { name, email, subject, message },
    });

    const settings = await prisma.siteSettings.findUnique({ where: { id: "main" } });
    void sendEmail({
      to: settings?.officialEmail || "abdulshaf76@gmail.com",
      subject: `[Contact Site] ${subject} — ${name}`,
      html: `<p><strong>De :</strong> ${name} (${email})</p><p><strong>Sujet :</strong> ${subject}</p><p>${message.replace(/\n/g, "<br/>")}</p>`,
    });

    return NextResponse.json({ message: saved }, { status: 201 });
  } catch (err) {
    console.error("Contact POST error:", err);
    return NextResponse.json({ error: "Erreur lors de l'envoi du message." }, { status: 500 });
  }
}
