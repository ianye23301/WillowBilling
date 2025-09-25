import { NextResponse, type NextRequest } from "next/server";
import { updateSession } from "@/utils/supabase/middleware";

// export async function middleware(request: NextRequest) {
//     // Log the incoming request path
//     console.log("Incoming request to:", request.nextUrl.pathname);

//     // List of paths that should bypass authentication
//     const publicPaths = [
//         "/api/v1/stripe/stripe-listen", // Stripe webhook endpoint
//     ];

//     // Check if the current path should bypass auth
//     if (publicPaths.some((path) => request.nextUrl.pathname.startsWith(path))) {
//         console.log("Bypassing auth for path:", request.nextUrl.pathname);
//         return NextResponse.next();
//     }

//     // Check for Stripe signature header to identify webhook requests
//     const stripeSignature = request.headers.get("stripe-signature");
//     if (
//         stripeSignature &&
//         request.nextUrl.pathname.startsWith("/api/v1/stripe/stripe-listen")
//     ) {
//         console.log("Stripe webhook detected via signature");
//         return NextResponse.next();
//     }

//     // For all other routes, continue with Supabase auth
//     return await updateSession(request);
// }
export async function middleware(request: NextRequest) {
    // Log all requests to help debug
    // console.log("Request path:", request.nextUrl.pathname);
    // console.log("Headers:", Object.fromEntries(request.headers));

    // Explicitly check for Stripe webhook path and Stripe signature
    const isStripeWebhook =
        request.nextUrl.pathname === "/api/v1/stripe/stripe-listen" &&
        request.headers.get("stripe-signature");

    if (isStripeWebhook) {
        // console.log("Stripe webhook detected, bypassing auth");
        return NextResponse.next();
    }

    // console.log("NON STRIPE REQUEST, UPDATING SESSION");

    // Continue with Supabase auth for all other routes
    return await updateSession(request);
}

export const config = {
    matcher: [
        // Include the stripe webhook path
        "/api/v1/stripe/stripe-listen",
        "/api/v1/stripe/stripe-create",
        // Your existing matcher
        "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
    ],
};
