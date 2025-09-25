'use client';
import { DashboardNav } from './dashboard-nav';
import { demoNavItems, navItems } from '@/constants/data';
import { useSidebar } from '@/hooks/usesidebar';
import { cn } from '@/lib/utils';
import { ChevronLeft } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import { SingleLogoSVG, FullLogoSVG } from './svg-logos';
import { UserProfile } from './user-profile';
import { useUser } from '@/app/providers';


type User = {
  email: string;
  first_name: string;
  last_name: string;
  facility: string;
}

type SidebarProps = {
  className?: string;
  user: User;
};

export default function Sidebar({ className, user}: SidebarProps) {
  const { isMinimized, toggle } = useSidebar();
  const [status, setStatus] = useState(false);
  

  const handleToggle = () => {
    setTimeout(() => setStatus(true), 500);
    setStatus(true);
    toggle();
    setTimeout(() => setStatus(false), 500);
  };

  return (
    <aside
      className={cn(
        `relative hidden h-screen flex-none border-r bg-card transition-[width] md:block duration-500`,
        !isMinimized ? 'w-52' : 'w-[72px]',
        className
      )}
    >
      <div className="hidden p-5 pt-10 lg:block">
        {isMinimized ? (
          <SingleLogoSVG role={""} />
        ) : (
          <FullLogoSVG role={""} />
        )}
      </div>
      <ChevronLeft
        className={cn(
          'absolute -right-3 top-10 z-50  cursor-pointer rounded-full border bg-background text-3xl text-foreground',
          isMinimized && 'rotate-180'
        )}
        onClick={handleToggle}
      />
      <div className="space-y-4 py-4">
        <div className="px-3 py-2">
          <div className="mt-3 space-y-1">
            <DashboardNav items= {(user?.facility === 'Willow Medical Group' ? demoNavItems : navItems)}
              />
          </div>
        </div>
      </div>
      <div className="absolute bottom-0 py-2 w-full max-w-full text-xs px-2 flex justify-center items-center ">
        <UserProfile user = {user}/>
      </div>
    </aside>
  );
}