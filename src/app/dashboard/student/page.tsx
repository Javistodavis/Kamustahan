"use client"

import { useEffect, useState } from 'react';
import { db, CheckIn, Goal, Experiment, Appointment } from '@/lib/db';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Sparkles, Calendar, MessageSquare, Plus, CheckCircle2, TrendingUp, Zap, Brain, Globe, Beaker, Heart, Clock, ArrowRight, MessageSquareText, ShieldCheck } from 'lucide-react';
import Link from 'next/link';
import { Badge } from '@/components/ui/badge';
import { format } from 'date-fns';
import { Line, LineChart, XAxis, YAxis, ResponsiveContainer, CartesianGrid, Tooltip } from 'recharts';

export default function StudentDashboard() {
  const [checkIns, setCheckIns] = useState<CheckIn[]>([]);
  const [goals, setGoals] = useState<Goal[]>([]);
  const [experiments, setExperiments] = useState<Experiment[]>([]);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [userName, setUserName] = useState('');

  useEffect(() => {
    const studentId = localStorage.getItem('userId') || 's1';
    setUserName(localStorage.getItem('userName') || 'Student');
    
    setCheckIns(db.getStudentCheckIns(studentId));
    setGoals(db.getGoals(studentId));
    setExperiments(db.getExperiments(studentId));
    setAppointments(db.getStudentAppointments(studentId).filter(a => a.status !== 'cancelled'));
  }, []);

  const latestCheckIn = checkIns[0];
  const activeExperiment = experiments.find(e => e.status === 'active');
  const nextAppointment = appointments[0];

  const chartData = [...checkIns].reverse().map(c => ({
    date: format(c.timestamp, 'MM/dd'),
    moodScore: c.mood === 'Great' ? 3 : c.mood === 'Okay' ? 2 : 1,
    fullDate: format(c.timestamp, 'MMM d, yyyy')
  }));

  const handleToggleGoal = (id: string) => {
    db.toggleGoal(id);
    setGoals([...db.getGoals(localStorage.getItem('userId') || 's1')]);
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500 pb-12 w-full p-6 md:p-12 lg:p-16">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-3xl font-bold text-secondary">Kumusta, {userName}!</h1>
          <p className="text-muted-foreground">Your personal well-being hub for reflection and growth.</p>
        </div>
        <div className="flex gap-2">
           <Link href="/appointments">
            <Button variant="outline" className="gap-2">
              <Calendar className="h-4 w-4" />
              Appointments
            </Button>
          </Link>
          <Link href="/check-in">
            <Button className="gap-2 shadow-lg hover:scale-105 transition-transform bg-primary">
              <Plus className="h-5 w-5" />
              New Check-in
            </Button>
          </Link>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Mood Analysis Column */}
        <div className="lg:col-span-2 space-y-6">
          <Card className="shadow-md">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <div className="space-y-1">
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="h-5 w-5 text-primary" /> Mood Journey
                </CardTitle>
                <CardDescription>Visualizing your emotional trends</CardDescription>
              </div>
              <Badge variant="outline" className="h-fit">Last 7 Days</Badge>
            </CardHeader>
            <CardContent>
              <div className="h-[250px] w-full mt-4">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} opacity={0.1} />
                    <XAxis 
                      dataKey="date" 
                      axisLine={false} 
                      tickLine={false} 
                      tick={{fill: 'hsl(var(--muted-foreground))', fontSize: 12}}
                    />
                    <YAxis 
                      domain={[1, 3]} 
                      ticks={[1, 2, 3]} 
                      axisLine={false} 
                      tickLine={false}
                      tick={{fill: 'hsl(var(--muted-foreground))', fontSize: 12}}
                      tickFormatter={(val) => val === 3 ? '😊' : val === 2 ? '😐' : '😔'}
                    />
                    <Tooltip 
                      contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                      labelStyle={{ fontWeight: 'bold' }}
                    />
                    <Line 
                      type="monotone" 
                      dataKey="moodScore" 
                      stroke="hsl(var(--primary))" 
                      strokeWidth={4} 
                      dot={{ fill: 'hsl(var(--primary))', r: 6, strokeWidth: 2, stroke: 'white' }}
                      activeDot={{ r: 8, strokeWidth: 0 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          {latestCheckIn && latestCheckIn.aiInsight && (
            <Card className="border-primary/20 bg-primary/5 shadow-md overflow-hidden">
              <div className="bg-primary/10 px-6 py-3 border-b border-primary/10 flex items-center justify-between">
                <div className="flex items-center gap-2 font-bold text-secondary">
                  <Sparkles className="h-4 w-4 text-primary" /> Why You Feel This Way
                </div>
                <span className="text-xs text-muted-foreground">{format(latestCheckIn.timestamp, 'MMM d, yyyy')}</span>
              </div>
              <CardContent className="p-6 space-y-6">
                <p className="text-secondary italic leading-relaxed text-lg font-medium text-center">
                  "{latestCheckIn.aiInsight.reflection}"
                </p>
                
                <div className="grid gap-4 md:grid-cols-3">
                  <div className="p-4 bg-white/50 rounded-xl border border-primary/10 space-y-2">
                    <div className="flex items-center gap-2 text-primary font-bold text-xs uppercase tracking-wider">
                      <Zap className="h-3 w-3" /> Biological
                    </div>
                    <p className="text-xs text-secondary leading-relaxed">{latestCheckIn.aiInsight.biologicalFactors}</p>
                  </div>
                  <div className="p-4 bg-white/50 rounded-xl border border-primary/10 space-y-2">
                    <div className="flex items-center gap-2 text-primary font-bold text-xs uppercase tracking-wider">
                      <Brain className="h-3 w-3" /> Cognitive
                    </div>
                    <p className="text-xs text-secondary leading-relaxed">{latestCheckIn.aiInsight.cognitivePatterns}</p>
                  </div>
                  <div className="p-4 bg-white/50 rounded-xl border border-primary/10 space-y-2">
                    <div className="flex items-center gap-2 text-primary font-bold text-xs uppercase tracking-wider">
                      <Globe className="h-3 w-3" /> Environmental
                    </div>
                    <p className="text-xs text-secondary leading-relaxed">{latestCheckIn.aiInsight.environmentalTriggers}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Sidebar Status Column */}
        <div className="space-y-6">
          {/* Appointment Status */}
          <Card className="shadow-md border-l-4 border-l-secondary">
            <CardHeader className="pb-2">
              <CardTitle className="text-lg flex items-center gap-2">
                <Clock className="h-5 w-5 text-secondary" /> Next Session
              </CardTitle>
            </CardHeader>
            <CardContent>
              {nextAppointment ? (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-bold text-secondary">{nextAppointment.counselorName}</p>
                      <p className="text-xs text-muted-foreground">{nextAppointment.date} at {nextAppointment.time}</p>
                    </div>
                    <Badge variant={nextAppointment.status === 'confirmed' ? 'default' : 'secondary'}>
                      {nextAppointment.status}
                    </Badge>
                  </div>
                  <Button variant="outline" size="sm" className="w-full text-xs" asChild>
                    <Link href="/appointments">Manage Appointments</Link>
                  </Button>
                </div>
              ) : (
                <div className="text-center py-2">
                  <p className="text-sm text-muted-foreground italic">No upcoming sessions.</p>
                  <Button variant="link" className="text-xs h-auto p-0 mt-2" asChild>
                    <Link href="/appointments">Book a counselor</Link>
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Goal Tracker */}
          <Card className="shadow-md">
            <CardHeader className="pb-2">
              <CardTitle className="text-lg flex items-center gap-2">
                <CheckCircle2 className="h-5 w-5 text-primary" /> My Daily Goals
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {goals.length > 0 ? goals.map(goal => (
                <div 
                  key={goal.id} 
                  className="flex items-center justify-between p-3 bg-muted/20 rounded-lg border border-transparent transition-all hover:border-primary/20 cursor-pointer"
                  onClick={() => handleToggleGoal(goal.id)}
                >
                  <div className="flex items-center gap-3">
                    <div className={`w-5 h-5 rounded-md border-2 flex items-center justify-center transition-all ${goal.completed ? 'bg-primary border-primary' : 'border-muted-foreground'}`}>
                      {goal.completed && <CheckCircle2 className="h-3 w-3 text-white" />}
                    </div>
                    <span className={`text-sm ${goal.completed ? 'line-through text-muted-foreground' : 'text-secondary font-medium'}`}>
                      {goal.title}
                    </span>
                  </div>
                  <Badge variant="ghost" className="text-[9px] uppercase font-bold text-primary">{goal.category}</Badge>
                </div>
              )) : (
                <p className="text-center text-xs text-muted-foreground italic">No goals set yet.</p>
              )}
            </CardContent>
          </Card>

          {/* Experiment Status */}
          {activeExperiment ? (
             <Card className="shadow-md border-primary bg-primary/5">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm flex items-center gap-2">
                  <Beaker className="h-4 w-4 text-primary" /> Active Experiment
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm font-bold text-secondary">{activeExperiment.title}</p>
                <div className="w-full bg-primary/10 h-1.5 rounded-full mt-2">
                  <div className="bg-primary h-full rounded-full w-1/3" />
                </div>
                <Link href="/experiments">
                  <Button variant="link" size="sm" className="px-0 mt-2 h-auto text-xs font-bold">Track My Progress</Button>
                </Link>
              </CardContent>
            </Card>
          ) : (
            <Card className="shadow-md bg-muted/10 border-dashed">
              <CardContent className="p-4 text-center">
                <Beaker className="h-6 w-6 mx-auto mb-2 text-muted-foreground" />
                <p className="text-xs font-medium text-secondary">Start a Psychology Test</p>
                <Link href="/experiments">
                  <Button variant="outline" size="sm" className="mt-2 text-[10px] h-7 px-3">Browse Available Tests</Button>
                </Link>
              </CardContent>
            </Card>
          )}
        </div>
      </div>

      {/* Quick Action Hub */}
      <div className="grid gap-6 md:grid-cols-3">
        <Card className="shadow-sm border-none bg-secondary/10 group hover:bg-secondary/20 transition-colors">
          <Link href="/relationships" className="p-6 flex flex-col items-center text-center space-y-3">
            <Heart className="h-8 w-8 text-secondary group-hover:scale-110 transition-transform" />
            <div className="space-y-1">
              <h3 className="font-bold text-secondary">Relationship Tool</h3>
              <p className="text-xs text-muted-foreground">Analyze conflict & get tips</p>
            </div>
          </Link>
        </Card>
        <Card className="shadow-sm border-none bg-primary/10 group hover:bg-primary/20 transition-colors">
          <Link href="/tools" className="p-6 flex flex-col items-center text-center space-y-3">
            <Sparkles className="h-8 w-8 text-primary group-hover:scale-110 transition-transform" />
            <div className="space-y-1">
              <h3 className="font-bold text-secondary">Coping Library</h3>
              <p className="text-xs text-muted-foreground">Immediate stress relief</p>
            </div>
          </Link>
        </Card>
        <Card className="shadow-sm border-none bg-accent group hover:bg-accent/80 transition-colors">
          <Link href="/education" className="p-6 flex flex-col items-center text-center space-y-3">
            <Brain className="h-8 w-8 text-primary group-hover:scale-110 transition-transform" />
            <div className="space-y-1">
              <h3 className="font-bold text-secondary">Education Hub</h3>
              <p className="text-xs text-muted-foreground">Learn how your mind works</p>
            </div>
          </Link>
        </Card>
      </div>

      {/* AI Chat Support Quick Access */}
      <Card className="shadow-md border-primary/20 bg-primary/5 hover:bg-primary/10 transition-colors mt-6">
        <Link href="/chat" className="p-6 flex items-center justify-between group">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-primary/20 rounded-full text-primary group-hover:scale-110 transition-transform">
              <MessageSquareText className="h-6 w-6" />
            </div>
            <div>
              <h3 className="font-bold text-secondary text-lg">AI Chat Support</h3>
              <p className="text-sm text-muted-foreground">Reflect on your shared problems and check your schedule with AI.</p>
            </div>
          </div>
          <ArrowRight className="h-5 w-5 text-primary opacity-0 group-hover:opacity-100 transition-opacity" />
        </Link>
      </Card>

      {/* Cognitive Restructuring Tool Quick Access */}
      <Card className="shadow-md border-secondary/20 bg-secondary/5 hover:bg-secondary/10 transition-colors mt-6">
        <Link href="/tools/cognitive-reframing" className="p-6 flex items-center justify-between group">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-secondary/20 rounded-full text-secondary group-hover:scale-110 transition-transform">
              <ShieldCheck className="h-6 w-6" />
            </div>
            <div>
              <h3 className="font-bold text-secondary text-lg">Cognitive Restructuring</h3>
              <p className="text-sm text-muted-foreground">Challenge negative thoughts and build balanced perspectives.</p>
            </div>
          </div>
          <ArrowRight className="h-5 w-5 text-secondary opacity-0 group-hover:opacity-100 transition-opacity" />
        </Link>
      </Card>
    </div>
  );
}
