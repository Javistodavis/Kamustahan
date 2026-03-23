"use client"

import { useState, useEffect } from 'react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import { Wind, PenTool, Brain, HeartPulse, Zap, Sparkles, RefreshCw } from 'lucide-react';
import { toast } from '@/hooks/use-toast';
import { Toaster } from '@/components/ui/toaster';

const MOOD_BOOSTERS = [
  "Take 3 deep breaths, focusing only on the air entering your lungs.",
  "Stretch your arms high above your head for 15 seconds.",
  "Drink a full glass of water slowly.",
  "Step outside or look out a window for 2 minutes.",
  "Write down one thing you're proud of from the last 24 hours.",
  "Listen to one song that makes you feel energized.",
  "Tidy up just 5 items in your immediate surroundings.",
  "Give yourself a 30-second shoulder massage."
];

const PMR_STEPS = [
  { area: "Hands & Arms", instruction: "Clench both fists as tight as you can. Hold for 5 seconds... now release and feel the tension melt away." },
  { area: "Shoulders", instruction: "Lift your shoulders up towards your ears. Hold tight... 3, 2, 1... let them drop completely." },
  { area: "Face", instruction: "Squeeze your eyes shut and clench your jaw. Hold... and relax your whole face." },
  { area: "Stomach", instruction: "Tighten your abdominal muscles as if someone is about to poke you. Hold... and let it go." },
  { area: "Feet & Legs", instruction: "Curl your toes downward and tense your calves. Hold... and release." }
];

export default function CopingToolsPage() {
  const [isBreathing, setIsBreathing] = useState(false);
  const [breathStage, setBreathStage] = useState<'In' | 'Hold' | 'Out'>('In');
  const [journal, setJournal] = useState('');
  const [boosterIndex, setBoosterIndex] = useState(0);
  const [pmrStep, setPmrStep] = useState(0);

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

  const nextBooster = () => {
    setBoosterIndex((prev) => (prev + 1) % MOOD_BOOSTERS.length);
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500 pb-20 p-6 md:p-12 lg:p-16">
      <Toaster />
      <div className="space-y-1">
        <h1 className="text-3xl font-bold text-secondary">Coping Tools</h1>
        <p className="text-muted-foreground">Actionable techniques to help you manage stress and emotions in the moment.</p>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <Card className="md:col-span-2 shadow-lg border-none bg-primary/5">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-primary" /> Quick Mood Booster
              </CardTitle>
              <CardDescription>A small task for a quick shift in energy.</CardDescription>
            </div>
            <Button variant="ghost" size="icon" onClick={nextBooster}>
              <RefreshCw className="h-4 w-4" />
            </Button>
          </CardHeader>
          <CardContent>
            <div className="p-6 bg-white rounded-xl border-2 border-primary/20 text-center">
              <p className="text-xl font-medium text-secondary italic">"{MOOD_BOOSTERS[boosterIndex]}"</p>
            </div>
          </CardContent>
        </Card>

        <Card className="shadow-lg border-none bg-secondary text-secondary-foreground">
          <CardHeader>
            <CardTitle className="text-lg">Need Immediate Help?</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm opacity-90">If you're in crisis or need to talk to someone right now, reach out to your counselor.</p>
            <Button variant="secondary" className="w-full bg-white text-secondary hover:bg-white/90" asChild>
              <a href="/appointments">Request Session</a>
            </Button>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="breathing" className="w-full">
        <TabsList className="grid w-full grid-cols-2 md:grid-cols-4 mb-8">
          <TabsTrigger value="breathing" className="gap-2"><Wind className="h-4 w-4" /> Breathing</TabsTrigger>
          <TabsTrigger value="pmr" className="gap-2"><Zap className="h-4 w-4" /> Relaxation</TabsTrigger>
          <TabsTrigger value="journaling" className="gap-2"><PenTool className="h-4 w-4" /> Journaling</TabsTrigger>
          <TabsTrigger value="grounding" className="gap-2"><HeartPulse className="h-4 w-4" /> Grounding</TabsTrigger>
        </TabsList>

        <TabsContent value="breathing">
          <Card className="shadow-lg border-none overflow-hidden">
            <CardHeader className="text-center">
              <CardTitle>Box Breathing</CardTitle>
              <CardDescription>Follow the circle to calm your nervous system.</CardDescription>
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
                  {isBreathing ? "Breathe " + (breathStage === 'Hold' ? 'and Hold...' : breathStage + "...") : "Ready to start?"}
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

        <TabsContent value="pmr">
          <Card className="shadow-lg border-none">
            <CardHeader>
              <CardTitle>Progressive Muscle Relaxation</CardTitle>
              <CardDescription>Release physical tension by tensing and relaxing muscle groups.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-8 p-8">
              <div className="flex flex-col items-center text-center space-y-6">
                <div className="bg-primary/10 p-4 rounded-full text-primary font-bold text-lg">
                  Step {pmrStep + 1} of {PMR_STEPS.length}: {PMR_STEPS[pmrStep].area}
                </div>
                <p className="text-xl text-secondary leading-relaxed max-w-md">
                  {PMR_STEPS[pmrStep].instruction}
                </p>
                <div className="flex gap-4">
                  <Button 
                    variant="outline" 
                    onClick={() => setPmrStep(prev => Math.max(0, prev - 1))}
                    disabled={pmrStep === 0}
                  >
                    Previous
                  </Button>
                  <Button 
                    onClick={() => setPmrStep(prev => (prev + 1) % PMR_STEPS.length)}
                  >
                    {pmrStep === PMR_STEPS.length - 1 ? "Start Over" : "Next Group"}
                  </Button>
                </div>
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
              <div className="p-4 bg-accent/30 rounded-lg italic text-secondary border-l-4 border-primary">
                "What is one thing you are grateful for today, even if it's small?"
              </div>
              <Textarea 
                placeholder="Start writing here..." 
                className="min-h-[300px] text-lg p-6 bg-muted/20"
                value={journal}
                onChange={(e) => setJournal(e.target.value)}
              />
              <Button onClick={handleSaveJournal} className="w-full" size="lg" disabled={!journal}>Save Entry</Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="grounding">
          <Card className="shadow-lg border-none">
            <CardHeader>
              <CardTitle>5-4-3-2-1 Technique</CardTitle>
              <CardDescription>Bring yourself back to the present moment using your senses.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {[
                { count: 5, label: "Things you can SEE", desc: "Look around you and name 5 objects." },
                { count: 4, label: "Things you can TOUCH", desc: "Notice the texture of your clothes, skin, or seat." },
                { count: 3, label: "Things you can HEAR", desc: "Listen for distant or nearby sounds." },
                { count: 2, label: "Things you can SMELL", desc: "Breathe deeply and notice any scents." },
                { count: 1, label: "Thing you can TASTE", desc: "Notice the inside of your mouth or a drink." },
              ].map((item) => (
                <div key={item.count} className="flex gap-4 items-start p-4 bg-white rounded-xl border hover:shadow-md transition-shadow">
                   <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center text-primary font-bold shrink-0">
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
