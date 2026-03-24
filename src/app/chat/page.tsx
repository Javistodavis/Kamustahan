"use client"

import { useState, useEffect, useRef } from 'react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { MessageSquareText, Send, Sparkles, Loader2, Info, User, Bot, RefreshCcw } from 'lucide-react';
import { chatSupport } from '@/ai/flows/ai-chat-support-flow';
import { db } from '@/lib/db';
import { cn } from '@/lib/utils';
import { useAuth } from '@/hooks/use-auth';

type Message = {
  role: 'user' | 'model';
  content: string;
};

export default function ChatPage() {
  const { user } = useAuth();
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom on new messages
  useEffect(() => {
    const scrollContainer = document.querySelector('[data-radix-scroll-area-viewport]');
    if (scrollContainer) {
      scrollContainer.scrollTop = scrollContainer.scrollHeight;
    }
  }, [messages, loading]);

  const handleSend = async () => {
    if (!input.trim() || loading) return;

    const userMessage = input.trim();
    setInput('');
    setMessages(prev => [...prev, { role: 'user', content: userMessage }]);
    setLoading(true);

    try {
      const studentId = user?.id || 's1';
      const checkIns = db.getStudentCheckIns(studentId);
      const appointments = db.getStudentAppointments(studentId);

      const studentContext = {
        problems: checkIns.map(c => c.responses.map(r => r.answer).join(' ')).filter(Boolean),
        schedule: appointments.map(a => `${a.status}: ${a.counselorName} on ${a.date} at ${a.time}`)
      };

      const result = await chatSupport({
        history: messages.map(m => ({ role: m.role, content: m.content })),
        message: userMessage,
        studentContext
      });

      setMessages(prev => [...prev, { role: 'model', content: result.response }]);
    } catch (error: any) {
      console.error("Chat Error:", error);
      setMessages(prev => [...prev, { 
        role: 'model', 
        content: "I'm having trouble connecting right now. This usually happens if the AI service is overloaded or the API key is missing. Please try again in a moment." 
      }]);
    } finally {
      setLoading(false);
    }
  };

  const clearChat = () => {
    setMessages([]);
  };

  return (
    <div className="flex flex-col h-full w-full animate-in fade-in duration-500 p-6 md:p-12 lg:p-16">
      <div className="mb-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl md:text-3xl font-bold text-secondary flex items-center gap-3">
            <MessageSquareText className="h-6 w-6 md:h-8 md:w-8 text-primary" /> AI Chat Support
          </h1>
          <p className="text-xs md:text-sm text-muted-foreground italic flex items-center gap-2">
            <span className="shrink-0"><Info className="h-3 w-3 md:h-4 md:w-4" /></span>
            Guided support based on your check-ins and schedule. Not clinical therapy.
          </p>
        </div>
        {messages.length > 0 && (
          <Button variant="outline" size="sm" onClick={clearChat} className="gap-2 text-xs h-8">
            <RefreshCcw className="h-3 w-3" /> Clear Chat
          </Button>
        )}
      </div>

      <Card className="flex-1 flex flex-col shadow-xl border-none bg-card/50 overflow-hidden relative">
        <CardContent className="flex-1 p-0 overflow-hidden">
          <ScrollArea className="h-full p-4 md:p-6" ref={scrollRef}>
            <div className="space-y-6 pb-4">
              {messages.length === 0 && (
                <div className="flex flex-col items-center justify-center min-h-[400px] text-center space-y-4 opacity-50">
                  <div className="p-4 md:p-6 bg-primary/20 rounded-full animate-pulse">
                    <Sparkles className="h-10 w-10 md:h-12 md:w-12 text-primary" />
                  </div>
                  <div className="space-y-2 max-w-sm">
                    <p className="font-bold text-secondary text-lg">Hello, {user?.name.split(' ')[0]}!</p>
                    <p className="text-sm text-muted-foreground">
                      I'm your AI companion. I can help you reflect on your recent check-ins, discuss stress patterns, or help you understand your upcoming counselor appointments.
                    </p>
                    <div className="pt-4 flex flex-wrap justify-center gap-2">
                      <Button variant="secondary" size="sm" className="text-[10px]" onClick={() => setInput("What patterns do you see in my check-ins?")}>
                        "What patterns do you see in my check-ins?"
                      </Button>
                      <Button variant="secondary" size="sm" className="text-[10px]" onClick={() => setInput("When is my next appointment?")}>
                        "When is my next appointment?"
                      </Button>
                    </div>
                  </div>
                </div>
              )}
              
              {messages.map((m, i) => (
                <div key={i} className={cn(
                  "flex gap-3 max-w-[90%] md:max-w-[85%] animate-in slide-in-from-bottom-2 duration-300",
                  m.role === 'user' ? "ml-auto flex-row-reverse" : "mr-auto"
                )}>
                  <div className={cn(
                    "w-8 h-8 md:w-10 md:h-10 rounded-full flex items-center justify-center shrink-0 shadow-sm",
                    m.role === 'user' ? "bg-secondary text-white" : "bg-primary text-white"
                  )}>
                    {m.role === 'user' ? <User className="h-4 w-4 md:h-5 md:w-5" /> : <Bot className="h-4 w-4 md:h-5 md:w-5" />}
                  </div>
                  <div className={cn(
                    "p-4 md:p-5 rounded-2xl text-xs md:text-sm leading-relaxed whitespace-pre-wrap",
                    m.role === 'user' 
                      ? "bg-secondary text-secondary-foreground rounded-tr-none shadow-md" 
                      : "bg-white border border-primary/10 text-secondary rounded-tl-none shadow-sm"
                  )}>
                    {m.content}
                  </div>
                </div>
              ))}
              
              {loading && (
                <div className="flex gap-3 mr-auto items-center animate-in fade-in duration-300">
                  <div className="w-8 h-8 md:w-10 md:h-10 rounded-full bg-primary flex items-center justify-center shadow-sm">
                    <Bot className="h-4 w-4 md:h-5 md:w-5 text-white" />
                  </div>
                  <div className="p-4 bg-white border border-primary/10 rounded-2xl rounded-tl-none shadow-sm flex items-center gap-2">
                    <Loader2 className="h-4 w-4 animate-spin text-primary" />
                    <span className="text-xs text-muted-foreground italic">Kamustahan AI is thinking...</span>
                  </div>
                </div>
              )}
            </div>
          </ScrollArea>
        </CardContent>
        
        <CardFooter className="p-4 bg-background/50 border-t backdrop-blur-sm">
          <form 
            onSubmit={(e) => { e.preventDefault(); handleSend(); }}
            className="flex w-full gap-3"
          >
            <Input 
              placeholder="Ask about your feelings, patterns, or schedule..." 
              value={input}
              onChange={(e) => setInput(e.target.value)}
              disabled={loading}
              className="bg-white border-primary/20 focus-visible:ring-primary h-12 md:h-14 text-sm md:text-base rounded-xl shadow-inner"
            />
            <Button 
              size="icon" 
              className="h-12 w-12 md:h-14 md:w-14 shrink-0 bg-primary hover:bg-primary/90 rounded-xl shadow-lg transition-all active:scale-95" 
              disabled={!input.trim() || loading}
            >
              <Send className="h-5 w-5 md:h-6 md:w-6" />
            </Button>
          </form>
        </CardFooter>
      </Card>
    </div>
  );
}
