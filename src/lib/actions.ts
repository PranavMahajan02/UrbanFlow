"use server";

import {
  detectAndRespondToIncidents,
  type IncidentDetectionInput,
  type IncidentDetectionOutput,
} from '@/ai/flows/incident-detection-response';

import {
  predictCongestion,
  type PredictCongestionInput,
  type PredictCongestionOutput,
} from '@/ai/flows/predict-congestion';

import {
  incorporatePedestrianAndTransit,
  type IncorporatePedestrianAndTransitInput,
  type IncorporatePedestrianAndTransitOutput,
} from '@/ai/flows/pedestrian-transit-accommodation';

export async function handleDetectIncident(
  input: IncidentDetectionInput
): Promise<IncidentDetectionOutput> {
  const response = await detectAndRespondToIncidents(input);
  return response;
}

export async function handlePredictCongestion(
  input: PredictCongestionInput
): Promise<PredictCongestionOutput> {
  const response = await predictCongestion(input);
  return response;
}

export async function handleAccommodatePedestrian(
  input: IncorporatePedestrianAndTransitInput
): Promise<IncorporatePedestrianAndTransitOutput> {
  const response = await incorporatePedestrianAndTransit(input);
  return response;
}
