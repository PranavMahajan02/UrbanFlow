"use client";
import React, { useMemo } from 'react';
import type { IncidentDetectionOutput, PredictCongestionOutput } from '@/lib/types';
import { TrafficCone, Zap } from 'lucide-react';

const intersections = [
  { id: 'A1', x: 100, y: 100 }, { id: 'B1', x: 300, y: 100 }, { id: 'C1', x: 500, y: 100 },
  { id: 'A2', x: 100, y: 300 }, { id: 'B2', x: 300, y: 300 }, { id: 'C2', x: 500, y: 300 },
  { id: 'A3', x: 100, y: 500 }, { id: 'B3', x: 300, y: 500 }, { id: 'C3', x: 500, y: 500 },
];
const roads = [
  { id: 'r1', from: 'A1', to: 'B1' }, { id: 'r2', from: 'B1', to: 'C1' },
  { id: 'r3', from: 'A2', to: 'B2' }, { id: 'r4', from: 'B2', to: 'C2' },
  { id: 'r5', from: 'A3', to: 'B3' }, { id: 'r6', from: 'B3', to: 'C3' },
  { id: 'r7', from: 'A1', to: 'A2' }, { id: 'r8', from: 'A2', to: 'A3' },
  { id: 'r9', from: 'B1', to: 'B2' }, { id: 'r10', from: 'B2', to: 'B3' },
  { id: 'r11', from: 'C1', to: 'C2' }, { id: 'r12', from: 'C2', to: 'C3' },
];

const emergencyRoute = ['A3', 'B3', 'B2', 'C2'];

const getCongestionColor = (level?: string) => {
  switch (level?.toLowerCase()) {
    case 'high': return 'hsl(var(--destructive))';
    case 'medium': return 'hsl(var(--chart-4))';
    case 'low': return 'hsl(var(--chart-2))';
    default: return 'hsl(var(--muted))';
  }
};

const TrafficLight = ({ x, y, active, isEmergency }: { x: number; y: number; active: boolean, isEmergency: boolean }) => (
    <g transform={`translate(${x - 10}, ${y - 10})`}>
        <rect width="20" height="40" rx="5" fill="hsl(var(--secondary))" stroke="hsl(var(--border))" />
        <circle cx="10" cy="10" r="6" fill={isEmergency || active ? 'hsl(var(--chart-2))' : 'hsl(var(--destructive))'} className="transition-colors duration-500" />
        <circle cx="10" cy="30" r="6" fill={isEmergency || !active ? 'hsl(var(--chart-2))' : 'hsl(var(--destructive))'} className="transition-colors duration-500" />
    </g>
);


type MapViewProps = {
  incident: IncidentDetectionOutput | null;
  congestion: PredictCongestionOutput | null;
  isEmergency: boolean;
};

export function MapView({ incident, congestion, isEmergency }: MapViewProps) {
  const [lightState, setLightState] = React.useState(true);

  React.useEffect(() => {
    if (isEmergency) return;
    const timer = setInterval(() => {
      setLightState(prev => !prev);
    }, 5000);
    return () => clearInterval(timer);
  }, [isEmergency]);
  
  const incidentLocation = useMemo(() => {
    if (!incident?.incidentDetected) return null;
    const locationStr = incident.location.toLowerCase();
    const found = intersections.find(i => locationStr.includes(i.id.toLowerCase()));
    return found || intersections[4]; // Default to center
  }, [incident]);

  return (
    <div className="flex h-full w-full items-center justify-center p-4">
      <style>
          {`
          .road-emergency {
              stroke-dasharray: 10;
              animation: dash 1s linear infinite;
          }
          @keyframes dash {
              to {
                  stroke-dashoffset: -20;
              }
          }
          `}
      </style>
      <svg viewBox="0 0 600 600" className="h-full w-full max-w-[600px] max-h-[600px]">
        {roads.map(road => {
          const from = intersections.find(i => i.id === road.from)!;
          const to = intersections.find(i => i.id === road.to)!;
          const isEmergencyRoad = isEmergency && (emergencyRoute.includes(road.from) && emergencyRoute.includes(road.to));

          return (
            <line
              key={road.id}
              x1={from.x} y1={from.y}
              x2={to.x} y2={to.y}
              stroke={isEmergencyRoad ? 'hsl(var(--primary))' : getCongestionColor(congestion?.congestionLevel)}
              strokeWidth={isEmergencyRoad ? "8" : "6"}
              className={isEmergencyRoad ? 'road-emergency' : 'transition-colors duration-1000'}
            />
          );
        })}
        
        {intersections.map((int, index) => {
          const onEmergencyRoute = isEmergency && emergencyRoute.includes(int.id);
          const isVerticalFlow = index % 2 === 0;

          return (
          <g key={int.id}>
            <circle cx={int.x} cy={int.y} r="12" fill="hsl(var(--background))" />
            <circle cx={int.x} cy={int.y} r="10" fill="hsl(var(--secondary))" />
             {isVerticalFlow ? 
                <TrafficLight x={int.x} y={int.y - 25} active={onEmergencyRoute || lightState} isEmergency={onEmergencyRoute} /> : 
                <TrafficLight x={int.x-25} y={int.y} active={onEmergencyRoute || !lightState} isEmergency={onEmergencyRoute} />
             }
          </g>
        )})}

        {incidentLocation && (
            <foreignObject x={incidentLocation.x - 15} y={incidentLocation.y - 15} width="30" height="30">
                <div className="flex h-full w-full items-center justify-center rounded-full bg-destructive/20 animate-pulse">
                    <TrafficCone className="h-5 w-5 text-destructive" />
                </div>
            </foreignObject>
        )}

        {isEmergency && (
             <foreignObject x={intersections[6].x - 15} y={intersections[6].y-15} width="30" height="30">
                 <div className="flex h-full w-full items-center justify-center rounded-full bg-primary/20">
                    <Zap className="h-5 w-5 text-primary" />
                 </div>
            </foreignObject>
        )}
      </svg>
    </div>
  );
}
