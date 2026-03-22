"use client"

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Heart, Loader2, Sparkles, CheckCircle2, AlertTriangle, PhoneCall, ArrowRight, Brain, Zap, Globe } from 'lucide-react';
import { generateStudentInsights, GenerateStudentInsightsOutput } from '@/ai/flows/generate-student-insights';
import { assessStudentPriority } from '@/ai/flows/assess-student-priority-flow';
import { db } from '@/lib/db';
import { Progress } from '@/components/ui/progress';

type Mood = 'Great' | 'Okay' | 'Not Good';

export default function CheckInPage() {
  const [step, setStep] = useState(1);
  const [mood, setMood] = useState<Mood | null>(null);
  const [response, setResponse] = useState('');
  const [loading, setLoading] = useState(false);
  const [insight, setInsight] = useState<GenerateStudentInsightsOutput | null>(null);
  const [isCrisis, setIsCrisis] = useState(false);
  const router = useRouter();

  const handleMoodSelect = (selectedMood: Mood) => {
    setMood(selectedMood);
    setStep(2);
  };

  const handleSubmit = async () => {
    if (!mood || !response) return;
    
    setLoading(true);
    const questions = [
      { question: mood === 'Great' ? 'What made your day good?' : 'What is on your mind?', answer: response }
    ];

    try {
      const priorityRes = await assessStudentPriority({ 
        studentId: localStorage.getItem('userId') || 's1', 
        mood, 
        questionnaireResponses: questions 
      });

      if (priorityRes.isCrisis) {
        setIsCrisis(true);
        setStep(4);
        return;
      }

      const insightRes = await generateStudentInsights({ mood, questionnaireResponses: questions });

      db.addCheckIn({
        studentId: localStorage.getItem('userId') || 's1',
        studentName: localStorage.getItem('userName') || 'Student',
        mood,
        timestamp: new Date(),
        responses: questions,
        aiInsight: insightRes,
        urgencyScore: priorityRes.urgencyScore,
        urgencyJustification: priorityRes.justification,
        isCrisis: priorityRes.isCrisis
      });

      setInsight(insightRes);
      setStep(3);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleFinish = () => {
    const role = localStorage.getItem('userRole') || 'student';
    router.push(`/dashboard/${role}`);
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-background">
      <div className="w-full max-w-3xl space-y-6">
        {step < 4 && (
          <div className="flex justify-between items-center mb-8">
             <Progress value={(step / 3) * 100} className="h-2 w-full max-w-[200px]" />
             <span className="text-sm font-medium text-secondary">Step {step} of 3</span>
          </div>
        )}

        {step === 1 && (
          <Card className="border-none shadow-2xl animate-in slide-in-from-bottom duration-500">
            <CardHeader className="text-center">
              <Heart className="h-12 w-12 text-primary fill-primary mx-auto mb-4" />
              <CardTitle className="text-3xl font-bold text-secondary">How are you today?</CardTitle>
              <CardDescription className="text-lg">Select the mood that best describes your feeling right now.</CardDescription>
            </CardHeader>
            <CardContent className="grid grid-cols-1 md:grid-cols-3 gap-6 p-8">
              {[
                { label: 'Great' as Mood, emoji: '😊', color: 'hover:bg-green-100 border-green-200' },
                { label: 'Okay' as Mood, emoji: '😐', color: 'hover:bg-yellow-100 border-yellow-200' },
                { label: 'Not Good' as Mood, emoji: '😔', color: 'hover:bg-red-100 border-red-200' },
              ].map((item) => (
                <button
                  key={item.label}
                  onClick={() => handleMoodSelect(item.label)}
                  className={`flex flex-col items-center gap-4 p-8 rounded-2xl border-2 transition-all duration-300 group ${item.color}`}
                >
                  <span className="text-6xl group-hover:scale-125 transition-transform duration-300">{item.emoji}</span>
                  <span className="font-bold text-xl text-secondary">{item.label}</span>
                </button>
              ))}
            </CardContent>
          </Card>
        )}

        {step === 2 && (
          <Card className="border-none shadow-2xl animate-in slide-in-from-right duration-500">
            <CardHeader>
              <CardTitle className="text-2xl text-secondary">Tell us more about it...</CardTitle>
              <CardDescription>
                {mood === 'Great' ? "We're happy to hear! What made your day special?" : 
                 mood === 'Okay' ? "A bit of a mixed day? Share what's on your mind." :
                 "We're here for you. What's been difficult today?"}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Textarea
                placeholder="Type your reflections here..."
                className="min-h-[200px] text-lg p-6 rounded-xl"
                value={response}
                onChange={(e) => setResponse(e.target.value)}
              />
            </CardContent>
            <CardFooter className="flex justify-between">
              <Button variant="ghost" onClick={() => setStep(1)}>Back</Button>
              <Button 
                onClick={handleSubmit} 
                disabled={!response || loading}
                className="px-8"
              >
                {loading ? <Loader2 className="animate-spin mr-2" /> : <Sparkles className="mr-2 h-4 w-4" />}
                Get Insights
              </Button>
            </CardFooter>
          </Card>
        )}

        {step === 3 && insight && (
          <Card className="border-none shadow-2xl animate-in zoom-in duration-700">
            <CardHeader className="text-center">
              <CheckCircle2 className="h-12 w-12 text-primary mx-auto mb-2" />
              <CardTitle className="text-2xl text-secondary">Why You Feel This Way</CardTitle>
              <CardDescription>A structured look at your current experience.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6 px-8">
              <div className="bg-primary/10 p-6 rounded-xl italic text-secondary leading-relaxed text-center">
                 "{insight.reflection}"
              </div>

              <div className="grid gap-4 md:grid-cols-3">
                <div className="space-y-2 p-4 bg-muted/50 rounded-lg border border-primary/10">
                  <div className="flex items-center gap-2 text-primary font-bold">
                    <Zap className="h-4 w-4" /> Biological
                  </div>
                  <p className="text-sm text-secondary/80 leading-relaxed">{insight.biologicalFactors}</p>
                </div>

                <div className="space-y-2 p-4 bg-muted/50 rounded-lg border border-primary/10">
                  <div className="flex items-center gap-2 text-primary font-bold">
                    <Brain className="h-4 w-4" /> Cognitive
                  </div>
                  <p className="text-sm text-secondary/80 leading-relaxed">{insight.cognitivePatterns}</p>
                </div>

                <div className="space-y-2 p-4 bg-muted/50 rounded-lg border border-primary/10">
                  <div className="flex items-center gap-2 text-primary font-bold">
                    <Globe className="h-4 w-4" /> Environmental
                  </div>
                  <p className="text-sm text-secondary/80 leading-relaxed">{insight.environmentalTriggers}</p>
                </div>
              </div>

               <p className="text-center text-xs text-muted-foreground mt-4 italic">Disclaimer: This insight is AI-generated and not a clinical diagnosis.</p>
            </CardContent>
            <CardFooter className="flex justify-center p-8">
              <Button onClick={handleFinish} size="lg" className="px-12 gap-2">
                Continue to Dashboard <ArrowRight className="h-4 w-4" />
              </Button>
            </CardFooter>
          </Card>
        )}

        {step === 4 && (
          <Card className="border-destructive shadow-2xl animate-in zoom-in duration-700 bg-destructive/5">
            <CardHeader className="text-center">
              <AlertTriangle className="h-16 w-16 text-destructive mx-auto mb-4" />
              <CardTitle className="text-3xl font-bold text-destructive">We're here for you</CardTitle>
              <CardDescription className="text-lg">Your responses indicate you might be going through a very difficult time. Please reach out for immediate support.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6 p-8">
              <div className="bg-white p-6 rounded-xl border-2 border-destructive/20 space-y-4">
                <h3 className="font-bold text-xl text-secondary">Crisis Resources</h3>
                <div className="flex items-center gap-4 p-4 bg-secondary/5 rounded-lg">
                  <PhoneCall className="h-6 w-6 text-primary" />
                  <div>
                    <p className="font-bold">National Mental Health Hotline</p>
                    <p className="text-lg text-primary font-mono">1553</p>
                  </div>
                </div>
              </div>
              <p className="text-center text-muted-foreground italic">You are not alone. There are people who want to listen and help.</p>
            </CardContent>
            <CardFooter className="flex flex-col gap-4 p-8">
               <Button onClick={() => router.push('/appointments')} size="lg" className="w-full">
                Talk to a School Counselor
              </Button>
              <Button variant="outline" onClick={handleFinish} className="w-full">
                Back to Dashboard
              </Button>
            </CardFooter>
          </Card>
        )}
      </div>
    </div>
  );
}
