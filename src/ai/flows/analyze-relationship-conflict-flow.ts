'use server';
/**
 * @fileOverview A Genkit flow for analyzing relationship conflicts and providing communication insights.
 *
 * - analyzeRelationshipConflict - A function that analyzes a conflict description.
 * - AnalyzeRelationshipConflictInput - The input type for the analyzeRelationshipConflict function.
 * - AnalyzeRelationshipConflictOutput - The return type for the analyzeRelationshipConflict function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const AnalyzeRelationshipConflictInputSchema = z.object({
  conflictDescription: z.string().describe('A description of a recent conflict or difficult interaction.'),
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
    return await analyzeRelationshipConflictFlow(input);
  } catch (error) {
    console.error("Analyze Conflict Flow Error:", error);
    return {
      whatWentWrong: "Communication is complex. We're currently having trouble analyzing this interaction automatically.",
      communicationTips: [
        "Try using 'I' statements to express your feelings.",
        "Take a break if the conversation gets too heated.",
        "Focus on active listening without interrupting."
      ],
      attachmentPerspective: "Conflicts often touch on our needs for connection and safety."
    };
  }
}

const prompt = ai.definePrompt({
  name: 'analyzeRelationshipConflictPrompt',
  input: { schema: AnalyzeRelationshipConflictInputSchema },
  output: { schema: AnalyzeRelationshipConflictOutputSchema },
  prompt: `You are an expert relationship counselor and communication specialist. 
Your goal is to help a student understand a recent conflict and provide constructive ways to handle it.

Conflict Description: 
{{{conflictDescription}}}

Analyze the situation through the following lenses:
1. What Went Wrong: Identify potential misinterpretations, tone issues, or missed bids for connection.
2. Communication Tips: Provide 3-4 actionable tips or specific phrases (like "I" statements) the student can use.
3. Attachment Perspective: Briefly explain how this might be a manifestation of core needs for security, autonomy, or validation.

Keep the tone supportive, non-judgmental, and empowering.`,
});

const analyzeRelationshipConflictFlow = ai.defineFlow(
  {
    name: 'analyzeRelationshipConflictFlow',
    inputSchema: AnalyzeRelationshipConflictInputSchema,
    outputSchema: AnalyzeRelationshipConflictOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    return output!;
  }
);
