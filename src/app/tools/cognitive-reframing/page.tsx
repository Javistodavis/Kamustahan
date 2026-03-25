"use client"

import { useState, useEffect } from 'react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Brain, Sparkles, Loader2, History, AlertCircle, ArrowRight, ShieldCheck, CheckCircle2 } from 'lucide-react';
import { cognitiveReframing, CognitiveReframingOutput } from '@/ai/flows/cognitive-reframing-flow';
import { db, CognitiveReframing as ReframingType } from '@/lib/db';
import { toast } from '@/hooks/use-toast';
import { Toaster } from '@/components/ui/toaster';
import { useAuth } from '@/hooks/use-auth';

export default function CognitiveReframingPage() {
  const { user, geminiApiKey } = useAuth();
  const [thought, setThought] = useState('');
  const [loading, setLoading] = useState(false);
  const [history, setHistory] = useState<ReframingType[]>([]);
  const [result, setResult] = useState<CognitiveReframingOutput | null>(null);

  useEffect(() => {
    const studentId = user?.id || 's1';
    setHistory(db.getCognitiveReframings(studentId));
  }, [user]);

  const handleSubmit = async () => {
    if (!thought.trim()) return;
    setLoading(true);

    try {
      const res = await cognitiveReframing({ 
        negativeThought: thought,
        apiKey: geminiApiKey || undefined
      });
      
      db.addCognitiveReframing({
        studentId: user?.id || 's1',
        timestamp: new Date(),
        originalThought: thought,
        distortionType: res.distortionType,
        evidenceAgainst: res.evidenceAgainst,
        balancedThought: res.balancedThought
      });

      setResult(res);
      setHistory(db.getCognitiveReframings(user?.id || 's1'));
      toast({
        title: "Thought Reframed",
        description: "We've analyzed your thought and suggested a balanced alternative.",
      });
    } catch (error) {
      console.error(error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Could not process your thought. Please try again.",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleClear = () => {
    setThought('');
    setResult(null);
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500 pb-20 p-6 md:p-12 lg:p-16">
      <Toaster />
      <div className="space-y-1">
        <h1 className="text-3xl font-bold text-secondary flex items-center gap-3">
          <Brain className="h-8 w-8 text-primary" /> Cognitive Reframing
        </h1>
        <p className="text-muted-foreground">Challenge unhelpful thinking patterns and build a more balanced perspective.</p>
      </div>

      <div className="grid gap-8 lg:grid-cols-5">
        <div className="lg:col-span-2 space-y-6">
          <Card className="shadow-lg">
            <CardHeader>
              <CardTitle>Identify a Negative Thought</CardTitle>
              <CardDescription>What is something you're telling yourself that feels heavy or distressing?</CardDescription>
            </CardHeader>
            <CardContent>
              <Textarea 
                placeholder="Ex: 'I'm going to fail my exam and my whole career is over.' or 'Nobody likes me because I was quiet today.'"
                className="min-h-[150px] text-base"
                value={thought}
                onChange={(e) => setThought(e.target.value)}
              />
            </CardContent>
            <CardFooter className="flex gap-2">
              <Button 
                variant="ghost" 
                onClick={handleClear}
                disabled={loading}
              >
                Clear
              </Button>
              <Button 
                onClick={handleSubmit} 
                disabled={!thought.trim() || loading}
                className="flex-1 gap-2"
              >
                {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
                Analyze Thought
              </Button>
            </CardFooter>
          </Card>

          <div className="space-y-4">
            <h2 className="text-xl font-bold text-secondary flex items-center gap-2">
              <History className="h-5 w-5" /> Past Reframes
            </h2>
            <div className="space-y-3">
              {history.map(item => (
                <Card 
                  key={item.id} 
                  className="shadow-sm cursor-pointer hover:bg-accent/5 transition-colors"
                  onClick={() => setResult({
                    distortionType: item.distortionType,
                    explanation: "Previously reframed thought.",
                    evidenceAgainst: item.evidenceAgainst,
                    balancedThought: item.balancedThought
                  })}
                >
                  <CardContent className="p-4">
                    <p className="text-sm font-medium text-secondary line-clamp-1 italic">"{item.originalThought}"</p>
                    <div className="flex justify-between items-center mt-2">
                      <span className="text-[10px] bg-primary/10 text-primary px-2 py-0.5 rounded-full font-bold">{item.distortionType}</span>
                      <span className="text-[10px] text-muted-foreground">{item.timestamp.toLocaleDateString()}</span>
                    </div>
                  </CardContent>
                </Card>
              ))}
              {history.length === 0 && (
                <div className="text-center py-8 text-muted-foreground border-2 border-dashed rounded-xl">
                  No reframed thoughts yet.
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="lg:col-span-3">
          {result ? (
            <Card className="shadow-xl border-primary/20 bg-primary/5 h-full animate-in zoom-in duration-300">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-primary">
                  <ShieldCheck className="h-6 w-6" /> Balanced Perspective
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-8">
                <section className="space-y-2">
                  <h3 className="font-bold text-secondary flex items-center gap-2 text-sm uppercase tracking-wider">
                    <AlertCircle className="h-4 w-4 text-orange-500" /> Cognitive Distortion
                  </h3>
                  <div className="p-4 bg-white rounded-lg border shadow-sm">
                    <p className="font-bold text-secondary text-lg mb-1">{result.distortionType}</p>
                    <p className="text-sm text-secondary/70 leading-relaxed">{result.explanation}</p>
                  </div>
                </section>

                <section className="space-y-2">
                  <h3 className="font-bold text-secondary flex items-center gap-2 text-sm uppercase tracking-wider">
                    <ShieldCheck className="h-4 w-4 text-primary" /> The Evidence
                  </h3>
                  <div className="p-4 bg-white rounded-lg border shadow-sm text-sm leading-relaxed text-secondary/80">
                    {result.evidenceAgainst}
                  </div>
                </section>

                <section className="space-y-4">
                  <h3 className="font-bold text-secondary flex items-center gap-2 text-sm uppercase tracking-wider">
                    <CheckCircle2 className="h-4 w-4 text-primary" /> New Balanced Thought
                  </h3>
                  <div className="p-6 bg-primary text-primary-foreground rounded-2xl shadow-xl font-medium text-lg italic text-center relative overflow-hidden">
                    <Sparkles className="absolute top-2 right-2 h-8 w-8 opacity-20" />
                    "{result.balancedThought}"
                  </div>
                  <p className="text-center text-[10px] text-muted-foreground italic">Repeat this balanced thought to yourself whenever the negative one arises.</p>
                </section>
              </CardContent>
              <CardFooter>
                <Button variant="outline" className="w-full" onClick={handleClear}>Start New Session</Button>
              </CardFooter>
            </Card>
          ) : (
            <div className="h-full flex flex-col items-center justify-center text-center p-12 border-2 border-dashed rounded-3xl opacity-50 bg-muted/20">
              <Brain className="h-16 w-16 mb-4 text-muted-foreground" />
              <h3 className="text-xl font-bold text-secondary">Ready to challenge a thought?</h3>
              <p className="text-muted-foreground max-w-sm">
                Enter a negative or distressing thought on the left. We'll help you identify cognitive distortions and build a healthier perspective.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
