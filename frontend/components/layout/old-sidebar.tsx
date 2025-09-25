"use client";
import React, { useState } from "react";
import { DashboardNav } from "./dashboard-nav";
import { navItems } from "../../constants/data";
import { cn } from "../../lib/utils";
import { ChevronLeft, LogOut } from "lucide-react";
import { useSidebar } from "../../hooks/usesidebar";
import { SingleLogoSVG, FullLogoSVG } from "./svg-logos";
import { Avatar, AvatarImage, AvatarFallback } from "../ui/avatar";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "../ui/dropdown-menu";
import { UserProfile } from "./user-profile";


type User = {
  email: string;
  first_name: string;
  last_name: string;
  facility: string;
}
type SidebarProps = {
  className?: string;
  role?: string;
  user: User;
};

export default function Sidebar({
  className,
  role,
  user,
}: SidebarProps) {
  const { isMinimized, toggle } = useSidebar();
  const [status, setStatus] = useState(false);

  const handleToggle = () => {
    setStatus(true);
    toggle();
    setTimeout(() => setStatus(false), 500);
  };
  return (
    <nav
      className={cn(
        `relative h-screen flex-none border-r z-3 hidden lg:block`,
        status && "duration-500",
        !isMinimized ? "w-52" : "w-[72px]",
        className
      )}
    >
      <div className="flex justify-center items-center pt-8 pb-4">
        {isMinimized ? (
          <SingleLogoSVG role={role || ""} />
        ) : (
          <FullLogoSVG role={role || ""} />
        )}
      </div>

      <ChevronLeft
        className={cn(
          "absolute -right-3 top-20 cursor-pointer rounded-full border bg-background text-3xl text-foreground",
          isMinimized && "rotate-180"
        )}
        onClick={handleToggle}
      />
      <div className="space-y-4 py-4">
        <div className="px-3 py-2">
          <div className="mt-3 space-y-1">
            <DashboardNav items={navItems} />
          </div>
        </div>
      </div>
      <div className="absolute bottom-0 py-2 w-full max-w-full text-xs px-2 flex justify-center items-center ">
        <UserProfile user = {user}/>
      </div>
    </nav>
  );
}
