import { config } from 'dotenv';
config();

import '@/ai/flows/generate-student-insights.ts';
import '@/ai/flows/assess-student-priority-flow.ts';
import '@/ai/flows/analyze-relationship-conflict-flow.ts';
import '@/ai/flows/ai-chat-support-flow.ts';
import '@/ai/flows/cognitive-reframing-flow.ts';