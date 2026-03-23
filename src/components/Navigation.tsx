"use client"

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { LayoutDashboard, Calendar, LogOut, CheckSquare, Wind, BookOpen, Beaker, Users, MessageSquareText, Brain, Clock, Heart } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { useEffect, useState } from 'react';

export function Navigation() {
  const pathname = usePathname();
  const router = useRouter();
  const [role, setRole] = useState<string | null>(null);
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
    // Sync role from localStorage
    const storedRole = localStorage.getItem('userRole');
    setRole(storedRole);
  }, [pathname]);

  const handleLogout = () => {
    localStorage.clear();
    setRole(null);
    router.push('/');
  };

  // Avoid hydration mismatch by waiting for mount
  if (!isMounted) return null;

  // If the user is not logged in (no role found), do not show any navigation shell (sidebar or bottom nav)
  if (!role) {
    return null;
  }

  const studentItems = [
    { name: 'Dashboard', href: `/dashboard/student`, icon: LayoutDashboard },
    { name: 'Check-in', href: '/check-in', icon: CheckSquare },
    { name: 'Tools', href: '/tools', icon: Wind },
    { name: 'Experiments', href: '/experiments', icon: Beaker },
    { name: 'Social', href: '/relationships', icon: Users },
    { name: 'Edu', href: '/education', icon: BookOpen },
    { name: 'Chat', href: '/chat', icon: MessageSquareText },
    { name: 'Reframing', href: '/tools/cognitive-reframing', icon: Brain },
    { name: 'Booking', href: '/appointments', icon: Calendar },
  ];

  const counselorItems = [
    { name: 'Dashboard', href: `/dashboard/counselor`, icon: LayoutDashboard },
    { name: 'Availability', href: '/dashboard/counselor/availability', icon: Clock },
    { name: 'Appointments', href: '/appointments', icon: Calendar },
  ];

  const navItems = role === 'student' ? studentItems : counselorItems;

  return (
    <>
      {/* Desktop Sidebar - Persistent on large screens for authenticated users */}
      <aside className="w-64 hidden lg:flex flex-col border-r bg-card h-screen sticky top-0 shrink-0">
        <div className="p-6">
          <Link className="flex items-center gap-2" href="/">
            <Heart className="h-6 w-6 text-primary fill-primary" />
            <span className="font-headline font-bold text-xl text-secondary">Kamustahan</span>
          </Link>
        </div>
        <nav className="flex-1 px-4 space-y-1 overflow-y-auto">
          {navItems.map((item) => (
            <Link key={item.name} href={item.href}>
              <Button
                variant="ghost"
                className={cn(
                  "w-full justify-start gap-3 px-4 transition-all duration-300",
                  pathname === item.href ? "bg-primary/20 text-secondary font-semibold" : "text-muted-foreground hover:bg-primary/5"
                )}
              >
                <item.icon className="h-5 w-5" />
                {item.name}
              </Button>
            </Link>
          ))}
        </nav>
        <div className="p-4 border-t">
          <Button 
            variant="ghost" 
            className="w-full justify-start gap-3 text-destructive hover:bg-destructive/10"
            onClick={handleLogout}
          >
            <LogOut className="h-5 w-5" />
            Log Out
          </Button>
        </div>
      </aside>

      {/* Mobile Bottom Navbar - Anchored for small screens for authenticated users */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-50 bg-card/90 backdrop-blur-md border-t flex justify-around items-center h-16 px-2">
        {navItems.slice(0, 5).map((item) => (
          <Link key={item.name} href={item.href} className="flex flex-col items-center justify-center flex-1 h-full min-w-0">
            <div className={cn(
              "p-1 rounded-lg transition-all",
              pathname === item.href ? "text-primary scale-110" : "text-muted-foreground"
            )}>
              <item.icon className="h-5 w-5" />
            </div>
            <span className={cn(
              "text-[10px] font-medium mt-0.5 truncate w-full text-center",
              pathname === item.href ? "text-primary" : "text-muted-foreground"
            )}>
              {item.name}
            </span>
          </Link>
        ))}
      </nav>
    </>
  );
}
