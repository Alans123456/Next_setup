// middleware.js
import { NextResponse } from "next/server";
import { cookies } from "next/headers";

const publicPaths = ["/login", "/signup", "/", "/about", "/contact"];
const jobseekerPaths = ["/jobseeker", "/find-jobs"];
const companyPaths = ["/company"];

export function middleware(request) {
  const { pathname } = request.nextUrl;

  // Check if path is public
  const isPublicPath = publicPaths.some((path) => pathname.startsWith(path));
  if (isPublicPath) {
    return NextResponse.next();
  }

  // Get token from cookies
  const cookieStore = cookies();
  const token = cookieStore.get("accessToken")?.value;
  const userStr = cookieStore.get("user")?.value;

  let user = null;
  try {
    user = userStr ? JSON.parse(userStr) : null;
  } catch (error) {
    console.error("Error parsing user cookie:", error);
  }

  // If no token, redirect to login
  if (!token || !user) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("redirect", pathname);
    return NextResponse.redirect(loginUrl);
  }

  // Check user type for protected routes
  if (pathname.startsWith("/jobseeker")) {
    if (user.user_type !== "jobseeker") {
      return NextResponse.redirect(new URL("/company/dashboard", request.url));
    }
  } else if (pathname.startsWith("/company")) {
    if (user.user_type !== "company") {
      return NextResponse.redirect(
        new URL("/jobseeker/dashboard", request.url)
      );
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     */
    "/((?!api|_next/static|_next/image|favicon.ico).*)",
  ],
};
