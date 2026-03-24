'use server';
/**
 * @fileOverview A Genkit flow for cognitive restructuring, helping students challenge negative thoughts.
 *
 * - cognitiveReframing - A function that analyzes a negative thought and provides CBT insights.
 * - CognitiveReframingInput - The input type for the cognitiveReframing function.
 * - CognitiveReframingOutput - The return type for the cognitiveReframing function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const CognitiveReframingInputSchema = z.object({
  negativeThought: z.string().describe('The negative thought the user is currently experiencing.'),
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
    return await cognitiveReframingFlow(input);
  } catch (error) {
    console.error("Cognitive Reframing Flow Error:", error);
    return {
      distortionType: "General Negative Thought",
      explanation: "Thoughts aren't always facts. Sometimes our mind jumps to conclusions.",
      evidenceAgainst: "Look for times when things worked out better than you expected.",
      balancedThought: "I am doing my best and taking things one step at a time."
    };
  }
}

const prompt = ai.definePrompt({
  name: 'cognitiveReframingPrompt',
  input: { schema: CognitiveReframingInputSchema },
  output: { schema: CognitiveReframingOutputSchema },
  prompt: `You are an expert in Cognitive Behavioral Therapy (CBT). 
Your task is to help a student reframe a negative thought through cognitive restructuring.

Negative Thought: 
{{{negativeThought}}}

1. Identify the Cognitive Distortion: Name the specific type of distortion (e.g., Catastrophizing, Overgeneralization, Mental Filtering).
2. Explain: Briefly explain why this thought is unhelpful or inaccurate.
3. Challenge with Evidence: Provide a logical counter-argument or a question that helps the student see a different perspective.
4. Balanced Thought: Provide a healthier, more realistic "balanced thought" that the student can use to replace the negative one.

Keep the tone supportive, objective, and encouraging.`,
});

const cognitiveReframingFlow = ai.defineFlow(
  {
    name: 'cognitiveReframingFlow',
    inputSchema: CognitiveReframingInputSchema,
    outputSchema: CognitiveReframingOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    return output!;
  }
);
