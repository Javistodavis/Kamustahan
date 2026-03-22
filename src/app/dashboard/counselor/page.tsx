"use client"

import { useEffect, useState } from 'react';
import { db, CheckIn } from '@/lib/db';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { AlertCircle, Calendar, Filter, Users, ArrowUpRight, Siren, MessageSquare } from 'lucide-react';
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
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-3xl font-bold text-secondary">Counselor Dashboard</h1>
          <p className="text-muted-foreground">Welcome back, {userName}. Here is how your students are doing.</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" className="gap-2">
            <Filter className="h-4 w-4" />
            Filter
          </Button>
          <Button className="gap-2">
            <Calendar className="h-4 w-4" />
            Schedule
          </Button>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <Card className="shadow-md">
          <CardContent className="p-6 flex items-center gap-4">
            <div className="p-3 bg-primary/20 rounded-full text-primary">
              <Users className="h-6 w-6" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Total Students</p>
              <p className="text-2xl font-bold text-secondary">{prioritizedStudents.length}</p>
            </div>
          </CardContent>
        </Card>
        <Card className="shadow-md">
          <CardContent className="p-6 flex items-center gap-4">
            <div className="p-3 bg-destructive/10 rounded-full text-destructive">
              <AlertCircle className="h-6 w-6" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">High Urgency Cases</p>
              <p className="text-2xl font-bold text-destructive">
                {checkIns.filter(c => (c.urgencyScore || 0) >= 4).length}
              </p>
            </div>
          </CardContent>
        </Card>
        <Card className="shadow-md">
          <CardContent className="p-6 flex items-center gap-4">
            <div className="p-3 bg-secondary/10 rounded-full text-secondary">
              <Calendar className="h-6 w-6" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Pending Requests</p>
              <p className="text-2xl font-bold text-secondary">3</p>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-8 lg:grid-cols-3">
        {/* Priority Ranking Section */}
        <div className="lg:col-span-1 space-y-4">
          <h2 className="text-xl font-bold text-secondary flex items-center gap-2">
            <Siren className="h-5 w-5 text-destructive" /> Priority Queue
          </h2>
          <div className="space-y-3">
            {prioritizedStudents.map((student, index) => (
              <Card key={student.id} className={`shadow-sm border-l-4 ${student.maxUrgency >= 4 ? 'border-l-destructive bg-destructive/5' : 'border-l-primary'}`}>
                <CardContent className="p-4 space-y-3">
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="font-bold text-secondary">{student.name}</p>
                      <p className="text-xs text-muted-foreground">{student.count} total check-ins</p>
                    </div>
                    <Badge className={getUrgencyColor(student.maxUrgency)}>
                      Level {student.maxUrgency}
                    </Badge>
                  </div>
                  <div className="text-xs bg-white/50 p-2 rounded italic">
                    Latest: "{student.latestCheckIn.responses[0].answer.substring(0, 50)}..."
                  </div>
                  <Button variant="outline" size="sm" className="w-full text-xs h-8 gap-2">
                    <MessageSquare className="h-3 w-3" /> Outreach Required
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* Recent Activity Section */}
        <div className="lg:col-span-2 space-y-4">
          <h2 className="text-xl font-bold text-secondary">Detailed Student Activity</h2>
          <Card className="shadow-md overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-card border-b">
                  <tr>
                    <th className="p-4 font-semibold text-secondary">Student</th>
                    <th className="p-4 font-semibold text-secondary">Mood</th>
                    <th className="p-4 font-semibold text-secondary">Urgency</th>
                    <th className="p-4 font-semibold text-secondary">Date</th>
                    <th className="p-4 font-semibold text-secondary text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {checkIns.map((item) => (
                    <tr key={item.id} className="hover:bg-muted/30 transition-colors">
                      <td className="p-4 font-medium text-secondary">{item.studentName}</td>
                      <td className="p-4">
                        <div className="flex items-center gap-2">
                          <span>{item.mood === 'Great' ? '😊' : item.mood === 'Okay' ? '😐' : '😔'}</span>
                          <span className="text-sm">{item.mood}</span>
                        </div>
                      </td>
                      <td className="p-4">
                        <Badge className={getUrgencyColor(item.urgencyScore || 1)}>
                          Level {item.urgencyScore || 1}
                        </Badge>
                      </td>
                      <td className="p-4 text-sm text-muted-foreground">
                        {format(item.timestamp, 'MMM d, h:mm a')}
                      </td>
                      <td className="p-4 text-right">
                        <Button variant="ghost" size="sm" className="gap-2 text-primary">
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