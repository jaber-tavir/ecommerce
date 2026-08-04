import { jwtVerify } from "jose";
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const JWT_SECRET = new TextEncoder().encode(process.env.JWT_SECRET);

export async function middleware(request: NextRequest) {
  const token = request.cookies.get("token")?.value;
  const { pathname } = request.nextUrl;

  let isValid = false;
  let userType: string | null = null;

  if (token) {
    try {
      const { payload } = await jwtVerify(token, JWT_SECRET);
      // console.log(payload)
      isValid = true;
      userType = payload.user_type as string; // 👈 assuming your JWT contains this
    } catch (err) {
      isValid = false;
    }
  }
  // console.log(userType, isValid)



  if ((pathname === "/login" || pathname === "/create-account" || pathname === "/my-account") && isValid) {
    if (userType === "admin" || userType === "employee") {
      return NextResponse.redirect(new URL("/admin", request.url));
    } else if (userType === "seller") {
      return NextResponse.redirect(new URL("/seller", request.url));
    }
    else if (userType === "customer") {
      return NextResponse.redirect(new URL("/user-account/dashboard", request.url));
    }
    return NextResponse.redirect(new URL("/", request.url));
  }


  if (pathname.startsWith("/admin") && (!isValid || (userType !== "admin" && userType !== "employee"))) {
    return NextResponse.redirect(new URL("/login", request.url));
  }


  if (pathname.startsWith("/seller") && (!isValid || userType !== "seller")) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  if (pathname.startsWith("/rider") && (!isValid || userType !== "rider")) {
    return NextResponse.redirect(new URL("/login", request.url));
  }


  if (pathname.startsWith("/user-account") && (!isValid || userType !== "customer")) {
    return NextResponse.redirect(new URL("/", request.url));
  }

  if ((pathname === "/checkout" && ((userType === "admin") || userType === "seller" || (userType === "employee")))) {
    return NextResponse.redirect(new URL("/", request.url));
  }

  return NextResponse.next();
}


export const config = {
  matcher: ["/admin/:path*", "/seller/:path*", "/login", "/create-account", "/my-account", "/user-account/:path*", "/checkout", "/rider/:path*"],
};
