'use server';

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AssessStudentPriorityInputSchema = z.object({
  studentId: z.string().describe('The ID of the student being assessed.'),
  mood: z.string().describe('The student\'s reported mood.'),
  questionnaireResponses: z.array(z.object({
    question: z.string(),
    answer: z.string(),
  })).describe('Responses to the questionnaire.'),
});

const AssessStudentPriorityOutputSchema = z.object({
  urgencyScore: z.number().int().min(1).max(5).describe('1-5 urgency score.'),
  justification: z.string().describe('Reason for the score.'),
  isCrisis: z.boolean().describe('True if the text contains indications of self-harm or immediate crisis.'),
});

export type AssessStudentPriorityOutput = z.infer<typeof AssessStudentPriorityOutputSchema>;

export async function assessStudentPriority(input: z.infer<typeof AssessStudentPriorityInputSchema>): Promise<AssessStudentPriorityOutput> {
  try {
    const prompt = ai.definePrompt({
      name: 'assessStudentPriorityPrompt',
      input: {schema: AssessStudentPriorityInputSchema},
      output: {schema: AssessStudentPriorityOutputSchema},
      prompt: `Analyze the student's mood and responses. 
      Assign urgencyScore (1-5). 
      CRITICAL: Detect isCrisis (true if there are keywords like "hurt myself", "hopeless", "end it all", "suicide", "giving up").
      
      Student Mood: {{{mood}}}
      Responses:
      {{#each questionnaireResponses}}
      - {{{question}}}: {{{answer}}}
      {{/each}}`,
    });

    const {output} = await prompt(input);
    return output!;
  } catch (error) {
    console.error("Assess Priority Error:", error);
    // Safe fallback defaults
    return {
      urgencyScore: input.mood === 'Not Good' ? 3 : 1,
      justification: "Automatic fallback assessment (AI connection unavailable).",
      isCrisis: false
    };
  }
}
