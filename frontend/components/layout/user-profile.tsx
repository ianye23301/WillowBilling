"use client";
import { Avatar, AvatarImage, AvatarFallback } from "../ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "../ui/dropdown-menu";
import { LogOut } from "lucide-react";
import { createClient } from "@/utils/supabase/client";
import { useRouter } from "next/navigation";
import { useSidebar } from "@/hooks/usesidebar";
import { cn } from "@/lib/utils";
import { useEffect, useState } from "react";
import { LoadingOverlay } from "@/components/LoadingOverlay";


type User = {
    email: string;
    first_name: string;
    last_name: string;
    facility: string;
  }

export function UserProfile({ user }: { user: User }) {
  const supabase = createClient();
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const handleLogout = async () => {
    setIsLoading(true);
    await supabase.auth.signOut();
    router.push("/login");
  };
  const { isMinimized } = useSidebar();

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return null;
  }

  return (
    <div className="w-full">
        {isLoading && <LoadingOverlay/>}
      <div className={cn(
        "w-full flex relative",
        isMinimized ? "justify-center" : "justify-start",
        "items-center"
      )}>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Avatar className="cursor-pointer">
              <AvatarImage src="https://github.com/LiuLawrence45.png" />
              <AvatarFallback>CN</AvatarFallback>
            </Avatar>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className={cn("ml-4 mb-2", !isMinimized && "ml-4 w-[180px]")}>
            <DropdownMenuItem
              onClick={() => {
                handleLogout();
              }}
            >
              <LogOut className="mr-2 h-4 w-4" />
              <span>Log out</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
        
        {!isMinimized && (
          <div className="ml-3 overflow-hidden">
            <div className="text-sm font-medium text-gray-900 truncate">{user.first_name} {user.last_name}</div>
            <div className="text-xs text-gray-500 truncate">{user.facility}</div>
          </div>
        )}
      </div>
    </div>
  );
}