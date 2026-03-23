"use client"

import { useState, useEffect, useRef } from 'react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { MessageSquareText, Send, Sparkles, Loader2, Info, User, Bot } from 'lucide-react';
import { chatSupport } from '@/ai/flows/ai-chat-support-flow';
import { db } from '@/lib/db';
import { cn } from '@/lib/utils';

type Message = {
  role: 'user' | 'model';
  content: string;
};

export default function ChatPage() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || loading) return;

    const userMessage = input.trim();
    setInput('');
    setMessages(prev => [...prev, { role: 'user', content: userMessage }]);
    setLoading(true);

    try {
      const studentId = localStorage.getItem('userId') || 's1';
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
    } catch (error) {
      console.error(error);
      setMessages(prev => [...prev, { role: 'model', content: "I'm sorry, I'm having trouble connecting right now. Please try again later." }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-10rem)] lg:h-[calc(100vh-4rem)] max-w-4xl mx-auto p-4 animate-in fade-in duration-500">
      <div className="mb-4 space-y-1">
        <h1 className="text-2xl md:text-3xl font-bold text-secondary flex items-center gap-3">
          <MessageSquareText className="h-6 w-6 md:h-8 md:w-8 text-primary" /> AI Chat Support
        </h1>
        <p className="text-xs md:text-sm text-muted-foreground italic flex items-center gap-2">
          <Info className="h-3 w-3 md:h-4 md:w-4" /> 
          Guided support based on your check-ins and schedule. Not clinical therapy.
        </p>
      </div>

      <Card className="flex-1 flex flex-col shadow-xl border-none bg-card/50 overflow-hidden">
        <CardContent className="flex-1 p-0 overflow-hidden">
          <ScrollArea className="h-full p-4 md:p-6" ref={scrollRef}>
            <div className="space-y-6 pb-4">
              {messages.length === 0 && (
                <div className="flex flex-col items-center justify-center h-[200px] md:h-[300px] text-center space-y-4 opacity-50">
                  <div className="p-3 md:p-4 bg-primary/20 rounded-full">
                    <Sparkles className="h-8 w-8 md:h-10 md:w-10 text-primary" />
                  </div>
                  <div className="space-y-1 max-w-xs">
                    <p className="font-bold text-secondary text-sm md:text-base">Hello! How can I help you reflect today?</p>
                    <p className="text-[10px] md:text-sm text-muted-foreground">Ask me about your moods, stressors, or upcoming appointments.</p>
                  </div>
                </div>
              )}
              {messages.map((m, i) => (
                <div key={i} className={cn(
                  "flex gap-3 max-w-[90%] md:max-w-[85%] animate-in slide-in-from-bottom-2 duration-300",
                  m.role === 'user' ? "ml-auto flex-row-reverse" : "mr-auto"
                )}>
                  <div className={cn(
                    "w-6 h-6 md:w-8 md:h-8 rounded-full flex items-center justify-center shrink-0",
                    m.role === 'user' ? "bg-secondary text-white" : "bg-primary text-white"
                  )}>
                    {m.role === 'user' ? <User className="h-3 w-3 md:h-4 md:w-4" /> : <Bot className="h-3 w-3 md:h-4 md:w-4" />}
                  </div>
                  <div className={cn(
                    "p-3 md:p-4 rounded-2xl text-xs md:text-sm leading-relaxed",
                    m.role === 'user' 
                      ? "bg-secondary text-secondary-foreground rounded-tr-none shadow-md" 
                      : "bg-white border border-primary/10 text-secondary rounded-tl-none shadow-sm"
                  )}>
                    {m.content}
                  </div>
                </div>
              ))}
              {loading && (
                <div className="flex gap-3 mr-auto items-center">
                  <div className="w-6 h-6 md:w-8 md:h-8 rounded-full bg-primary flex items-center justify-center">
                    <Bot className="h-3 w-3 md:h-4 md:w-4 text-white" />
                  </div>
                  <div className="p-3 md:p-4 bg-white border border-primary/10 rounded-2xl rounded-tl-none shadow-sm">
                    <Loader2 className="h-3 w-3 md:h-4 md:w-4 animate-spin text-primary" />
                  </div>
                </div>
              )}
            </div>
          </ScrollArea>
        </CardContent>
        <CardFooter className="p-3 md:p-4 bg-background/50 border-t">
          <form 
            onSubmit={(e) => { e.preventDefault(); handleSend(); }}
            className="flex w-full gap-2"
          >
            <Input 
              placeholder="Ask about your feelings or schedule..." 
              value={input}
              onChange={(e) => setInput(e.target.value)}
              className="bg-white border-primary/20 focus-visible:ring-primary h-10 md:h-12 text-sm"
            />
            <Button size="icon" className="h-10 w-10 md:h-12 md:w-12 shrink-0 bg-primary hover:bg-primary/90" disabled={!input.trim() || loading}>
              <Send className="h-4 w-4 md:h-5 md:w-5" />
            </Button>
          </form>
        </CardFooter>
      </Card>
    </div>
  );
}
