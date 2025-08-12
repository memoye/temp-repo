import { auth } from "@/auth";
import { DEFAULT_REDIRECT, PROTECTED_ROUTES, ROOT } from "@/lib/routes";
import { cookies } from "next/headers";

export default auth(
  async (req) => {
    const { nextUrl } = req;

    // Check if the user is authenticated (i.e., if the 'auth' property exists in the request)
    const isAuthenticated = !!req.auth?.access_token;

    // Check if path matches any protected route (including nested routes)
    const isProtectedRoute = PROTECTED_ROUTES.some((protectedRoute) =>
      nextUrl.pathname.startsWith(protectedRoute),
    );

    // Public routes are those that aren't protected
    // const isPublicRoute = !isProtectedRoute;
    // console.log({ isProtectedRoute, isAuthenticated });
    // If the route is public and the user is authenticated, redirect them to the default redirect URL
    if (!isProtectedRoute && isAuthenticated) {
      return Response.redirect(new URL(DEFAULT_REDIRECT, nextUrl)); // Redirect to the default page if logged in
    }

    // If the route is not public and the user is not authenticated, redirect them to the root (login) page
    if (!isAuthenticated && isProtectedRoute) {
      const Cookies = await cookies();
      Cookies.set("redirect", nextUrl.pathname, { maxAge: 60 * 60 * 24 });
      // console.log(`Bounced from ${nextUrl.pathname}`);
      return Response.redirect(new URL(ROOT, nextUrl)); // Redirect to the root URL (e.g., login) if not authenticated
    }

    if (isAuthenticated && isProtectedRoute) {
      const Cookies = await cookies();
      const redirect = Cookies.get("redirect");
      if (redirect) {
        Cookies.delete("redirect");
        return Response.redirect(new URL(redirect.value, nextUrl)); // Redirect to the root URL (e.g., login) if not authenticated
      }
    }
  },
  // { page: { signIn: "/login", error: "/login" } },
);

// Read more: https://nextjs.org/docs/app/building-your-application/routing/middleware#matcher
export const config = {
  matcher: ["/((?!api|_next/static|__nextjs_font|_next/image|assets|favicon.ico).*)"],
};
