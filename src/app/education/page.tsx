"use client"

import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { BookOpen, Brain, Sparkles, MessageCircle, Heart } from 'lucide-react';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';

export default function EducationHubPage() {
  const topics = [
    {
      title: "Understanding Stress",
      icon: <Brain className="h-6 w-6" />,
      content: "Stress is your body's response to challenges. While a little stress can be motivating, chronic stress can impact your health. Learning your triggers is the first step."
    },
    {
      title: "CBT Techniques",
      icon: <Sparkles className="h-6 w-6" />,
      content: "Cognitive Behavioral Therapy focuses on changing negative thought patterns. Try 'Catch it, Check it, Change it': Catch the thought, check if it's true, and change it to something more balanced."
    },
    {
      title: "Healthy Habits",
      icon: <Heart className="h-6 w-6" />,
      content: "Mental well-being is closely linked to physical health. Sleep, nutrition, and light movement are pillars of emotional resilience."
    }
  ];

  return (
    <div className="space-y-8 animate-in fade-in duration-500 p-6 md:p-12 lg:p-16">
      <div className="space-y-1">
        <h1 className="text-3xl font-bold text-secondary">Psychoeducation Hub</h1>
        <p className="text-muted-foreground">Learn about mental health concepts to better understand your experiences.</p>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        {topics.map((topic, i) => (
          <Card key={i} className="shadow-md border-none bg-primary/5">
            <CardHeader>
              <div className="p-2 bg-primary/20 w-fit rounded-lg text-primary mb-2">
                {topic.icon}
              </div>
              <CardTitle className="text-lg">{topic.title}</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm leading-relaxed text-secondary/80">
                {topic.content}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="space-y-4">
        <h2 className="text-2xl font-bold text-secondary flex items-center gap-2">
          <BookOpen className="h-6 w-6" /> Common Questions
        </h2>
        <Card className="shadow-md border-none p-4">
          <Accordion type="single" collapsible className="w-full">
            <AccordionItem value="item-1">
              <AccordionTrigger>Why do I feel unmotivated?</AccordionTrigger>
              <AccordionContent>
                Motivation often follows action, not the other way around. Burnout, lack of clear goals, or physical fatigue can also play a role. Try starting with a '2-minute task'.
              </AccordionContent>
            </AccordionItem>
            <AccordionItem value="item-2">
              <AccordionTrigger>How do I deal with overthinking?</AccordionTrigger>
              <AccordionContent>
                Overthinking is often a way our brain tries to 'control' the future. Grounding techniques (like 5-4-3-2-1) help bring you back to the present moment.
              </AccordionContent>
            </AccordionItem>
            <AccordionItem value="item-3">
              <AccordionTrigger>When should I see a counselor?</AccordionTrigger>
              <AccordionContent>
                You don't need to be in a crisis to see a counselor. If your emotions are interfering with your daily life, sleep, or studies for more than 2 weeks, it's a good time to reach out.
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </Card>
      </div>
    </div>
  );
}
