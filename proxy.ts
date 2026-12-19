import { NextResponse, type NextRequest } from "next/server";

/**
 * The admin UI lives in app/admin, but it is only reachable through the secret
 * path in ADMIN_PATH. Requests to /admin itself get a 404, as does everything
 * when ADMIN_PATH is not configured. This hides the page; the password
 * login (lib/admin/auth.ts) is what actually protects it.
 */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const secret = process.env.ADMIN_PATH?.replace(/^\/+|\/+$/g, "") ?? "";
  const secretOk = /^[A-Za-z0-9_-]{12,}$/.test(secret);

  if (secretOk && (pathname === `/${secret}` || pathname.startsWith(`/${secret}/`))) {
    const url = request.nextUrl.clone();
    url.pathname = `/admin${pathname.slice(secret.length + 1)}`;
    const res = NextResponse.rewrite(url);
    res.headers.set("X-Robots-Tag", "noindex, nofollow");
    res.headers.set("Cache-Control", "no-store");
    return res;
  }

  if (pathname === "/admin" || pathname.startsWith("/admin/")) {
    return new NextResponse("Not Found", { status: 404 });
  }

  return NextResponse.next();
}

export const config = {
  // Skip static assets so the proxy only runs on page/action requests.
  matcher: ["/((?!_next/static|_next/image|favicon.ico|files/|certificates/|experience/).*)"],
};
