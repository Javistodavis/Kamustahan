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
    <div className="p-4 md:p-8 flex items-center justify-center min-h-[calc(100vh-5rem)]">
      <div className="w-full max-w-3xl space-y-6">
        {step < 4 && (
          <div className="flex justify-between items-center mb-8">
             <Progress value={(step / 3) * 100} className="h-2 w-full max-w-[200px]" />
             <span className="text-sm font-medium text-secondary">Step {step} of 3</span>
          </div>
        )}

        {step === 1 && (
          <Card className="border-none shadow-2xl animate-in slide-in-from-bottom duration-500 bg-white/80 backdrop-blur-sm">
            <CardHeader className="text-center">
              <Heart className="h-12 w-12 text-primary fill-primary mx-auto mb-4" />
              <CardTitle className="text-2xl md:text-3xl font-bold text-secondary">Kamustahan: How are you?</CardTitle>
              <CardDescription className="text-base md:text-lg">Your reflection helps us understand how to support you better.</CardDescription>
            </CardHeader>
            <CardContent className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6 p-4 md:p-8">
              {[
                { label: 'Great' as Mood, emoji: '😊', color: 'hover:bg-green-100 border-green-200' },
                { label: 'Okay' as Mood, emoji: '😐', color: 'hover:bg-yellow-100 border-yellow-200' },
                { label: 'Not Good' as Mood, emoji: '😔', color: 'hover:bg-red-100 border-red-200' },
              ].map((item) => (
                <button
                  key={item.label}
                  onClick={() => handleMoodSelect(item.label)}
                  className={`flex flex-col items-center gap-3 md:gap-4 p-6 md:p-8 rounded-2xl border-2 transition-all duration-300 group ${item.color}`}
                >
                  <span className="text-5xl md:text-6xl group-hover:scale-125 transition-transform duration-300">{item.emoji}</span>
                  <span className="font-bold text-lg md:text-xl text-secondary">{item.label}</span>
                </button>
              ))}
            </CardContent>
          </Card>
        )}

        {step === 2 && (
          <Card className="border-none shadow-2xl animate-in slide-in-from-right duration-500 bg-white/80 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="text-xl md:text-2xl text-secondary">Share your thoughts...</CardTitle>
              <CardDescription>
                {mood === 'Great' ? "That's wonderful! What made your day special?" : 
                 mood === 'Okay' ? "A bit of a mixed day? Tell us what's on your mind." :
                 "We're sorry to hear that. What's been the most difficult part of today?"}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Textarea
                placeholder="Type your reflection here. Your counselor will review this to help prioritize support sessions."
                className="min-h-[150px] md:min-h-[200px] text-base md:text-lg p-4 md:p-6 rounded-xl bg-muted/20"
                value={response}
                onChange={(e) => setResponse(e.target.value)}
              />
            </CardContent>
            <CardFooter className="flex justify-between">
              <Button variant="ghost" onClick={() => setStep(1)}>Back</Button>
              <Button 
                onClick={handleSubmit} 
                disabled={!response || loading}
                className="px-6 md:px-8 shadow-lg transition-transform hover:scale-105"
              >
                {loading ? <Loader2 className="animate-spin mr-2" /> : <Sparkles className="mr-2 h-4 w-4" />}
                Analyze & Finish
              </Button>
            </CardFooter>
          </Card>
        )}

        {step === 3 && insight && (
          <Card className="border-none shadow-2xl animate-in zoom-in duration-700 bg-white/80 backdrop-blur-sm">
            <CardHeader className="text-center">
              <CheckCircle2 className="h-10 w-10 md:h-12 md:w-12 text-primary mx-auto mb-2" />
              <CardTitle className="text-xl md:text-2xl text-secondary">Insights Generated</CardTitle>
              <CardDescription>Your counselor has received your report. Here's a quick AI breakdown for you.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6 px-4 md:px-8">
              <div className="bg-primary/10 p-4 md:p-6 rounded-xl italic text-secondary leading-relaxed text-center font-medium border border-primary/20">
                 "{insight.reflection}"
              </div>

              <div className="grid gap-4 md:grid-cols-3">
                <div className="space-y-2 p-4 bg-muted/50 rounded-lg border border-primary/10 transition-colors hover:bg-muted/80">
                  <div className="flex items-center gap-2 text-primary font-bold">
                    <Zap className="h-4 w-4" /> Biological
                  </div>
                  <p className="text-xs text-secondary/80 leading-relaxed">{insight.biologicalFactors}</p>
                </div>

                <div className="space-y-2 p-4 bg-muted/50 rounded-lg border border-primary/10 transition-colors hover:bg-muted/80">
                  <div className="flex items-center gap-2 text-primary font-bold">
                    <Brain className="h-4 w-4" /> Cognitive
                  </div>
                  <p className="text-xs text-secondary/80 leading-relaxed">{insight.cognitivePatterns}</p>
                </div>

                <div className="space-y-2 p-4 bg-muted/50 rounded-lg border border-primary/10 transition-colors hover:bg-muted/80">
                  <div className="flex items-center gap-2 text-primary font-bold">
                    <Globe className="h-4 w-4" /> Environmental
                  </div>
                  <p className="text-xs text-secondary/80 leading-relaxed">{insight.environmentalTriggers}</p>
                </div>
              </div>

               <p className="text-center text-[10px] text-muted-foreground mt-4 italic">This report is shared with your counselor to prioritize your care.</p>
            </CardContent>
            <CardFooter className="flex justify-center p-6 md:p-8">
              <Button onClick={handleFinish} size="lg" className="px-10 md:px-12 gap-2 shadow-xl hover:scale-105 transition-transform">
                Go to Dashboard <ArrowRight className="h-4 w-4" />
              </Button>
            </CardFooter>
          </Card>
        )}

        {step === 4 && (
          <Card className="border-destructive shadow-2xl animate-in zoom-in duration-700 bg-destructive/5">
            <CardHeader className="text-center">
              <AlertTriangle className="h-12 w-12 md:h-16 md:w-16 text-destructive mx-auto mb-4" />
              <CardTitle className="text-2xl md:text-3xl font-bold text-destructive">Urgent Care Required</CardTitle>
              <CardDescription className="text-base md:text-lg">Based on your responses, we've flagged this for immediate counselor review. Please use the resources below right now.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6 p-4 md:p-8">
              <div className="bg-white p-4 md:p-6 rounded-xl border-2 border-destructive/20 space-y-4">
                <h3 className="font-bold text-lg md:text-xl text-secondary">Immediate Help</h3>
                <div className="flex items-center gap-4 p-4 bg-secondary/5 rounded-lg border border-secondary/10">
                  <PhoneCall className="h-6 w-6 text-primary" />
                  <div>
                    <p className="font-bold text-sm md:text-base">National Mental Health Hotline</p>
                    <p className="text-xl md:text-2xl text-primary font-mono font-bold tracking-tighter">1553</p>
                  </div>
                </div>
              </div>
              <p className="text-center text-muted-foreground italic text-sm">You are not alone. A counselor will reach out to you as a priority.</p>
            </CardContent>
            <CardFooter className="flex flex-col gap-4 p-6 md:p-8">
               <Button onClick={() => router.push('/appointments')} size="lg" className="w-full shadow-lg">
                Book Crisis In-Person Session
              </Button>
              <Button variant="outline" onClick={handleFinish} className="w-full">
                View Dashboard
              </Button>
            </CardFooter>
          </Card>
        )}
      </div>
    </div>
  );
}
