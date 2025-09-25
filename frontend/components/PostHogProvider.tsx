// components/PostHogProvider.tsx
"use client";
import React from "react";
import { useEffect } from "react";
import posthog from "posthog-js";
import { usePathname, useSearchParams } from "next/navigation";

const PostHogProvider = ({ children }: { children: React.ReactNode }) => {
    const pathname = usePathname();
    const searchParams = useSearchParams();

    useEffect(() => {
        if (typeof window !== "undefined") {
            posthog.init("phc_6nt13uu2PFWDAjKJsfRK2KQrwfkA3ikgAgttaZu7mM2", {
                api_host: "https://app.posthog.com", // or your custom PostHog instance
                autocapture: true, // Optional: Enable autocapture
                capture_pageview: true, // Optional: Capture page views automatically
                disable_session_recording: false, // Enable session recording
            });

            const handleRouteChange = () => {
                posthog.capture("$pageview", {
                    pathname,
                    searchParams: searchParams.toString(),
                });
            };

            const handlePageLeave = () => {
                posthog.capture("$pageleave", {
                    pathname,
                    searchParams: searchParams.toString(),
                });
            };

            window.addEventListener("beforeunload", handlePageLeave);
            window.addEventListener("unload", handlePageLeave);

            handleRouteChange(); // Capture initial load

            return () => {
                window.removeEventListener("beforeunload", handlePageLeave);
                window.removeEventListener("unload", handlePageLeave);
            };
        }
    }, [pathname, searchParams]);

    return <>{children}</>;
};

export default PostHogProvider;
