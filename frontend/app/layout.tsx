// app/layout.tsx
import React from "react";
import { Toaster } from "sonner";
import "@uploadthing/react/styles.css";
import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
// import PostHogProvider from "../components/PostHogProvider";
import { Suspense } from "react";
import { TailwindIndicator } from "../components/tailwind-indicator";
import { createClient } from "@/utils/supabase/server";
import posthog from "posthog-js";
import { CSPostHogProvider } from "@/utils/PostHog";
import { sleep } from "@/lib/utils";

// // Initialize PostHog with a dummy key
// if (typeof window !== "undefined") {
//     posthog.init("phc_6nt13uu2PFWDAjKJsfRK2KQrwfkA3ikgAgttaZu7mM2", {
//         api_host: "https://app.posthog.com",
//     });
// }

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
    title: "WillowCare",
    description: "Admin Dashboard",
};

export default async function RootLayout({
    children,
}: {
    children: React.ReactNode;
}) {

    return (
        <html lang="en" suppressHydrationWarning>
            <body className={inter.className}>
                {/* <TailwindIndicator /> */}
                <Toaster richColors position="top-right"  />
                <Suspense
                    fallback={
                        <div className="flex justify-center items-center h-screen">
                            <div className="w-20 h-20" style={{
                                backgroundImage: `url('/ripples-loading.svg')`,
                                backgroundSize: 'contain',
                                backgroundRepeat: 'no-repeat',
                                backgroundPosition: 'center'
                            }}></div>
                        </div>
                    }
                >
                    <CSPostHogProvider>{children}</CSPostHogProvider>
                </Suspense>
            </body>
        </html>
    );
}
