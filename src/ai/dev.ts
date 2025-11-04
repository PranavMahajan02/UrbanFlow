import { config } from 'dotenv';
config();

import '@/ai/flows/incident-detection-response.ts';
import '@/ai/flows/predict-congestion.ts';
import '@/ai/flows/pedestrian-transit-accommodation.ts';