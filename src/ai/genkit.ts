import {genkit} from 'genkit';
import {googleAI} from '@genkit-ai/google-genai';

export const ai = genkit({
  plugins: [googleAI({
    apiKey: 'AIzaSyCGDtPtGps6_DuFXt5rjH5SJuDo7xVcMP0',
  })],
  model: 'googleai/gemini-2.5-flash',
});
