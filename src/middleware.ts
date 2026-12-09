import { type NextRequest, NextResponse } from "next/server";
import { AUTH_ROLE_COOKIE, AUTH_TOKEN_COOKIE } from "@/lib/auth-cookies";

const PROTECTED_AREAS = [
  { prefix: "/users", role: "user" },
  { prefix: "/vendor", role: "vendor" },
  { prefix: "/delivery-partner", role: "delivery" },
] as const;

export function middleware(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const area = PROTECTED_AREAS.find(
    ({ prefix }) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );
  if (!area) return NextResponse.next();

  const token = request.cookies.get(AUTH_TOKEN_COOKIE)?.value;
  const role = request.cookies.get(AUTH_ROLE_COOKIE)?.value;
  if (token && role === area.role) return NextResponse.next();

  const loginUrl = request.nextUrl.clone();
  loginUrl.pathname = "/login";
  loginUrl.search = "";
  loginUrl.searchParams.set("type", area.role);
  loginUrl.searchParams.set("next", `${pathname}${search}`);
  return NextResponse.redirect(loginUrl);
}

export const config = {
  matcher: ["/users/:path*", "/vendor/:path*", "/delivery-partner/:path*"],
};
