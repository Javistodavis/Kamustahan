import {genkit} from 'genkit';
import {googleAI} from '@genkit-ai/google-genai';

/**
 * Creates a Genkit instance. 
 * If an apiKey is provided, it configures the Google AI plugin with it.
 * Otherwise, it relies on the environment variable GEMINI_API_KEY.
 */
export function getAi(apiKey?: string) {
  return genkit({
    plugins: [
      googleAI(apiKey ? { apiKey } : {})
    ],
    model: 'googleai/gemini-1.5-flash',
  });
}

// Default instance for general use
export const ai = getAi();
