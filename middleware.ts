import { NextRequest, NextResponse } from "next/server";

const COOKIE = "swcc_session";
const TOKEN  = "swcc_ok";

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (pathname.startsWith("/login") || pathname.startsWith("/api/auth")) {
    return NextResponse.next();
  }
  const auth = request.cookies.get(COOKIE);
  if (auth?.value === TOKEN) return NextResponse.next();
  return NextResponse.redirect(new URL("/login", request.url));
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
