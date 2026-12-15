// Runs BEFORE a page loads, for the paths listed in `config.matcher` below.
// This is a quick, cookie-only check for a better user experience (redirect early).
// It does NOT hit the database, so it is not the real security check:
// the APIs (requireAuth / requireRole) and the admin layout still check the database.

import { NextResponse } from "next/server";
import { decrypt } from "./lib/session";

// Pages that need the user to be logged in
const CUSTOMER_ROUTES = ["/checkout", "/orders", "/profile"];

// Pages only for admin / staff
const ADMIN_ROUTES = ["/admin"];
const ADMIN_ROLES = ["admin", "staff"];

// Pages a logged-in user should not see again
const AUTH_ROUTES = ["/login", "/signup"];

// "/orders" should match "/orders" and "/orders/123", but not "/orders-old"
const matches = (pathname, routes) =>
    routes.some((route) => pathname === route || pathname.startsWith(`${route}/`));

export async function proxy(request) {
    const { pathname, search } = request.nextUrl;

    const token = request.cookies.get("session")?.value;
    const session = token ? await decrypt(token) : null;
    const isLoggedIn = Boolean(session?.userId);

    // 1. Not logged in → send to login, and remember where they wanted to go
    if (!isLoggedIn && (matches(pathname, CUSTOMER_ROUTES) || matches(pathname, ADMIN_ROUTES))) {
        const loginUrl = new URL("/login", request.url);
        loginUrl.searchParams.set("redirect", pathname + search);

        return NextResponse.redirect(loginUrl);
    }

    // 2. Logged in, but not admin/staff → can't open the admin panel
    if (isLoggedIn && matches(pathname, ADMIN_ROUTES) && !ADMIN_ROLES.includes(session.role)) {
        return NextResponse.redirect(new URL("/", request.url));
    }

    // 3. Already logged in → no need to see login / signup
    if (isLoggedIn && matches(pathname, AUTH_ROUTES)) {
        return NextResponse.redirect(new URL("/", request.url));
    }

    // Everything else → continue to the page
    return NextResponse.next();
}

// Only run proxy on these paths (keeps it away from images, CSS, JS and public pages)
export const config = {
    matcher: [
        "/checkout",
        "/orders/:path*",
        "/profile",
        "/admin/:path*",
        "/login",
        "/signup",
    ],
};
