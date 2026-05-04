import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const BLOG_HOSTS = new Set(["blog.nahin.space", "blog.domain.com", "blog.localhost", "blog.local"]);
const ADMIN_HOSTS = new Set([
  "admin.nahin.space",
  "admin.domain.com",
  "admin.localhost",
  "admin.local",
]);

function normalizeHost(host: string) {
  return host.toLowerCase().split(":")[0];
}

function isBlogHost(host: string) {
  return BLOG_HOSTS.has(host);
}

function isAdminHost(host: string) {
  return ADMIN_HOSTS.has(host);
}

export function proxy(request: NextRequest) {
  const host = normalizeHost(request.headers.get("host") ?? "");
  const { pathname } = request.nextUrl;

  if (pathname.startsWith("/_next") || pathname.startsWith("/api")) {
    return NextResponse.next();
  }

  if (isAdminHost(host) && !pathname.startsWith("/admin-site")) {
    const rewriteUrl = request.nextUrl.clone();
    rewriteUrl.pathname = `/admin-site${pathname}`;
    return NextResponse.rewrite(rewriteUrl);
  }

  if (isBlogHost(host) && !pathname.startsWith("/blog-site")) {
    const rewriteUrl = request.nextUrl.clone();
    rewriteUrl.pathname = `/blog-site${pathname}`;
    return NextResponse.rewrite(rewriteUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!api|_next/static|_next/image|favicon.ico|sitemap.xml|robots.txt).*)",
  ],
};
