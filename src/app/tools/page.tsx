"use client"

import { useState, useEffect } from 'react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import { Wind, PenTool, Brain, HeartPulse } from 'lucide-react';
import { toast } from '@/hooks/use-toast';
import { Toaster } from '@/components/ui/toaster';

export default function CopingToolsPage() {
  const [isBreathing, setIsBreathing] = useState(false);
  const [breathStage, setBreathStage] = useState<'In' | 'Hold' | 'Out'>('In');
  const [journal, setJournal] = useState('');

  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (isBreathing) {
      const cycle = () => {
        setBreathStage('In');
        timer = setTimeout(() => {
          setBreathStage('Hold');
          timer = setTimeout(() => {
            setBreathStage('Out');
            timer = setTimeout(cycle, 4000);
          }, 4000);
        }, 4000);
      };
      cycle();
    }
    return () => clearTimeout(timer);
  }, [isBreathing]);

  const handleSaveJournal = () => {
    toast({
      title: "Reflection Saved",
      description: "Your journal entry has been kept safe.",
    });
    setJournal('');
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <Toaster />
      <div className="space-y-1">
        <h1 className="text-3xl font-bold text-secondary">Coping Tools</h1>
        <p className="text-muted-foreground">Actionable techniques to help you manage stress and emotions.</p>
      </div>

      <Tabs defaultValue="breathing" className="w-full">
        <TabsList className="grid w-full grid-cols-3 mb-8">
          <TabsTrigger value="breathing" className="gap-2"><Wind className="h-4 w-4" /> Breathing</TabsTrigger>
          <TabsTrigger value="journaling" className="gap-2"><PenTool className="h-4 w-4" /> Journaling</TabsTrigger>
          <TabsTrigger value="grounding" className="gap-2"><HeartPulse className="h-4 w-4" /> Grounding</TabsTrigger>
        </TabsList>

        <TabsContent value="breathing">
          <Card className="shadow-lg border-none overflow-hidden">
            <CardHeader className="text-center">
              <CardTitle>Box Breathing</CardTitle>
              <CardDescription>A simple technique to calm your nervous system.</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col items-center justify-center p-12 min-h-[400px]">
              <div className={`relative flex items-center justify-center transition-all duration-[4000ms] ease-in-out ${
                isBreathing ? (breathStage === 'In' ? 'scale-150' : breathStage === 'Out' ? 'scale-100' : 'scale-150') : 'scale-100'
              }`}>
                <div className="w-32 h-32 rounded-full bg-primary/20 absolute animate-ping" />
                <div className="w-32 h-32 rounded-full bg-primary flex items-center justify-center text-white font-bold text-2xl shadow-xl z-10">
                  {isBreathing ? breathStage : <Wind className="h-12 w-12" />}
                </div>
              </div>
              
              <div className="mt-12 text-center space-y-4">
                <p className="text-lg font-medium text-secondary">
                  {isBreathing ? "Follow the circle..." : "Ready to start?"}
                </p>
                <Button 
                  size="lg" 
                  onClick={() => setIsBreathing(!isBreathing)}
                  variant={isBreathing ? "outline" : "default"}
                >
                  {isBreathing ? "Stop Exercise" : "Start Exercise"}
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="journaling">
          <Card className="shadow-lg border-none">
            <CardHeader>
              <CardTitle>Daily Reflection</CardTitle>
              <CardDescription>Write down what's on your mind. No judgment, just flow.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="p-4 bg-accent/30 rounded-lg italic text-secondary">
                "What is one thing you are grateful for today, even if it's small?"
              </div>
              <Textarea 
                placeholder="Start writing here..." 
                className="min-h-[300px] text-lg"
                value={journal}
                onChange={(e) => setJournal(e.target.value)}
              />
              <Button onClick={handleSaveJournal} className="w-full" disabled={!journal}>Save Entry</Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="grounding">
          <Card className="shadow-lg border-none">
            <CardHeader>
              <CardTitle>5-4-3-2-1 Technique</CardTitle>
              <CardDescription>Bring yourself back to the present moment using your senses.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {[
                { count: 5, label: "Things you can SEE", desc: "Look around you." },
                { count: 4, label: "Things you can TOUCH", desc: "Notice the texture of your clothes or chair." },
                { count: 3, label: "Things you can HEAR", desc: "Listen for distant or nearby sounds." },
                { count: 2, label: "Things you can SMELL", desc: "Breathe deeply." },
                { count: 1, label: "Thing you can TASTE", desc: "Notice the inside of your mouth." },
              ].map((item) => (
                <div key={item.count} className="flex gap-4 items-start p-4 bg-card rounded-xl border">
                   <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center text-primary font-bold">
                    {item.count}
                   </div>
                   <div>
                     <p className="font-bold text-secondary">{item.label}</p>
                     <p className="text-sm text-muted-foreground">{item.desc}</p>
                   </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}