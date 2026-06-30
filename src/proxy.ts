import NextAuth from "next-auth"
import { authConfig } from "./auth.config"
import { NextResponse } from "next/server"

const { auth } = NextAuth(authConfig)

export default auth((req) => {
  const { nextUrl } = req
  const isLoggedIn = !!req.auth

  const isApiAuthRoute = nextUrl.pathname.startsWith("/api/auth")
  const isAuthRoute = nextUrl.pathname.startsWith("/auth")
  const isProtectedRoute = nextUrl.pathname.startsWith("/dashboard") || nextUrl.pathname.startsWith("/issues/report")

  if (isApiAuthRoute) {
    return NextResponse.next()
  }

  if (isAuthRoute) {
    if (isLoggedIn) {
      return NextResponse.redirect(new URL("/dashboard", nextUrl))
    }
    return NextResponse.next()
  }

  if (isProtectedRoute) {
    if (!isLoggedIn) {
      return NextResponse.redirect(new URL("/auth/signin", nextUrl))
    }

    const userRole = req.auth?.user?.role

    if (nextUrl.pathname.startsWith("/dashboard/admin") && userRole !== "ADMIN") {
      return NextResponse.redirect(new URL("/dashboard", nextUrl))
    }

    if (nextUrl.pathname.startsWith("/dashboard/authority") && !["ADMIN", "AUTHORITY"].includes(userRole || "")) {
      return NextResponse.redirect(new URL("/dashboard", nextUrl))
    }

    if (nextUrl.pathname.startsWith("/dashboard/moderator") && !["ADMIN", "AUTHORITY", "MODERATOR"].includes(userRole || "")) {
      return NextResponse.redirect(new URL("/dashboard", nextUrl))
    }

    return NextResponse.next()
  }

  return NextResponse.next()
})

export const config = {
  matcher: ["/((?!api/auth|_next/static|_next/image|favicon.ico|.*\\.png$).*)"],
}
