"use client"

import { useEffect, useState } from 'react';
import { db, CheckIn, Goal, Experiment } from '@/lib/db';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Sparkles, Calendar, MessageSquare, Plus, CheckCircle2, TrendingUp, Zap, Brain, Globe, Beaker, Heart } from 'lucide-react';
import Link from 'next/link';
import { Badge } from '@/components/ui/badge';
import { format } from 'date-fns';
import { Line, LineChart, XAxis, YAxis, ResponsiveContainer, CartesianGrid } from 'recharts';

export default function StudentDashboard() {
  const [checkIns, setCheckIns] = useState<CheckIn[]>([]);
  const [goals, setGoals] = useState<Goal[]>([]);
  const [experiments, setExperiments] = useState<Experiment[]>([]);
  const [userName, setUserName] = useState('');

  useEffect(() => {
    setUserName(localStorage.getItem('userName') || 'Student');
    const studentId = localStorage.getItem('userId') || 's1';
    setCheckIns(db.getStudentCheckIns(studentId));
    setGoals(db.getGoals(studentId));
    setExperiments(db.getExperiments(studentId));
  }, []);

  const latestCheckIn = checkIns[0];
  const activeExperiment = experiments.find(e => e.status === 'active');

  const chartData = [...checkIns].reverse().map(c => ({
    date: format(c.timestamp, 'MM/dd'),
    moodScore: c.mood === 'Great' ? 3 : c.mood === 'Okay' ? 2 : 1
  }));

  const handleToggleGoal = (id: string) => {
    db.toggleGoal(id);
    setGoals([...db.getGoals('s1')]);
  };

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
        <Card className="md:col-span-2 shadow-md">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-primary" /> Mood Trends
            </CardTitle>
            <CardDescription>Your emotional journey over the last few check-ins</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[200px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} opacity={0.3} />
                  <XAxis dataKey="date" hide />
                  <YAxis domain={[1, 3]} ticks={[1, 2, 3]} hide />
                  <Line 
                    type="monotone" 
                    dataKey="moodScore" 
                    stroke="hsl(var(--primary))" 
                    strokeWidth={3} 
                    dot={{ fill: 'hsl(var(--primary))', r: 4 }} 
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
            <div className="flex justify-between mt-4 text-xs text-muted-foreground font-medium">
              <span>Not Good</span>
              <span>Okay</span>
              <span>Great</span>
            </div>
          </CardContent>
        </Card>

        <div className="space-y-6">
          <Card className="shadow-md">
            <CardHeader className="pb-2">
              <CardTitle className="text-lg flex items-center gap-2">
                <CheckCircle2 className="h-5 w-5 text-primary" /> Mental Health Goals
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {goals.map(goal => (
                <div 
                  key={goal.id} 
                  className="flex items-center justify-between p-3 bg-card rounded-lg border cursor-pointer hover:bg-accent/10 transition-colors"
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
                  <Badge variant="outline" className="text-[10px] py-0">{goal.category}</Badge>
                </div>
              ))}
            </CardContent>
          </Card>

          {activeExperiment ? (
             <Card className="shadow-md border-primary bg-primary/5">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm flex items-center gap-2">
                  <Beaker className="h-4 w-4 text-primary" /> Active Experiment
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm font-bold text-secondary">{activeExperiment.title}</p>
                <p className="text-xs text-muted-foreground mt-1">{activeExperiment.durationDays} days remaining</p>
                <Link href="/experiments">
                  <Button variant="link" size="sm" className="px-0 mt-2 h-auto text-xs">Track Progress</Button>
                </Link>
              </CardContent>
            </Card>
          ) : (
            <Card className="shadow-md bg-muted/20 border-dashed">
              <CardContent className="p-4 text-center">
                <Beaker className="h-8 w-8 mx-auto mb-2 text-muted-foreground" />
                <p className="text-sm font-medium text-secondary">Start a Behavioral Test</p>
                <Link href="/experiments">
                  <Button variant="outline" size="sm" className="mt-2 text-xs">Browse Experiments</Button>
                </Link>
              </CardContent>
            </Card>
          )}
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card className="shadow-md hover:shadow-lg transition-shadow bg-secondary text-secondary-foreground">
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <Heart className="h-5 w-5" /> Relationship Stress?
            </CardTitle>
            <CardDescription className="text-secondary-foreground/70">Analyze a recent conflict for communication tips.</CardDescription>
          </CardHeader>
          <CardContent>
            <Link href="/relationships">
              <Button variant="secondary" className="w-full bg-white text-secondary">Open Relationship Tool</Button>
            </Link>
          </CardContent>
        </Card>

        <Card className="shadow-md hover:shadow-lg transition-shadow bg-primary text-primary-foreground">
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <Zap className="h-5 w-5" /> Quick Calm
            </CardTitle>
            <CardDescription className="text-primary-foreground/70">In the middle of a panic or high stress moment?</CardDescription>
          </CardHeader>
          <CardContent>
            <Link href="/tools">
              <Button variant="secondary" className="w-full bg-white text-primary">Open Coping Tools</Button>
            </Link>
          </CardContent>
        </Card>
      </div>

      {latestCheckIn && latestCheckIn.aiInsight && (
        <Card className="border-primary/20 bg-primary/5 shadow-md">
          <CardHeader className="flex flex-row items-center gap-4">
            <div className="p-2 bg-primary/20 rounded-full">
              <Sparkles className="h-6 w-6 text-primary" />
            </div>
            <div className="space-y-1">
              <CardTitle className="text-xl">Latest "Why You Feel This Way" Insight</CardTitle>
              <CardDescription>A breakdown of your last reflection</CardDescription>
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            <p className="text-secondary italic leading-relaxed text-lg text-center bg-white/40 p-4 rounded-lg">
              "{latestCheckIn.aiInsight.reflection}"
            </p>
            
            <div className="grid gap-4 md:grid-cols-3">
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-primary font-bold text-sm">
                  <Zap className="h-4 w-4" /> Biological
                </div>
                <p className="text-xs text-muted-foreground">{latestCheckIn.aiInsight.biologicalFactors}</p>
              </div>
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-primary font-bold text-sm">
                  <Brain className="h-4 w-4" /> Cognitive
                </div>
                <p className="text-xs text-muted-foreground">{latestCheckIn.aiInsight.cognitivePatterns}</p>
              </div>
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-primary font-bold text-sm">
                  <Globe className="h-4 w-4" /> Environmental
                </div>
                <p className="text-xs text-muted-foreground">{latestCheckIn.aiInsight.environmentalTriggers}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}