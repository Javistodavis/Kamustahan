"use client"

import { useEffect, useState } from 'react';
import { db, CheckIn } from '@/lib/db';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Sparkles, Calendar, MessageSquare, Plus } from 'lucide-react';
import Link from 'next/link';
import { Badge } from '@/components/ui/badge';
import { format } from 'date-fns';

export default function StudentDashboard() {
  const [checkIns, setCheckIns] = useState<CheckIn[]>([]);
  const [userName, setUserName] = useState('');

  useEffect(() => {
    setUserName(localStorage.getItem('userName') || 'Student');
    setCheckIns(db.getStudentCheckIns('s1'));
  }, []);

  const latestCheckIn = checkIns[0];

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-3xl font-bold text-secondary">Hello, {userName}!</h1>
          <p className="text-muted-foreground">How are you feeling today?</p>
        </div>
        <Link href="/check-in">
          <Button size="lg" className="gap-2 shadow-lg hover:scale-105 transition-transform">
            <Plus className="h-5 w-5" />
            New Check-in
          </Button>
        </Link>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        {latestCheckIn && latestCheckIn.aiInsight && (
          <Card className="md:col-span-2 border-primary/20 bg-primary/5 shadow-md">
            <CardHeader className="flex flex-row items-center gap-4">
              <div className="p-2 bg-primary/20 rounded-full">
                <Sparkles className="h-6 w-6 text-primary" />
              </div>
              <div className="space-y-1">
                <CardTitle className="text-xl">Your Latest Reflection</CardTitle>
                <CardDescription>AI generated insight from your last check-in</CardDescription>
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-secondary italic leading-relaxed">
                "{latestCheckIn.aiInsight}"
              </p>
            </CardContent>
          </Card>
        )}

        <Card className="shadow-md">
          <CardHeader>
            <CardTitle className="text-lg">Quick Stats</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Total Check-ins</span>
              <span className="text-2xl font-bold text-secondary">{checkIns.length}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Next Session</span>
              <Badge variant="outline" className="border-secondary text-secondary">None Booked</Badge>
            </div>
            <Link href="/appointments">
              <Button variant="outline" size="sm" className="w-full mt-2">Book Counselor</Button>
            </Link>
          </CardContent>
        </Card>
      </div>

      <div className="space-y-4">
        <h2 className="text-2xl font-bold text-secondary">Recent Activity</h2>
        <div className="grid gap-4">
          {checkIns.length > 0 ? (
            checkIns.map((item) => (
              <Card key={item.id} className="hover:bg-card/50 transition-colors">
                <CardContent className="p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <div className={cn(
                      "h-12 w-12 rounded-full flex items-center justify-center text-xl",
                      item.mood === 'Great' ? "bg-green-100" : item.mood === 'Okay' ? "bg-yellow-100" : "bg-red-100"
                    )}>
                      {item.mood === 'Great' ? '😊' : item.mood === 'Okay' ? '😐' : '😔'}
                    </div>
                    <div className="space-y-1">
                      <p className="font-semibold text-secondary">Mood: {item.mood}</p>
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Calendar className="h-4 w-4" />
                        {format(item.timestamp, 'MMM d, yyyy • h:mm a')}
                      </div>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="ghost" size="sm" className="gap-2">
                      <MessageSquare className="h-4 w-4" />
                      View Details
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))
          ) : (
            <div className="text-center py-12 text-muted-foreground border-2 border-dashed rounded-xl">
              No check-ins yet. Take a moment to check in with yourself!
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function cn(...classes: string[]) {
  return classes.filter(Boolean).join(' ');
}
