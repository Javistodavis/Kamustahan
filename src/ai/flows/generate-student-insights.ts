'use server';
/**
 * @fileOverview A Genkit flow for generating personalized, empathetic insights and reflections for students.
 */

import { getAi } from '@/ai/genkit';
import { z } from 'genkit';

const GenerateStudentInsightsInputSchema = z.object({
  mood: z.enum(['Great', 'Okay', 'Not Good']).describe('The student\'s selected mood.'),
  questionnaireResponses: z.array(z.object({
    question: z.string().describe('The question asked.'),
    answer: z.string().describe('The student\'s answer to the question.'),
  })).describe('An array of questions and student responses.'),
  apiKey: z.string().optional().describe('Optional user-provided Gemini API key.'),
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
    const { mood, questionnaireResponses, apiKey } = input;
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
      system: `You are an empathetic and supportive counselor. Your role is to provide personalized and thoughtful insights to a student.
      Instead of just giving general advice, you must explain the "why" behind their feelings based on biological, cognitive, and environmental factors.`,
      prompt: `Mood: ${mood}. Responses: ${JSON.stringify(questionnaireResponses)}`,
      output: { schema: GenerateStudentInsightsOutputSchema }
    });

    return response.output!;
  } catch (error) {
    console.error("Generate Insights Flow Error:", error);
    return {
      reflection: "We're here for you. We couldn't generate a detailed AI breakdown right now, but your counselor will review your check-in soon.",
      biologicalFactors: "Consider checking your hydration and rest levels today.",
      cognitivePatterns: "Notice any recurring thoughts that might be affecting how you feel.",
      environmentalTriggers: "Reflect on how your current surroundings or social circles are impacting you."
    };
  }
}
