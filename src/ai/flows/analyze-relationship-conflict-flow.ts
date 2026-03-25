'use server';
/**
 * @fileOverview A Genkit flow for analyzing relationship conflicts and providing communication insights.
 */

import { getAi } from '@/ai/genkit';
import { z } from 'genkit';

const AnalyzeRelationshipConflictInputSchema = z.object({
  conflictDescription: z.string().describe('A description of a recent conflict or difficult interaction.'),
  apiKey: z.string().optional().describe('Optional user-provided Gemini API key.'),
});
export type AnalyzeRelationshipConflictInput = z.infer<typeof AnalyzeRelationshipConflictInputSchema>;

const AnalyzeRelationshipConflictOutputSchema = z.object({
  whatWentWrong: z.string().describe('A breakdown of the likely communication breakdowns or emotional triggers.'),
  communicationTips: z.array(z.string()).describe('Practical tips or reframed "I" statements for the situation.'),
  attachmentPerspective: z.string().describe('How this conflict might relate to attachment styles or core needs.'),
});
export type AnalyzeRelationshipConflictOutput = z.infer<typeof AnalyzeRelationshipConflictOutputSchema>;

export async function analyzeRelationshipConflict(
  input: AnalyzeRelationshipConflictInput
): Promise<AnalyzeRelationshipConflictOutput> {
  try {
    const { conflictDescription, apiKey } = input;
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
      system: `You are an expert relationship counselor and communication specialist. 
      Your goal is to help a student understand a recent conflict and provide constructive ways to handle it.
      Identify misinterpretations, provide actionable tips, and explain attachment perspectives.`,
      prompt: `Conflict Description: ${conflictDescription}`,
      output: { schema: AnalyzeRelationshipConflictOutputSchema }
    });

    return response.output!;
  } catch (error) {
    console.error("Analyze Conflict Flow Error:", error);
    return {
      whatWentWrong: "Communication can be tricky. We couldn't analyze this specific interaction right now.",
      communicationTips: [
        "Focus on 'I' statements to share your feelings.",
        "Practice active listening to understand the other person's view.",
        "Take a short break if the conversation feels overwhelming."
      ],
      attachmentPerspective: "Interactions often touch on our basic needs for safety and connection."
    };
  }
}
