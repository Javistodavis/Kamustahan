"use client"

import { useState } from 'react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Key, ShieldCheck, Sparkles, ExternalLink, AlertCircle, CheckCircle2 } from 'lucide-react';
import { useAuth } from '@/hooks/use-auth';
import { toast } from '@/hooks/use-toast';
import { Toaster } from '@/components/ui/toaster';

export default function SettingsPage() {
  const { geminiApiKey, setGeminiApiKey } = useAuth();
  const [apiKey, setApiKeyInput] = useState(geminiApiKey || '');
  const [isSaved, setIsSaved] = useState(false);

  const handleSave = () => {
    if (!apiKey.trim()) {
      setGeminiApiKey(null);
      toast({
        title: "API Key Removed",
        description: "The app will now use default settings.",
      });
    } else {
      setGeminiApiKey(apiKey.trim());
      setIsSaved(true);
      toast({
        title: "Settings Saved",
        description: "Your Gemini API key is now active.",
      });
      setTimeout(() => setIsSaved(false), 3000);
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500 p-6 md:p-12 lg:p-16 max-w-4xl mx-auto">
      <Toaster />
      <div className="space-y-1">
        <h1 className="text-3xl font-bold text-secondary flex items-center gap-3">
          <Key className="h-8 w-8 text-primary" /> AI Settings
        </h1>
        <p className="text-muted-foreground">Configure your Generative AI preferences and API access.</p>
      </div>

      <Card className="shadow-2xl border-none overflow-hidden bg-white/50 backdrop-blur-sm">
        <CardHeader className="bg-primary/5 border-b">
          <CardTitle className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-primary" /> Gemini API Configuration
          </CardTitle>
          <CardDescription>
            Input your own Gemini API key to enable high-quality AI reflections and chat.
          </CardDescription>
        </CardHeader>
        <CardContent className="p-8 space-y-6">
          <div className="bg-muted/30 p-4 rounded-xl border border-dashed flex gap-3">
            <AlertCircle className="h-5 w-5 text-muted-foreground shrink-0 mt-0.5" />
            <div className="text-sm space-y-2">
              <p className="font-bold text-secondary">Why provide my own key?</p>
              <p className="text-muted-foreground leading-relaxed">
                By using your own Google Gemini API key, you ensure the fastest response times and avoid shared limits. 
                Your key is stored <strong>locally in your browser</strong> and is never sent to our database.
              </p>
              <a 
                href="https://aistudio.google.com/app/apikey" 
                target="_blank" 
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-primary hover:underline font-bold"
              >
                Get a free key from Google AI Studio <ExternalLink className="h-3 w-3" />
              </a>
            </div>
          </div>

          <div className="space-y-3">
            <Label htmlFor="apiKey" className="text-lg font-bold text-secondary">Your API Key</Label>
            <div className="relative">
              <Input 
                id="apiKey"
                type="password"
                placeholder="Paste your API key here (starts with AIza...)"
                value={apiKey}
                onChange={(e) => setApiKeyInput(e.target.value)}
                className="h-14 bg-white border-primary/20 focus-visible:ring-primary pr-12 rounded-xl shadow-inner"
              />
              <Key className="absolute right-4 top-4 h-6 w-6 text-muted-foreground/50" />
            </div>
          </div>

          <div className="flex items-center gap-3 p-4 bg-primary/10 rounded-xl border border-primary/20">
            <ShieldCheck className="h-6 w-6 text-primary" />
            <p className="text-sm text-secondary">
              <strong>Privacy Check:</strong> Your API key is encrypted and stored in your browser's local storage.
            </p>
          </div>
        </CardContent>
        <CardFooter className="p-8 bg-muted/20 border-t flex justify-between items-center">
          <p className="text-xs text-muted-foreground italic">
            Leave blank and save to remove the custom key.
          </p>
          <Button 
            onClick={handleSave} 
            size="lg" 
            className="px-12 h-14 rounded-xl shadow-xl font-bold transition-all"
          >
            {isSaved ? <CheckCircle2 className="mr-2 h-5 w-5" /> : null}
            {isSaved ? "Saved!" : "Save Configuration"}
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}
