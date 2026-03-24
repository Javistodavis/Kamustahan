'use server';
/**
 * @fileOverview A Genkit flow for AI-powered chat support focused on student reflections and scheduling.
 *
 * - chatSupport - A function that processes user messages with student context.
 * - ChatSupportInput - The input type for the chatSupport function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const MessageSchema = z.object({
  role: z.enum(['user', 'model', 'system']),
  content: z.string(),
});

const ChatSupportInputSchema = z.object({
  history: z.array(MessageSchema).describe('The conversation history.'),
  message: z.string().describe('The new user message.'),
  studentContext: z.object({
    problems: z.array(z.string()).describe('Summary of personal problems from check-ins.'),
    schedule: z.array(z.string()).describe('List of upcoming appointments.'),
  }).describe('Context about the student derived from the database.'),
});

export type ChatSupportInput = z.infer<typeof ChatSupportInputSchema>;

const ChatSupportOutputSchema = z.object({
  response: z.string().describe('The AI response.'),
});

/**
 * A fallback function that simulates a supportive response if the AI service is unavailable.
 */
function simulateSupportiveResponse(input: ChatSupportInput): string {
  const { message, studentContext } = input;
  const msg = message.toLowerCase();
  
  // Basic context-aware pattern matching for the prototype
  if (msg.includes('schedule') || msg.includes('appointment') || msg.includes('when')) {
    if (studentContext.schedule.length > 0) {
      return `Looking at your schedule, I see you have: ${studentContext.schedule[0]}. It's good to keep track of these sessions! How are you feeling about your next appointment?`;
    }
    return "You don't have any appointments scheduled at the moment. Would you like to check the available slots with a counselor?";
  }
  
  if (msg.includes('pattern') || msg.includes('feel') || msg.includes('mood')) {
    if (studentContext.problems.length > 0) {
      return `Based on your recent check-ins, you've mentioned: "${studentContext.problems[0]}". It sounds like you've been carrying a lot lately. Remember, it's okay to take things one step at a time. I'm an AI, but your counselor is also here to help you navigate these patterns.`;
    }
    return "I don't see many patterns yet since we're just getting started. Your daily check-ins will help us understand your journey better. How are you feeling right now?";
  }

  return "I'm here to listen and help you reflect. You mentioned your current situation, and while I'm currently in a simulated mode (as no Gemini API key is active), I want to remind you that your well-being matters. Is there something specific about your day or your check-ins you'd like to dive into?";
}

export async function chatSupport(input: ChatSupportInput) {
  try {
    // We add a timeout safety net for the server action
    const result = await Promise.race([
      chatSupportFlow(input),
      new Promise((_, reject) => setTimeout(() => reject(new Error('AI Request Timeout')), 20000))
    ]) as { response: string };
    
    return result;
  } catch (error: any) {
    console.warn("Chat Support Flow using Fallback Simulator:", error.message);
    
    // If it's an API Key or Auth error, provide a high-quality simulated response
    if (error.message?.includes('API key') || error.message?.includes('INVALID_ARGUMENT') || error.message?.includes('Timeout')) {
      // Artificial delay to simulate "thinking"
      await new Promise(resolve => setTimeout(resolve, 1500));
      return { 
        response: simulateSupportiveResponse(input) 
      };
    }
    
    return { 
      response: "I'm having a bit of trouble thinking right now. Could you try sending that again?"
    };
  }
}

const chatSupportFlow = ai.defineFlow(
  {
    name: 'chatSupportFlow',
    inputSchema: ChatSupportInputSchema,
    outputSchema: ChatSupportOutputSchema,
  },
  async (input) => {
    const { history, message, studentContext } = input;

    const response = await ai.generate({
      model: 'googleai/gemini-1.5-flash',
      system: `You are the Kamustahan AI Assistant, a supportive and guided (non-clinical) companion for students. 
      Your goal is to help students reflect on their personal problems and understand their schedule.

      GUIDELINES:
      1. Use the provided context about personal problems and schedules to give personalized reflections.
      2. If a user asks general well-being questions, you may provide supportive, evidence-based answers.
      3. Always include a disclaimer that you are an AI and not a licensed professional.
      4. Maintain a warm, empathetic, and encouraging tone.
      5. Do not provide clinical diagnoses. Use CBT-style reframing or grounding techniques when appropriate.

      STUDENT CONTEXT:
      - Personal Problems (from check-ins): 
        ${studentContext.problems.length > 0 ? studentContext.problems.join('; ') : 'No problems shared yet.'}
      - Upcoming Schedule:
        ${studentContext.schedule.length > 0 ? studentContext.schedule.join('; ') : 'No upcoming appointments.'}
      `,
      prompt: message,
      messages: history.map(h => ({
        role: h.role === 'user' ? 'user' : 'model',
        content: [{ text: h.content }]
      }))
    });

    return { response: response.text };
  }
);
