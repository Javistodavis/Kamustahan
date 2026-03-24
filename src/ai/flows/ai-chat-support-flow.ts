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

export async function chatSupport(input: ChatSupportInput) {
  try {
    return await chatSupportFlow(input);
  } catch (error: any) {
    console.error("Chat Support Flow Error (check your API key):", error);
    return { 
      response: "I'm currently in 'offline' mode because a valid Gemini API key hasn't been configured yet. Please add a valid GOOGLE_GENAI_API_KEY to your .env file to enable my full AI capabilities." 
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
        role: h.role as 'user' | 'model',
        content: [{ text: h.content }]
      }))
    });

    return { response: response.text };
  }
);
