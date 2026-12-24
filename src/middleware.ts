import { NextRequest, NextResponse } from "next/server";

/**
 * Isolates the Admin Back-Office from public visitors:
 * 1. Direct requests to /admin return 404 (not discoverable).
 * 2. Access is ONLY allowed via:
 *    - A dedicated admin subdomain in production (ADMIN_HOST, e.g. admin.brigadecoeursolidaire.org)
 *    - Or the private secret path (ADMIN_SECRET_PATH, default: /portail-bureau-bcs)
 * 3. Adds X-Robots-Tag: noindex, nofollow on all admin responses.
 */
export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const host = req.headers.get("host") || "";
  const adminHost = process.env.ADMIN_HOST || "";
  const secretPath = process.env.ADMIN_SECRET_PATH || "/portail-bureau-bcs";

  // Dedicated admin subdomain mode (at deployment: admin.brigadecoeursolidaire.org)
  if (adminHost && host.toLowerCase() === adminHost.toLowerCase()) {
    if (pathname === "/" || pathname === secretPath) {
      const url = req.nextUrl.clone();
      url.pathname = "/admin";
      const res = NextResponse.rewrite(url);
      res.headers.set("X-Robots-Tag", "noindex, nofollow");
      return res;
    }
    if (pathname.startsWith(`${secretPath}/`)) {
      const url = req.nextUrl.clone();
      url.pathname = pathname.replace(secretPath, "/admin");
      const res = NextResponse.rewrite(url);
      res.headers.set("X-Robots-Tag", "noindex, nofollow");
      return res;
    }
    if (!pathname.startsWith("/admin")) {
      const url = req.nextUrl.clone();
      url.pathname = `/admin${pathname}`;
      const res = NextResponse.rewrite(url);
      res.headers.set("X-Robots-Tag", "noindex, nofollow");
      return res;
    }
    const res = NextResponse.next();
    res.headers.set("X-Robots-Tag", "noindex, nofollow");
    return res;
  }

  // Private secret path rewrite -> internal /admin
  if (pathname === secretPath || pathname.startsWith(`${secretPath}/`)) {
    const url = req.nextUrl.clone();
    url.pathname = pathname.replace(secretPath, "/admin");
    const res = NextResponse.rewrite(url);
    res.headers.set("X-Robots-Tag", "noindex, nofollow");
    return res;
  }

  // Block public direct access to /admin so visitors cannot discover it
  if (pathname === "/admin" || pathname.startsWith("/admin/")) {
    const url = req.nextUrl.clone();
    url.pathname = "/404-not-found";
    return NextResponse.rewrite(url, { status: 404 });
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|robots.txt|sitemap.xml|api|media|documents|logo).*)",
  ],
};
