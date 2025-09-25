"use client"
import { cn } from '@/lib/utils';
import { MobileSidebar } from './mobile-sidebar';
import DynamicBreadcrumbs from './dynamic-breadcrumbs';
import { usePathname } from 'next/navigation';

export default function Header() {
  const pathname = usePathname();
  
  if (pathname === '/dashboard') {
    return null;
  }

  return (
    <header className="bg-background py-2 shadow-sm border-b flex flex-row justify-between mx-auto sticky top-0 z-10">
      <nav className="flex items-center justify-between px-4 py-2 md:justify-end">
        <div className={cn('block md:!hidden')}>
          <MobileSidebar />
        </div>
        <div className="flex">
          <DynamicBreadcrumbs/>
        </div>
      </nav>
    </header>
  );
}