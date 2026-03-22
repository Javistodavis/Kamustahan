'use server';
/**
 * @fileOverview A Genkit flow for assessing student priority based on mood check-in and questionnaire responses.
 *
 * - assessStudentPriority - A function that handles the student priority assessment process.
 * - AssessStudentPriorityInput - The input type for the assessStudentPriority function.
 * - AssessStudentPriorityOutput - The return type for the assessStudentPriority function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AssessStudentPriorityInputSchema = z.object({
  studentId: z.string().describe('The ID of the student being assessed.'),
  mood:
    z.string().describe('The student\'s reported mood from the check-in (e.g., "Great", "Okay", "Not Good").'),
  questionnaireResponses:
    z
      .array(
        z.object({
          question: z.string().describe('The question asked in the questionnaire.'),
          answer: z.string().describe('The student\'s response to the question.'),
        })
      )
      .describe('A list of questionnaire questions and the student\'s answers.'),
});
export type AssessStudentPriorityInput = z.infer<typeof AssessStudentPriorityInputSchema>;

const AssessStudentPriorityOutputSchema = z.object({
  urgencyScore:
    z
      .number()
      .int()
      .min(1)
      .max(5)
      .describe(
        'An urgency score from 1 (lowest urgency) to 5 (highest urgency), indicating the severity of the student\'s reported concerns.'
      ),
  justification:
    z
      .string()
      .describe(
        'A brief justification explaining the assigned urgency score based on the student\'s responses.'
      ),
});
export type AssessStudentPriorityOutput = z.infer<typeof AssessStudentPriorityOutputSchema>;

export async function assessStudentPriority(
  input: AssessStudentPriorityInput
): Promise<AssessStudentPriorityOutput> {
  return assessStudentPriorityFlow(input);
}

const prompt = ai.definePrompt({
  name: 'assessStudentPriorityPrompt',
  input: {schema: AssessStudentPriorityInputSchema},
  output: {schema: AssessStudentPriorityOutputSchema},
  prompt: `You are an AI assistant helping counselors prioritize student support.
Your task is to analyze a student's mood check-in and their responses to a questionnaire to assess the severity of their reported concerns.
Based on this analysis, assign an urgency score from 1 (lowest urgency, student seems fine) to 5 (highest urgency, student requires immediate attention).
Also, provide a concise justification for the assigned urgency score, highlighting key aspects from their responses.

Student Mood Check-in: {{{mood}}}

Questionnaire Responses:
{{#each questionnaireResponses}}
- Question: "{{{question}}}"
  Answer: "{{{answer}}}"
{{/each}}

Please provide the output in JSON format, strictly adhering to the following schema:
urgencyScore: An integer between 1 and 5.
justification: A string explaining the score.`,
});

const assessStudentPriorityFlow = ai.defineFlow(
  {
    name: 'assessStudentPriorityFlow',
    inputSchema: AssessStudentPriorityInputSchema,
    outputSchema: AssessStudentPriorityOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    if (!output) {
      throw new Error('Failed to get an output from the AI prompt.');
    }
    return output;
  }
);
