'use server';
/**
 * @fileOverview A Genkit flow for generating personalized, empathetic insights and reflections for students.
 *
 * - generateStudentInsights - A function that handles the generation of student insights.
 * - GenerateStudentInsightsInput - The input type for the generateStudentInsights function.
 * - GenerateStudentInsightsOutput - The return type for the generateStudentInsights function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const GenerateStudentInsightsInputSchema = z.object({
  mood: z
    .enum(['Great', 'Okay', 'Not Good'])
    .describe('The student\'s selected mood.'),
  questionnaireResponses: z
    .array(
      z.object({
        question: z.string().describe('The question asked.'),
        answer: z.string().describe('The student\'s answer to the question.'),
      })
    )
    .describe('An array of questions and student responses.'),
});
export type GenerateStudentInsightsInput = z.infer<typeof GenerateStudentInsightsInputSchema>;

const GenerateStudentInsightsOutputSchema = z.object({
  reflection: z.string().describe('A brief, empathetic reflection on the student\'s current state.'),
  biologicalFactors: z.string().describe('Explanation of potential biological factors like sleep, hormones, or energy levels related to their mood.'),
  cognitivePatterns: z.string().describe('Identification of thinking habits or cognitive patterns that might be influencing their feelings.'),
  environmentalTriggers: z.string().describe('Analysis of external factors like school, relationships, or work environment that might be contributing.'),
});
export type GenerateStudentInsightsOutput = z.infer<typeof GenerateStudentInsightsOutputSchema>;

export async function generateStudentInsights(
  input: GenerateStudentInsightsInput
): Promise<GenerateStudentInsightsOutput> {
  try {
    return await generateStudentInsightsFlow(input);
  } catch (error) {
    console.error("Generate Insights Flow Error:", error);
    return {
      reflection: "We're here for you. Although AI analysis is currently unavailable, your counselor will review your check-in soon.",
      biologicalFactors: "Consider checking your sleep and nutrition patterns today.",
      cognitivePatterns: "Notice any recurring thoughts that might be affecting your mood.",
      environmentalTriggers: "Reflect on how your current environment is impacting your well-being."
    };
  }
}

const prompt = ai.definePrompt({
  name: 'generateStudentInsightsPrompt',
  input: { schema: GenerateStudentInsightsInputSchema },
  output: { schema: GenerateStudentInsightsOutputSchema },
  prompt: `You are an empathetic and supportive counselor. Your role is to provide personalized and thoughtful insights to a student.
Instead of just giving general advice, you must explain the "why" behind their feelings.

Analyze the student's mood selection and their responses:

Student's Mood: {{{mood}}}

Questionnaire Responses:
{{#each questionnaireResponses}}
- Question: {{{this.question}}}
  Answer: {{{this.answer}}}
{{/each}}

Provide a detailed breakdown in the following categories:
1. Reflection: A short, warm acknowledgment of their feelings.
2. Biological Factors: How things like sleep, nutrition, or physical fatigue might be playing a role.
3. Cognitive Patterns: What kind of "thinking habits" (like overthinking or self-criticism) might be happening.
4. Environmental Triggers: How school, family, or social situations are affecting them.

Keep the tone supportive, clinical yet accessible, and encouraging.`,
});

const generateStudentInsightsFlow = ai.defineFlow(
  {
    name: 'generateStudentInsightsFlow',
    inputSchema: GenerateStudentInsightsInputSchema,
    outputSchema: GenerateStudentInsightsOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    return output!;
  }
);
