import { NextResponse } from "next/server";
import fs from "node:fs";
import path from "node:path";

const SLUGS = ["affo-shafik", "awutey-kafuy", "awutey-chadia", "brian-codjia"];
const EXTS = [".jpg", ".jpeg", ".png", ".webp"];

export async function GET() {
  const dir = path.join(process.cwd(), "public", "media", "team");
  const photos: Record<string, string> = {};

  if (fs.existsSync(dir)) {
    for (const slug of SLUGS) {
      for (const ext of EXTS) {
        const candidate = path.join(dir, `${slug}${ext}`);
        if (fs.existsSync(candidate)) {
          photos[slug] = `/media/team/${slug}${ext}`;
          break;
        }
      }
    }
  }

  return NextResponse.json({ photos });
}
