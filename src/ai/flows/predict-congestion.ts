// src/ai/flows/predict-congestion.ts
'use server';
/**
 * @fileOverview A traffic congestion prediction AI agent.
 *
 * - predictCongestion - A function that handles the traffic congestion prediction process.
 * - PredictCongestionInput - The input type for the predictCongestion function.
 * - PredictCongestionOutput - The return type for the predictCongestion function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const PredictCongestionInputSchema = z.object({
  historicalData: z.string().describe('Historical traffic data, including dates, times, and traffic volumes.'),
  currentEvents: z.string().describe('Information about current events that may affect traffic, such as concerts or road closures.'),
  realTimeSensorInput: z.string().describe('Real-time data from traffic sensors, including traffic speed and volume.'),
});
export type PredictCongestionInput = z.infer<typeof PredictCongestionInputSchema>;

const PredictCongestionOutputSchema = z.object({
  congestionLevel: z.string().describe('Predicted level of traffic congestion (e.g., low, medium, high).'),
  affectedAreas: z.string().describe('Areas expected to be affected by congestion.'),
  startTime: z.string().describe('The predicted start time of the congestion.'),
  endTime: z.string().describe('The predicted end time of the congestion.'),
  recommendations: z.string().describe('Recommendations for traffic management to mitigate congestion.'),
});
export type PredictCongestionOutput = z.infer<typeof PredictCongestionOutputSchema>;

export async function predictCongestion(input: PredictCongestionInput): Promise<PredictCongestionOutput> {
  return predictCongestionFlow(input);
}

const prompt = ai.definePrompt({
  name: 'predictCongestionPrompt',
  input: {schema: PredictCongestionInputSchema},
  output: {schema: PredictCongestionOutputSchema},
  prompt: `You are an expert traffic congestion predictor. You analyze historical traffic data, current events, and real-time sensor input to predict traffic congestion.

Analyze the following information to predict traffic congestion:

Historical Data: {{{historicalData}}}
Current Events: {{{currentEvents}}}
Real-time Sensor Input: {{{realTimeSensorInput}}}

Provide a prediction that includes the congestion level, affected areas, start and end times, and recommendations for traffic management. The predicted congestion level can be low, medium, or high.

Output in JSON format.`,
});

const predictCongestionFlow = ai.defineFlow(
  {
    name: 'predictCongestionFlow',
    inputSchema: PredictCongestionInputSchema,
    outputSchema: PredictCongestionOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
