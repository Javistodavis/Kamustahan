"use client"

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Heart, LayoutDashboard, Calendar, LogOut, CheckSquare, Clock, Wind, BookOpen, Beaker, Users, MessageSquareText, Brain } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { useEffect, useState } from 'react';

export function Navigation() {
  const pathname = usePathname();
  const router = useRouter();
  const [role, setRole] = useState<string | null>(null);

  useEffect(() => {
    setRole(localStorage.getItem('userRole'));
  }, []);

  const handleLogout = () => {
    localStorage.clear();
    router.push('/');
  };

  const navItems = [
    { name: 'Dashboard', href: `/dashboard/${role}`, icon: LayoutDashboard },
    ...(role === 'student' ? [
      { name: 'Check-in', href: '/check-in', icon: CheckSquare },
      { name: 'Coping Tools', href: '/tools', icon: Wind },
      { name: 'Experiments', href: '/experiments', icon: Beaker },
      { name: 'Relationships', href: '/relationships', icon: Users },
      { name: 'Education', href: '/education', icon: BookOpen },
      { name: 'AI Chat', href: '/chat', icon: MessageSquareText },
      { name: 'Reframing', href: '/tools/cognitive-reframing', icon: Brain },
    ] : []),
    ...(role === 'counselor' ? [
      { name: 'Availability', href: '/dashboard/counselor/availability', icon: Clock },
    ] : []),
    { name: 'Appointments', href: '/appointments', icon: Calendar },
  ];

  return (
    <aside className="w-64 hidden md:flex flex-col border-r bg-card h-screen sticky top-0">
      <div className="p-6">
        <Link className="flex items-center gap-2" href="/">
          <Heart className="h-6 w-6 text-primary fill-primary" />
          <span className="font-headline font-bold text-xl text-secondary">Kamustahan</span>
        </Link>
      </div>
      <nav className="flex-1 px-4 space-y-2">
        {navItems.map((item) => (
          <Link key={item.name} href={item.href}>
            <Button
              variant="ghost"
              className={cn(
                "w-full justify-start gap-3 px-4 transition-all duration-300",
                pathname === item.href ? "bg-primary/20 text-secondary font-semibold" : "text-muted-foreground"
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
  );
}