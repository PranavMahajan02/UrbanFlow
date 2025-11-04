export type {
  IncidentDetectionInput,
  IncidentDetectionOutput,
} from '@/ai/flows/incident-detection-response';
export type {
  PredictCongestionInput,
  PredictCongestionOutput,
} from '@/ai/flows/predict-congestion';
export type {
  IncorporatePedestrianAndTransitInput,
  IncorporatePedestrianAndTransitOutput,
} from '@/ai/flows/pedestrian-transit-accommodation';

export type LiveStats = {
  avgWaitTime: number;
  totalTrips: number;
  vehiclesOnRoad: number;
  pedestriansCrossed: number;
  emergencyVehiclesCleared: number;
};

export type Vehicle = {
  id: string;
  path: string[];
  progress: number;
  speed: number;
  status: 'moving' | 'waiting';
};

export type EmergencyScenario = {
    start: string;
    end: string;
}
