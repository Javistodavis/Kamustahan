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
import { useAuth } from '@/hooks/use-auth';

type Mood = 'Great' | 'Okay' | 'Not Good';

export default function CheckInPage() {
  const { user, geminiApiKey } = useAuth();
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
        studentId: user?.id || 's1', 
        mood, 
        questionnaireResponses: questions,
        apiKey: geminiApiKey || undefined
      });

      if (priorityRes.isCrisis) {
        setIsCrisis(true);
        setStep(4);
        return;
      }

      const insightRes = await generateStudentInsights({ 
        mood, 
        questionnaireResponses: questions,
        apiKey: geminiApiKey || undefined
      });

      db.addCheckIn({
        studentId: user?.id || 's1',
        studentName: user?.name || 'Student',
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
    const role = user?.role || 'student';
    router.push(`/dashboard/${role}`);
  };

  return (
    <div className="flex items-center justify-center min-h-full p-6 md:p-12 lg:p-16">
      <div className="w-full space-y-8">
        {step < 4 && (
          <div className="flex justify-between items-center mb-8">
             <Progress value={(step / 3) * 100} className="h-2 w-full max-w-md" />
             <span className="text-sm font-medium text-secondary">Step {step} of 3</span>
          </div>
        )}

        {step === 1 && (
          <Card className="border-none shadow-2xl animate-in slide-in-from-bottom duration-500 bg-white/80 backdrop-blur-sm">
            <CardHeader className="text-center">
              <Heart className="h-16 w-16 text-primary fill-primary mx-auto mb-6" />
              <CardTitle className="text-3xl md:text-5xl font-bold text-secondary">Kamustahan: How are you?</CardTitle>
              <CardDescription className="text-lg md:text-2xl mt-4">Your reflection helps us understand how to support you better.</CardDescription>
            </CardHeader>
            <CardContent className="grid grid-cols-1 md:grid-cols-3 gap-8 p-10 md:p-16">
              {[
                { label: 'Great' as Mood, emoji: '😊', color: 'hover:bg-green-100 border-green-200' },
                { label: 'Okay' as Mood, emoji: '😐', color: 'hover:bg-yellow-100 border-yellow-200' },
                { label: 'Not Good' as Mood, emoji: '😔', color: 'hover:bg-red-100 border-red-200' },
              ].map((item) => (
                <button
                  key={item.label}
                  onClick={() => handleMoodSelect(item.label)}
                  className={`flex flex-col items-center gap-6 p-10 md:p-16 rounded-3xl border-2 transition-all duration-300 group ${item.color}`}
                >
                  <span className="text-7xl md:text-9xl group-hover:scale-125 transition-transform duration-300">{item.emoji}</span>
                  <span className="font-bold text-2xl md:text-3xl text-secondary">{item.label}</span>
                </button>
              ))}
            </CardContent>
          </Card>
        )}

        {step === 2 && (
          <Card className="border-none shadow-2xl animate-in slide-in-from-right duration-500 bg-white/80 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="text-2xl md:text-4xl text-secondary">Share your thoughts...</CardTitle>
              <CardDescription className="text-lg md:text-xl mt-2">
                {mood === 'Great' ? "That's wonderful! What made your day special?" : 
                 mood === 'Okay' ? "A bit of a mixed day? Tell us what's on your mind." :
                 "We're sorry to hear that. What's been the most difficult part of today?"}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Textarea
                placeholder="Type your reflection here. Your counselor will review this to help prioritize support sessions."
                className="min-h-[300px] md:min-h-[400px] text-xl md:text-2xl p-8 md:p-10 rounded-2xl bg-muted/20"
                value={response}
                onChange={(e) => setResponse(e.target.value)}
              />
            </CardContent>
            <CardFooter className="flex justify-between p-10">
              <Button variant="ghost" size="lg" onClick={() => setStep(1)} className="text-lg">Back</Button>
              <Button 
                onClick={handleSubmit} 
                disabled={!response || loading}
                size="lg"
                className="px-10 md:px-16 py-8 text-xl shadow-lg transition-transform hover:scale-105"
              >
                {loading ? <Loader2 className="animate-spin mr-2" /> : <Sparkles className="mr-2 h-6 w-6" />}
                Analyze & Finish
              </Button>
            </CardFooter>
          </Card>
        )}

        {step === 3 && insight && (
          <Card className="border-none shadow-2xl animate-in zoom-in duration-700 bg-white/80 backdrop-blur-sm">
            <CardHeader className="text-center">
              <CheckCircle2 className="h-16 w-16 text-primary mx-auto mb-4" />
              <CardTitle className="text-3xl md:text-5xl font-bold text-secondary">Insights Generated</CardTitle>
              <CardDescription className="text-xl">Your counselor has received your report. Here's a quick AI breakdown for you.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-12 px-10 md:px-20 py-10">
              <div className="bg-primary/10 p-10 rounded-3xl italic text-secondary leading-relaxed text-center text-2xl md:text-3xl font-medium border border-primary/20 shadow-inner">
                 "{insight.reflection}"
              </div>

              <div className="grid gap-8 md:grid-cols-3">
                <div className="space-y-4 p-8 bg-white/60 rounded-2xl border border-primary/10 shadow-sm transition-all hover:shadow-md">
                  <div className="flex items-center gap-3 text-primary font-bold text-xl">
                    <Zap className="h-6 w-6" /> Biological
                  </div>
                  <p className="text-base md:text-lg text-secondary/80 leading-relaxed">{insight.biologicalFactors}</p>
                </div>

                <div className="space-y-4 p-8 bg-white/60 rounded-2xl border border-primary/10 shadow-sm transition-all hover:shadow-md">
                  <div className="flex items-center gap-3 text-primary font-bold text-xl">
                    <Brain className="h-6 w-6" /> Cognitive
                  </div>
                  <p className="text-base md:text-lg text-secondary/80 leading-relaxed">{insight.cognitivePatterns}</p>
                </div>

                <div className="space-y-4 p-8 bg-white/60 rounded-2xl border border-primary/10 shadow-sm transition-all hover:shadow-md">
                  <div className="flex items-center gap-3 text-primary font-bold text-xl">
                    <Globe className="h-6 w-6" /> Environmental
                  </div>
                  <p className="text-base md:text-lg text-secondary/80 leading-relaxed">{insight.environmentalTriggers}</p>
                </div>
              </div>

               <p className="text-center text-sm text-muted-foreground mt-8 italic">This report is shared with your counselor to prioritize your care.</p>
            </CardContent>
            <CardFooter className="flex justify-center p-12 md:p-16">
              <Button onClick={handleFinish} size="lg" className="px-16 md:px-24 py-10 text-2xl gap-4 shadow-2xl hover:scale-105 transition-transform">
                Go to Dashboard <ArrowRight className="h-8 w-8" />
              </Button>
            </CardFooter>
          </Card>
        )}

        {step === 4 && (
          <Card className="border-destructive shadow-2xl animate-in zoom-in duration-700 bg-destructive/5">
            <CardHeader className="text-center">
              <AlertTriangle className="h-20 w-20 text-destructive mx-auto mb-6" />
              <CardTitle className="text-4xl md:text-6xl font-bold text-destructive">Urgent Care Required</CardTitle>
              <CardDescription className="text-xl md:text-2xl mt-4">Based on your responses, we've flagged this for immediate counselor review. Please use the resources below right now.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-12 p-10 md:p-20">
              <div className="bg-white p-10 rounded-3xl border-4 border-destructive/20 space-y-8 shadow-xl">
                <h3 className="font-bold text-3xl text-secondary">Immediate Help</h3>
                <div className="flex items-center gap-8 p-8 bg-secondary/5 rounded-2xl border border-secondary/10">
                  <PhoneCall className="h-12 w-12 text-primary" />
                  <div>
                    <p className="font-bold text-xl md:text-2xl">National Mental Health Hotline</p>
                    <p className="text-4xl md:text-6xl text-primary font-mono font-bold tracking-tighter mt-2">1553</p>
                  </div>
                </div>
              </div>
              <p className="text-center text-muted-foreground italic text-xl">You are not alone. A counselor will reach out to you as a priority.</p>
            </CardContent>
            <CardFooter className="flex flex-col gap-6 p-12 md:p-16">
               <Button onClick={() => router.push('/appointments')} size="lg" className="w-full h-20 text-2xl shadow-xl">
                Book Crisis In-Person Session
              </Button>
              <Button variant="outline" onClick={handleFinish} className="w-full h-16 text-xl">
                View Dashboard
              </Button>
            </CardFooter>
          </Card>
        )}
      </div>
    </div>
  );
}
