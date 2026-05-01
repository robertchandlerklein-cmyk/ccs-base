import { NextRequest, NextResponse } from "next/server";

const PASSWORD = "CubsGR35$@chiraq";
const COOKIE   = "swcc_session";
const TOKEN    = "swcc_ok";

export async function POST(request: NextRequest) {
  const form = await request.formData();
  const pw   = (form.get("password") as string | null) ?? "";

  if (pw === PASSWORD) {
    const res = NextResponse.redirect(new URL("/", request.url), { status: 303 });
    res.cookies.set(COOKIE, TOKEN, {
      httpOnly: true,
      secure: true,
      sameSite: "lax",
      maxAge: 60 * 60 * 24 * 30,
      path: "/",
    });
    return res;
  }
  return NextResponse.redirect(new URL("/login?err=1", request.url), { status: 303 });
}
