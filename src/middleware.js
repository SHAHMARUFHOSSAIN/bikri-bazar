import { NextResponse } from "next/server";

export function middleware(req) {
  const { pathname } = req.nextUrl;
  const method = req.method.toUpperCase();

  // CSRF Origin validation for browser state-changing API routes (webhooks use HMAC signature instead)
  if (
    pathname.startsWith("/api/") &&
    !pathname.startsWith("/api/payments/webhook/") &&
    ["POST", "PUT", "PATCH", "DELETE"].includes(method)
  ) {
    const origin = req.headers.get("origin");
    const host = req.headers.get("host");
    if (origin && host) {
      try {
        const originHost = new URL(origin).host;
        if (originHost !== host) {
          return NextResponse.json(
            { error: "CSRF validation failed: cross-origin request blocked." },
            { status: 403 }
          );
        }
      } catch {
        return NextResponse.json({ error: "Invalid Origin header." }, { status: 403 });
      }
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/api/:path*"],
};
