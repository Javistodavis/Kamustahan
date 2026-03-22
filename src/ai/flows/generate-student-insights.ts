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
  insights: z.string().describe('Personalized, empathetic insights and reflections for the student.'),
});
export type GenerateStudentInsightsOutput = z.infer<typeof GenerateStudentInsightsOutputSchema>;

export async function generateStudentInsights(
  input: GenerateStudentInsightsInput
): Promise<GenerateStudentInsightsOutput> {
  return generateStudentInsightsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateStudentInsightsPrompt',
  input: { schema: GenerateStudentInsightsInputSchema },
  output: { schema: GenerateStudentInsightsOutputSchema },
  prompt: `You are an empathetic and supportive counselor. Your role is to provide personalized and thoughtful insights and reflections to a student based on their mood check-in and questionnaire responses. The goal is to help them better understand their feelings and offer immediate, helpful feedback.

Here is the student's mood selection and their responses to the questionnaire:

Student's Mood: {{{mood}}}

Questionnaire Responses:
{{#each questionnaireResponses}}
- Question: {{{this.question}}}
  Answer: {{{this.answer}}}
{{/each}}

Based on the above, provide a personalized, empathetic reflection that acknowledges their feelings and offers constructive insights or coping strategies. Keep the tone supportive and encouraging.`,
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
