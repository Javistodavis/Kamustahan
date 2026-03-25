'use server';

import { getAi } from '@/ai/genkit';
import { z } from 'genkit';

const AssessStudentPriorityInputSchema = z.object({
  studentId: z.string().describe('The ID of the student being assessed.'),
  mood: z.string().describe('The student\'s reported mood.'),
  questionnaireResponses: z.array(z.object({
    question: z.string(),
    answer: z.string(),
  })).describe('Responses to the questionnaire.'),
  apiKey: z.string().optional().describe('Optional user-provided Gemini API key.'),
});

const AssessStudentPriorityOutputSchema = z.object({
  urgencyScore: z.number().int().min(1).max(5).describe('1-5 urgency score.'),
  justification: z.string().describe('Reason for the score.'),
  isCrisis: z.boolean().describe('True if the text contains indications of self-harm or immediate crisis.'),
});

export type AssessStudentPriorityOutput = z.infer<typeof AssessStudentPriorityOutputSchema>;

export async function assessStudentPriority(input: z.infer<typeof AssessStudentPriorityInputSchema>): Promise<AssessStudentPriorityOutput> {
  try {
    const { apiKey, mood, questionnaireResponses } = input;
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
      system: `Analyze the student's mood and responses. Assign urgencyScore (1-5). 
      CRITICAL: Detect isCrisis (true if there are indications of self-harm, suicidal ideation, or immediate threat to safety).`,
      prompt: `Student Mood: ${mood}. Responses: ${JSON.stringify(questionnaireResponses)}`,
      output: { schema: AssessStudentPriorityOutputSchema }
    });

    return response.output!;
  } catch (error) {
    console.error("Assess Priority Error:", error);
    return {
      urgencyScore: input.mood === 'Not Good' ? 3 : 1,
      justification: "Automatic fallback assessment due to AI unavailability.",
      isCrisis: false
    };
  }
}
