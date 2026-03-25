'use server';
/**
 * @fileOverview A Genkit flow for AI-powered chat support focused on student reflections and scheduling.
 */

import { getAi } from '@/ai/genkit';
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
  apiKey: z.string().optional().describe('Optional Gemini API Key provided by the user.'),
});

export type ChatSupportInput = z.infer<typeof ChatSupportInputSchema>;

export async function chatSupport(input: ChatSupportInput) {
  try {
    const { history, message, studentContext, apiKey } = input;
    const ai = getAi(apiKey);

    const response = await ai.generate({
      model: 'googleai/gemini-1.5-flash',
      config: {
        safetySettings: [
          { category: 'HARM_CATEGORY_HATE_SPEECH', threshold: 'BLOCK_NONE' },
          { category: 'HARM_CATEGORY_DANGEROUS_CONTENT', threshold: 'BLOCK_NONE' },
          { category: 'HARM_CATEGORY_HARASSMENT', threshold: 'BLOCK_NONE' },
          { category: 'HARM_CATEGORY_SEXUALLY_EXPLICIT', threshold: 'BLOCK_NONE' },
        ]
      },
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

    if (!response.text) {
      throw new Error("AI returned an empty response.");
    }

    return { response: response.text };
  } catch (error: any) {
    console.error("Chat Support Flow Error:", error);
    
    // Check for common API key issues
    if (error.message?.includes('API_KEY_INVALID') || error.message?.includes('403')) {
      return { response: "It seems there's an issue with your Gemini API key. Please check your settings." };
    }

    return { 
      response: "I'm having a bit of trouble thinking right now. Please ensure your API key is correct and try again."
    };
  }
}
