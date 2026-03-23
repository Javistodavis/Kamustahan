"use client"

import { useState, useEffect } from 'react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Beaker, Calendar, CheckCircle2, PlayCircle, History, AlertCircle } from 'lucide-react';
import { db, Experiment } from '@/lib/db';
import { toast } from '@/hooks/use-toast';
import { Toaster } from '@/components/ui/toaster';

export default function ExperimentsPage() {
  const [experiments, setExperiments] = useState<Experiment[]>([]);
  const [activeExp, setActiveExp] = useState<Experiment | null>(null);

  useEffect(() => {
    const studentId = localStorage.getItem('userId') || 's1';
    const exps = db.getExperiments(studentId);
    setExperiments(exps);
    setActiveExp(exps.find(e => e.status === 'active') || null);
  }, []);

  const handleStart = (id: string) => {
    db.startExperiment(id);
    const updated = db.getExperiments(localStorage.getItem('userId') || 's1');
    setExperiments(updated);
    setActiveExp(updated.find(e => e.id === id) || null);
    toast({
      title: "Experiment Started!",
      description: "Good luck with your behavioral test. Check back in a few days.",
    });
  };

  const handleComplete = (id: string) => {
    db.completeExperiment(id, "I felt more focused and less irritable after the test.");
    setExperiments([...db.getExperiments(localStorage.getItem('userId') || 's1')]);
    setActiveExp(null);
    toast({
      title: "Experiment Completed",
      description: "Awesome job! You've successfully tested a new behavior.",
    });
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500 pb-20 p-6 md:p-12 lg:p-16">
      <Toaster />
      <div className="space-y-1">
        <h1 className="text-3xl font-bold text-secondary flex items-center gap-3">
          <Beaker className="h-8 w-8 text-primary" /> Experiment Mode
        </h1>
        <p className="text-muted-foreground">Test small behavioral changes to see what actually works for your mental health.</p>
      </div>

      {activeExp && (
        <Card className="border-primary border-2 shadow-lg bg-primary/5">
          <CardHeader>
            <div className="flex justify-between items-start">
              <div>
                <Badge variant="default" className="mb-2">ACTIVE EXPERIMENT</Badge>
                <CardTitle className="text-2xl">{activeExp.title}</CardTitle>
                <CardDescription>{activeExp.description}</CardDescription>
              </div>
              <div className="text-primary">
                <Calendar className="h-8 w-8" />
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="bg-white p-4 rounded-lg border italic text-secondary">
              Started on: {activeExp.startDate?.toLocaleDateString()} • Goal: {activeExp.durationDays} days
            </div>
          </CardContent>
          <CardFooter>
            <Button onClick={() => handleComplete(activeExp.id)} className="w-full">Finish & Log Results</Button>
          </CardFooter>
        </Card>
      )}

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {experiments.filter(e => e.status === 'available').map(exp => (
          <Card key={exp.id} className="shadow-md hover:shadow-lg transition-shadow border-none bg-muted/30">
            <CardHeader>
              <CardTitle className="text-lg">{exp.title}</CardTitle>
              <CardDescription className="text-xs">{exp.durationDays}-Day Test</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-secondary/80">{exp.description}</p>
            </CardContent>
            <CardFooter>
              <Button 
                variant="outline" 
                className="w-full gap-2 border-primary text-primary hover:bg-primary/10"
                onClick={() => handleStart(exp.id)}
                disabled={!!activeExp}
              >
                <PlayCircle className="h-4 w-4" /> Start Experiment
              </Button>
            </CardFooter>
          </Card>
        ))}
      </div>

      <div className="space-y-4">
        <h2 className="text-xl font-bold text-secondary flex items-center gap-2">
          <History className="h-5 w-5" /> Past Experiments
        </h2>
        <div className="space-y-3">
          {experiments.filter(e => e.status === 'completed').map(exp => (
            <Card key={exp.id} className="shadow-sm border-l-4 border-l-green-500">
              <CardContent className="p-4 flex items-center justify-between">
                <div>
                  <p className="font-bold text-secondary">{exp.title}</p>
                  <p className="text-xs text-muted-foreground italic">"{exp.results}"</p>
                </div>
                <CheckCircle2 className="h-5 w-5 text-green-500" />
              </CardContent>
            </Card>
          ))}
          {experiments.filter(e => e.status === 'completed').length === 0 && (
            <div className="text-center py-8 text-muted-foreground border-2 border-dashed rounded-xl">
              No completed experiments yet. Start your first test!
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
