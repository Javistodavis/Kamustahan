"use client"

import { useState, useEffect } from 'react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Heart, MessageCircle, Sparkles, Loader2, History, AlertCircle, ArrowRight } from 'lucide-react';
import { analyzeRelationshipConflict, AnalyzeRelationshipConflictOutput } from '@/ai/flows/analyze-relationship-conflict-flow';
import { db, RelationshipAnalysis } from '@/lib/db';
import { toast } from '@/hooks/use-toast';
import { Toaster } from '@/components/ui/toaster';
import { useAuth } from '@/hooks/use-auth';

export default function RelationshipToolPage() {
  const { user, geminiApiKey } = useAuth();
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);
  const [analyses, setAnalyses] = useState<RelationshipAnalysis[]>([]);
  const [currentAnalysis, setCurrentAnalysis] = useState<AnalyzeRelationshipConflictOutput | null>(null);

  useEffect(() => {
    const studentId = user?.id || 's1';
    setAnalyses(db.getRelationshipAnalyses(studentId));
  }, [user]);

  const handleSubmit = async () => {
    if (!description) return;
    setLoading(true);

    try {
      const result = await analyzeRelationshipConflict({ 
        conflictDescription: description,
        apiKey: geminiApiKey || undefined
      });
      
      db.addRelationshipAnalysis({
        studentId: user?.id || 's1',
        timestamp: new Date(),
        conflictDescription: description,
        analysis: result
      });

      setCurrentAnalysis(result);
      setAnalyses(db.getRelationshipAnalyses(user?.id || 's1'));
      setDescription('');
      toast({
        title: "Analysis Complete",
        description: "We've generated some insights for your interaction.",
      });
    } catch (error) {
      console.error(error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Could not analyze the conflict. Please try again.",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500 pb-20 p-6 md:p-12 lg:p-16">
      <Toaster />
      <div className="space-y-1">
        <h1 className="text-3xl font-bold text-secondary flex items-center gap-3">
          <Heart className="h-8 w-8 text-primary" /> Relationship Insights
        </h1>
        <p className="text-muted-foreground">Analyze difficult interactions to understand yourself and others better.</p>
      </div>

      <div className="grid gap-8 lg:grid-cols-5">
        <div className="lg:col-span-2 space-y-6">
          <Card className="shadow-lg">
            <CardHeader>
              <CardTitle>Describe a Conflict</CardTitle>
              <CardDescription>What happened? What was said? How did it make you feel?</CardDescription>
            </CardHeader>
            <CardContent>
              <Textarea 
                placeholder="Ex: I got into an argument with my groupmate because they didn't finish their part of the project on time..."
                className="min-h-[200px] text-base"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </CardContent>
            <CardFooter>
              <Button 
                onClick={handleSubmit} 
                disabled={!description || loading}
                className="w-full gap-2"
              >
                {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
                Analyze Interaction
              </Button>
            </CardFooter>
          </Card>

          <div className="space-y-4">
            <h2 className="text-xl font-bold text-secondary flex items-center gap-2">
              <History className="h-5 w-5" /> Recent History
            </h2>
            <div className="space-y-3">
              {analyses.map(item => (
                <Card 
                  key={item.id} 
                  className="shadow-sm cursor-pointer hover:bg-accent/5 transition-colors"
                  onClick={() => setCurrentAnalysis(item.analysis)}
                >
                  <CardContent className="p-4">
                    <p className="text-sm font-medium text-secondary line-clamp-2">"{item.conflictDescription}"</p>
                    <p className="text-xs text-muted-foreground mt-2">{item.timestamp.toLocaleDateString()}</p>
                  </CardContent>
                </Card>
              ))}
              {analyses.length === 0 && (
                <div className="text-center py-8 text-muted-foreground border-2 border-dashed rounded-xl">
                  No analyses yet. Describe your first conflict.
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="lg:col-span-3">
          {currentAnalysis ? (
            <Card className="shadow-xl border-primary/20 bg-primary/5 h-full">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-primary">
                  <MessageCircle className="h-6 w-6" /> Insights & Tips
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-8">
                <section className="space-y-2">
                  <h3 className="font-bold text-secondary flex items-center gap-2">
                    <AlertCircle className="h-4 w-4" /> What Went Wrong
                  </h3>
                  <div className="p-4 bg-white rounded-lg border text-sm leading-relaxed text-secondary/80">
                    {currentAnalysis.whatWentWrong}
                  </div>
                </section>

                <section className="space-y-2">
                  <h3 className="font-bold text-secondary flex items-center gap-2">
                    <Sparkles className="h-4 w-4" /> Communication Tips
                  </h3>
                  <div className="grid gap-3">
                    {currentAnalysis.communicationTips.map((tip, i) => (
                      <div key={i} className="flex gap-3 p-3 bg-white rounded-lg border text-sm">
                        <div className="w-6 h-6 rounded-full bg-primary/20 flex items-center justify-center text-primary font-bold shrink-0">{i+1}</div>
                        <p>{tip}</p>
                      </div>
                    ))}
                  </div>
                </section>

                <section className="space-y-2">
                  <h3 className="font-bold text-secondary flex items-center gap-2">
                    <History className="h-4 w-4" /> Attachment Perspective
                  </h3>
                  <div className="p-4 bg-white rounded-lg border text-sm italic text-secondary/80">
                    {currentAnalysis.attachmentPerspective}
                  </div>
                </section>
              </CardContent>
            </Card>
          ) : (
            <div className="h-full flex flex-col items-center justify-center text-center p-12 border-2 border-dashed rounded-3xl opacity-50">
              <MessageCircle className="h-16 w-16 mb-4 text-muted-foreground" />
              <h3 className="text-xl font-bold text-secondary">Awaiting Analysis</h3>
              <p className="text-muted-foreground max-w-sm">
                Describe a conflict on the left to get AI-powered communication tips and psychological insights.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
