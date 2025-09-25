import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "@/app/globals.css";
import { TooltipProvider } from "@/components/ui/tooltip";
import { UserProvider } from "@/app/providers";
import Sidebar from "../../components/layout/sidebar";
import NextTopLoader from "nextjs-toploader";
// import { TailwindIndicator } from "@/components/ui/tailwind-indicator";
import { getCurrentUser } from "@/lib/session";
const inter = Inter({ subsets: ["latin"] });
import { notFound } from "next/navigation";
import Header from "@/components/layout/header";
import { redirect } from "next/navigation";

export const metadata: Metadata = {
  title: "Willow",
  description: "Maximize your Medicare Reimbursement",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const user = await getCurrentUser();

  if (!user) {
    return notFound();
  }

  return (
    <main>
      <UserProvider>
      <TooltipProvider>
        <div className="h-screen flex flex-col">
          <NextTopLoader
            color="#8271EB"
            initialPosition={0.08}
            crawlSpeed={200}
            height={3}
            crawl={true}
            showSpinner={false}
            easing="ease"
            speed={200}
            shadow="0 0 10px #8271EB,0 0 5px #8271EB"
            template='<div class="bar" role="bar"><div class="peg"></div></div> 
                   <div class="spinner" role="spinner"><div class="spinner-icon"></div></div>'
            zIndex={1600}
            showAtBottom={false}
          />
          <div className="flex flex-1 overflow-hidden">
            <Sidebar user = {user}/>
            <main className="flex-1 overflow-y-auto">
              <Header/>
              
              {children}
              </main>
          </div>
        </div>
      </TooltipProvider>
      </UserProvider>
      {/* <TailwindIndicator /> */}
    </main>
  );
}
