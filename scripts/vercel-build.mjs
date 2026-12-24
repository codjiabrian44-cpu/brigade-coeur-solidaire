import fs from "node:fs";
import path from "node:path";
import { execSync } from "node:child_process";

const root = process.cwd();
const dbUrl = process.env.DATABASE_URL || "";
const isPostgres =
  dbUrl.startsWith("postgres://") || dbUrl.startsWith("postgresql://");

function run(cmd) {
  console.log(`[vercel-build] $ ${cmd}`);
  execSync(cmd, { stdio: "inherit", env: process.env });
}

if (isPostgres) {
  console.log(
    "[vercel-build] PostgreSQL DATABASE_URL detected -> generating production schema from prisma/schema.prisma"
  );
  const srcSchema = fs.readFileSync(
    path.join(root, "prisma/schema.prisma"),
    "utf8"
  );
  const pgSchema = srcSchema.replace(
    /provider\s*=\s*"sqlite"/,
    'provider = "postgresql"'
  );
  const prodSchemaPath = path.join(root, "prisma/schema.prod.prisma");
  fs.writeFileSync(prodSchemaPath, pgSchema, "utf8");

  run("npx prisma generate --schema=prisma/schema.prod.prisma");
  run("npx prisma db push --schema=prisma/schema.prod.prisma --skip-generate");

  if (process.env.SKIP_SEED !== "true") {
    try {
      run("npx tsx prisma/seed.ts");
    } catch (err) {
      console.warn(
        "[vercel-build] Seed warning (continuing build):",
        err?.message || err
      );
    }
  }
} else {
  console.log("[vercel-build] SQLite mode -> running prisma generate");
  run("npx prisma generate");
}

run("npx next build");
