import {genkit} from 'genkit';
import {googleAI} from '@genkit-ai/google-genai';

/**
 * Creates a Genkit instance. 
 * Key prioritization:
 * 1. apiKey parameter (passed from client-side localStorage via Server Actions)
 * 2. process.env.GOOGLE_GENAI_API_KEY (Standard Genkit env var)
 * 3. process.env.GEMINI_API_KEY (Alternative env var)
 */
export function getAi(apiKey?: string) {
  // Prioritize the key passed from localStorage, then fallback to standard env vars
  const effectiveKey = apiKey?.trim() || process.env.GOOGLE_GENAI_API_KEY || process.env.GEMINI_API_KEY;
  
  const options = effectiveKey ? { apiKey: effectiveKey } : {};
  
  return genkit({
    plugins: [
      googleAI(options)
    ],
    model: 'googleai/gemini-1.5-flash',
  });
}

/**
 * Default instance for general server-side use.
 * This instance will rely solely on environment variables.
 */
export const ai = getAi();
