'use server';

/**
 * @fileOverview A traffic incident detection and response AI agent.
 *
 * - detectAndRespondToIncidents - A function that handles the detection of traffic incidents and triggers appropriate responses.
 * - IncidentDetectionInput - The input type for the detectAndRespondToIncidents function.
 * - IncidentDetectionOutput - The return type for the detectAndRespondToIncidents function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const IncidentDetectionInputSchema = z.object({
  sensorData: z
    .string()
    .describe(
      'Real-time sensor data including location, traffic density, speed, and any anomaly readings.'
    ),
  historicalData: z
    .string()
    .describe(
      'Historical incident data, including types of incidents, locations, and times.'
    ),
  currentEvents: z
    .string()
    .describe(
      'Information on current events that may affect traffic, such as road closures or construction.'
    ),
});
export type IncidentDetectionInput = z.infer<typeof IncidentDetectionInputSchema>;

const IncidentDetectionOutputSchema = z.object({
  incidentDetected: z.boolean().describe('Whether an incident has been detected.'),
  incidentType: z.string().describe('The type of incident detected (accident, road closure, etc.).'),
  location: z.string().describe('The location of the incident.'),
  severity: z.string().describe('The severity of the incident (minor, moderate, severe).'),
  recommendedActions: z
    .array(z.string())
    .describe(
      'A list of recommended actions to take in response to the incident (signal adjustments, rerouting, alerts).'
    ),
});
export type IncidentDetectionOutput = z.infer<typeof IncidentDetectionOutputSchema>;

export async function detectAndRespondToIncidents(
  input: IncidentDetectionInput
): Promise<IncidentDetectionOutput> {
  return detectAndRespondToIncidentsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'incidentDetectionPrompt',
  input: {schema: IncidentDetectionInputSchema},
  output: {schema: IncidentDetectionOutputSchema},
  prompt: `You are an expert traffic incident detection system.

You will analyze real-time sensor data, historical incident data, and current events to detect traffic incidents and recommend appropriate responses.

Analyze the following data to determine if an incident has occurred:

Sensor Data: {{{sensorData}}}
Historical Data: {{{historicalData}}}
Current Events: {{{currentEvents}}}

Based on the analysis, determine the incident type, location, and severity. Provide a list of recommended actions to mitigate the impact of the incident.

Ensure the output is a valid JSON object conforming to the IncidentDetectionOutputSchema schema.
`,
});

const detectAndRespondToIncidentsFlow = ai.defineFlow(
  {
    name: 'detectAndRespondToIncidentsFlow',
    inputSchema: IncidentDetectionInputSchema,
    outputSchema: IncidentDetectionOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
