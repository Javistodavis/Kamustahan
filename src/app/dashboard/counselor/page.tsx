"use client"

import { useEffect, useState } from 'react';
import { db, CheckIn } from '@/lib/db';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { AlertCircle, Calendar, Filter, Users, ArrowUpRight, Siren, MessageSquare, Clock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { format } from 'date-fns';

export default function CounselorDashboard() {
  const [prioritizedStudents, setPrioritizedStudents] = useState<any[]>([]);
  const [checkIns, setCheckIns] = useState<CheckIn[]>([]);
  const [userName, setUserName] = useState('');

  useEffect(() => {
    setUserName(localStorage.getItem('userName') || 'Counselor');
    setCheckIns(db.getCheckIns());
    setPrioritizedStudents(db.getPrioritizedStudents());
  }, []);

  const getUrgencyColor = (score: number) => {
    if (score >= 4) return 'bg-destructive text-destructive-foreground';
    if (score >= 3) return 'bg-orange-500 text-white';
    return 'bg-secondary text-secondary-foreground';
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500 p-6 md:p-12 lg:p-16">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-3xl font-bold text-secondary">Counselor Dashboard</h1>
          <p className="text-muted-foreground">Welcome back, {userName}. Review student reports and prioritize care.</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" className="gap-2">
            <Filter className="h-4 w-4" />
            Filter
          </Button>
          <Button className="gap-2" onClick={() => window.location.href = '/dashboard/counselor/availability'}>
            <Clock className="h-4 w-4" />
            Set Availability
          </Button>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <Card className="shadow-md border-none bg-primary/5">
          <CardContent className="p-6 flex items-center gap-4">
            <div className="p-3 bg-primary/20 rounded-full text-primary">
              <Users className="h-6 w-6" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground font-medium">Active Students</p>
              <p className="text-2xl font-bold text-secondary">{prioritizedStudents.length}</p>
            </div>
          </CardContent>
        </Card>
        <Card className="shadow-md border-none bg-destructive/5">
          <CardContent className="p-6 flex items-center gap-4">
            <div className="p-3 bg-destructive/10 rounded-full text-destructive">
              <AlertCircle className="h-6 w-6" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground font-medium">Critical Cases</p>
              <p className="text-2xl font-bold text-destructive">
                {checkIns.filter(c => (c.urgencyScore || 0) >= 4).length}
              </p>
            </div>
          </CardContent>
        </Card>
        <Card className="shadow-md border-none bg-secondary/5">
          <CardContent className="p-6 flex items-center gap-4">
            <div className="p-3 bg-secondary/10 rounded-full text-secondary">
              <Calendar className="h-6 w-6" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground font-medium">Pending Requests</p>
              <p className="text-2xl font-bold text-secondary">3</p>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-8 lg:grid-cols-3">
        {/* Priority Ranking Section */}
        <div className="lg:col-span-1 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-secondary flex items-center gap-2">
              <Siren className="h-5 w-5 text-destructive" /> Priority Queue
            </h2>
            <Badge variant="outline" className="text-[10px]">Ranked by Severity & Frequency</Badge>
          </div>
          <div className="space-y-3">
            {prioritizedStudents.map((student, index) => (
              <Card key={student.id} className={`shadow-sm border-l-4 transition-all hover:scale-[1.02] ${student.maxUrgency >= 4 ? 'border-l-destructive bg-destructive/5' : 'border-l-primary'}`}>
                <CardContent className="p-4 space-y-3">
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="font-bold text-secondary">{student.name}</p>
                      <p className="text-xs text-muted-foreground font-medium">
                        {student.count} {student.count === 1 ? 'report' : 'reports'} submitted
                      </p>
                    </div>
                    <Badge className={getUrgencyColor(student.maxUrgency)}>
                      Urgency: {student.maxUrgency}
                    </Badge>
                  </div>
                  <div className="text-xs bg-white/50 p-2 rounded-lg italic border border-black/5">
                    Latest: "{student.latestCheckIn.responses[0].answer.substring(0, 60)}..."
                  </div>
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" className="flex-1 text-xs h-8 gap-2 border-primary/20 hover:bg-primary/5">
                      <MessageSquare className="h-3 w-3" /> Outreach
                    </Button>
                    <Button variant="default" size="sm" className="flex-1 text-xs h-8">
                      Book In-Person
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* Recent Activity Section */}
        <div className="lg:col-span-2 space-y-4">
          <h2 className="text-xl font-bold text-secondary">Detailed Activity Feed</h2>
          <Card className="shadow-md overflow-hidden border-none">
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-muted/50 border-b">
                  <tr>
                    <th className="p-4 font-semibold text-secondary text-sm">Student</th>
                    <th className="p-4 font-semibold text-secondary text-sm">Mood</th>
                    <th className="p-4 font-semibold text-secondary text-sm">Urgency</th>
                    <th className="p-4 font-semibold text-secondary text-sm">Date</th>
                    <th className="p-4 font-semibold text-secondary text-sm text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {checkIns.map((item) => (
                    <tr key={item.id} className="hover:bg-muted/30 transition-colors">
                      <td className="p-4">
                        <p className="font-medium text-secondary">{item.studentName}</p>
                        <p className="text-[10px] text-muted-foreground uppercase tracking-wider">ID: {item.studentId}</p>
                      </td>
                      <td className="p-4">
                        <div className="flex items-center gap-2">
                          <span className="text-xl">{item.mood === 'Great' ? '😊' : item.mood === 'Okay' ? '😐' : '😔'}</span>
                          <span className="text-xs font-medium">{item.mood}</span>
                        </div>
                      </td>
                      <td className="p-4">
                        <Badge variant="outline" className={getUrgencyColor(item.urgencyScore || 1)}>
                          Level {item.urgencyScore || 1}
                        </Badge>
                      </td>
                      <td className="p-4 text-xs text-muted-foreground">
                        {format(item.timestamp, 'MMM d, h:mm a')}
                      </td>
                      <td className="p-4 text-right">
                        <Button variant="ghost" size="sm" className="gap-2 text-primary hover:text-primary/80">
                          Review <ArrowUpRight className="h-4 w-4" />
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
