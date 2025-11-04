// pedestrian-transit-accommodation.ts
'use server';

/**
 * @fileOverview This file defines a Genkit flow for incorporating pedestrian crossing requests and public transportation schedules into traffic signal timings.
 *
 * - incorporatePedestrianAndTransit - A function that orchestrates the process of adjusting traffic signals based on pedestrian and transit data.
 * - IncorporatePedestrianAndTransitInput - The input type for the incorporatePedestrianAndTransit function.
 * - IncorporatePedestrianAndTransitOutput - The return type for the incorporatePedestrianAndTransit function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const IncorporatePedestrianAndTransitInputSchema = z.object({
  pedestrianCrossingRequest: z
    .boolean()
    .describe('Whether a pedestrian crossing request has been made.'),
  publicTransportationSchedule: z
    .string()
    .describe('The schedule of public transportation (e.g., bus, tram) in the area.'),
  currentSignalTimings: z
    .string()
    .describe('The current timings of the traffic signals.'),
  intersectionDescription: z
    .string()
    .describe('A description of the intersection, including number of lanes, nearby buildings, etc.'),
});
export type IncorporatePedestrianAndTransitInput = z.infer<
  typeof IncorporatePedestrianAndTransitInputSchema
>;

const IncorporatePedestrianAndTransitOutputSchema = z.object({
  adjustedSignalTimings: z
    .string()
    .describe('The adjusted timings for the traffic signals based on pedestrian and transit needs.'),
  reasoning: z
    .string()
    .describe('The reasoning behind the adjusted signal timings.'),
});
export type IncorporatePedestrianAndTransitOutput = z.infer<
  typeof IncorporatePedestrianAndTransitOutputSchema
>;

export async function incorporatePedestrianAndTransit(
  input: IncorporatePedestrianAndTransitInput
): Promise<IncorporatePedestrianAndTransitOutput> {
  return incorporatePedestrianAndTransitFlow(input);
}

const prompt = ai.definePrompt({
  name: 'incorporatePedestrianAndTransitPrompt',
  input: {schema: IncorporatePedestrianAndTransitInputSchema},
  output: {schema: IncorporatePedestrianAndTransitOutputSchema},
  prompt: `You are an expert traffic engineer tasked with optimizing traffic signal timings.

You will consider pedestrian crossing requests and public transportation schedules to adjust the signal timings.

Given the following information, provide adjusted signal timings and explain your reasoning.

Intersection Description: {{{intersectionDescription}}}

Pedestrian Crossing Request: {{#if pedestrianCrossingRequest}}Yes{{else}}No{{/if}}

Public Transportation Schedule: {{{publicTransportationSchedule}}}

Current Signal Timings: {{{currentSignalTimings}}}

Adjusted Signal Timings:
`, // The LLM will complete this prompt by providing adjusted signal timings and reasoning
});

const incorporatePedestrianAndTransitFlow = ai.defineFlow(
  {
    name: 'incorporatePedestrianAndTransitFlow',
    inputSchema: IncorporatePedestrianAndTransitInputSchema,
    outputSchema: IncorporatePedestrianAndTransitOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
