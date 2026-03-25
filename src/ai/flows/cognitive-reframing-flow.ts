'use server';
/**
 * @fileOverview A Genkit flow for cognitive restructuring, helping students challenge negative thoughts.
 */

import { getAi } from '@/ai/genkit';
import { z } from 'genkit';

const CognitiveReframingInputSchema = z.object({
  negativeThought: z.string().describe('The negative thought the user is currently experiencing.'),
  apiKey: z.string().optional().describe('Optional user-provided Gemini API key.'),
});
export type CognitiveReframingInput = z.infer<typeof CognitiveReframingInputSchema>;

const CognitiveReframingOutputSchema = z.object({
  distortionType: z.string().describe('The type of cognitive distortion identified (e.g., Catastrophizing, All-or-Nothing Thinking).'),
  explanation: z.string().describe('An explanation of why this thought is distorted.'),
  evidenceAgainst: z.string().describe('A logical argument or evidence that challenges this thought.'),
  balancedThought: z.string().describe('A more realistic, balanced, and healthy way to phrase the thought.'),
});
export type CognitiveReframingOutput = z.infer<typeof CognitiveReframingOutputSchema>;

export async function cognitiveReframing(
  input: CognitiveReframingInput
): Promise<CognitiveReframingOutput> {
  try {
    const { negativeThought, apiKey } = input;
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
      system: `You are an expert in Cognitive Behavioral Therapy (CBT). 
      Your task is to help a student reframe a negative thought through cognitive restructuring.
      Identify the distortion, explain it, provide evidence against, and offer a balanced thought.`,
      prompt: `Negative Thought: ${negativeThought}`,
      output: { schema: CognitiveReframingOutputSchema }
    });

    return response.output!;
  } catch (error) {
    console.error("Cognitive Reframing Flow Error:", error);
    return {
      distortionType: "Unhelpful Thought Pattern",
      explanation: "Our minds often jump to conclusions when we are stressed.",
      evidenceAgainst: "Consider previous times you've successfully navigated challenges.",
      balancedThought: "I will focus on small steps I can control right now."
    };
  }
}
