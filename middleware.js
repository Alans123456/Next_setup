import { NextResponse } from "next/server";

export function middleware(request) {
  const pathname = request.nextUrl.pathname;
  const token = request.cookies.get("token")?.value || request.headers.get("authorization")?.replace("Bearer ", "");
  
  // Get user type from localStorage is not possible in middleware, so we check token presence
  // For client-side protection, we'll use a ProtectedRoute component
  
  // Allow public routes
  const publicRoutes = ["/", "/login", "/signup"];
  if (publicRoutes.includes(pathname)) {
    return NextResponse.next();
  }

  // Protect jobseeker routes
  if (pathname.startsWith("/jobseeker")) {
    if (!token) {
      return NextResponse.redirect(new URL("/login", request.url));
    }
  }

  // Protect company routes
  if (pathname.startsWith("/company")) {
    if (!token) {
      return NextResponse.redirect(new URL("/login", request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/jobseeker/:path*", "/company/:path*"],
};
