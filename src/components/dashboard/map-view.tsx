"use client";
import React, { useMemo, useState, useEffect, useCallback } from 'react';
import type { IncidentDetectionOutput, PredictCongestionOutput } from '@/lib/types';
import { TrafficCone, Zap, Car, Siren, PersonStanding } from 'lucide-react';
import { cn } from '@/lib/utils';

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

const emergencyRoute = ['A3', 'B3', 'B2', 'C2', 'C3'];

const initialVehicles = [
    { id: 'v1', path: ['A1', 'B1', 'C1', 'C2', 'B2', 'A2', 'A1'], progress: Math.random() * 6, speed: 0.1 + Math.random() * 0.05 },
    { id: 'v2', path: ['C3', 'C2', 'C1', 'B1', 'A1', 'A2', 'A3', 'B3', 'C3'], progress: Math.random() * 8, speed: 0.15 + Math.random() * 0.05 },
    { id: 'v3', path: ['A2', 'B2', 'C2', 'C3', 'B3', 'A3', 'A2'], progress: Math.random() * 6, speed: 0.12 + Math.random() * 0.05 },
    { id: 'v4', path: ['C1', 'B1', 'A1', 'A2', 'B2', 'C2', 'C1'], progress: Math.random() * 6, speed: 0.17 + Math.random() * 0.05 }
];

const initialEmergencyVehicle = { id: 'ev1', path: emergencyRoute, progress: 0, speed: 0.7 };

const initialPedestrians = intersections.slice(0, 3).map((int, i) => ({
    id: `p${i}`,
    intersectionId: int.id,
    isVertical: i % 2 === 0,
    progress: Math.random(),
    speed: 0.4
}));

const getCongestionColor = (level?: string) => {
  switch (level?.toLowerCase()) {
    case 'high': return 'hsl(var(--destructive))';
    case 'medium': return 'hsl(var(--chart-4))';
    case 'low': return 'hsl(var(--chart-2))';
    default: return 'hsl(var(--muted))';
  }
};

const TrafficLight = ({ x, y, active, isEmergency, isVertical }: { x: number; y: number; active: boolean, isEmergency: boolean, isVertical: boolean }) => {
    const isGreen = isEmergency || active;
    const isRed = isEmergency || !active;

    return (
        <g transform={`translate(${x - (isVertical ? 10: 20)}, ${y - (isVertical ? 20 : 10)}) rotate(${isVertical ? 0 : 90} ${isVertical ? 10 : 20} ${isVertical ? 20 : 10})`}>
            <rect width="20" height="40" rx="5" fill="hsl(var(--secondary))" stroke="hsl(var(--border))" />
            <circle 
                cx="10" 
                cy="10" 
                r="6" 
                fill={isRed ? 'hsl(var(--destructive))' : 'hsl(var(--muted))'}
                className="transition-colors duration-500" 
            />
            <circle 
                cx="10" 
                cy="30" 
                r="6" 
                fill={isGreen ? 'hsl(var(--chart-2))' : 'hsl(var(--muted))'}
                className={cn("transition-colors duration-500", {
                    'animate-pulse-glow': isGreen
                })}
            />
        </g>
    );
};

const Vehicle = ({ x, y }: { x: number, y: number }) => (
    <foreignObject x={x - 12} y={y - 12} width="24" height="24">
        <Car className="w-6 h-6 text-primary" />
    </foreignObject>
);

const EmergencyVehicle = ({ x, y }: { x: number, y: number }) => (
    <foreignObject x={x - 12} y={y - 12} width="24" height="24">
        <div className="relative w-6 h-6">
            <Siren className="w-6 h-6 text-destructive animate-pulse" />
        </div>
    </foreignObject>
);

const Pedestrian = ({ x, y }: { x: number, y: number }) => (
    <foreignObject x={x - 8} y={y - 8} width="16" height="16">
        <PersonStanding className="w-4 h-4 text-foreground" />
    </foreignObject>
);


type MapViewProps = {
  incident: IncidentDetectionOutput | null;
  congestion: PredictCongestionOutput | null;
  isEmergency: boolean;
};

export function MapView({ incident, congestion, isEmergency }: MapViewProps) {
  const [lightState, setLightState] = React.useState(true); // true for N-S green, false for E-W green
  const [vehicles, setVehicles] = useState(initialVehicles);
  const [emergencyVehicle, setEmergencyVehicle] = useState(initialEmergencyVehicle);
  const [pedestrians, setPedestrians] = useState(initialPedestrians);

  const intersectionMap = useMemo(() => new Map(intersections.map(i => [i.id, i])), []);

  const isSignalGreen = useCallback((fromId: string, toId: string) => {
    const from = intersectionMap.get(fromId);
    const to = intersectionMap.get(toId);
    if (!from || !to) return false;
    
    const onEmergencyRoute = isEmergency && (emergencyRoute.includes(fromId) && emergencyRoute.includes(toId));
    if(onEmergencyRoute) return true;

    const isVertical = from.x === to.x;
    return isVertical ? lightState : !lightState;
  }, [lightState, isEmergency, intersectionMap]);


  useEffect(() => {
    if (isEmergency) return;
    const timer = setInterval(() => {
      setLightState(prev => !prev);
    }, 8000);
    return () => clearInterval(timer);
  }, [isEmergency]);
  
  useEffect(() => {
    let animationFrameId: number;

    const animate = () => {
      // Animate regular vehicles
      setVehicles(currentVehicles =>
        currentVehicles.map(v => {
          const currentSegment = Math.floor(v.progress);
          const fromId = v.path[currentSegment];
          const toId = v.path[(currentSegment + 1) % v.path.length];
          const from = intersectionMap.get(fromId);
          const to = intersectionMap.get(toId);

          if (!from || !to) return v;

          const segmentProgress = v.progress - currentSegment;
          const distToIntersection = 1 - segmentProgress;

          if (distToIntersection < 0.1) {
            const nextFromId = v.path[(currentSegment + 1) % v.path.length];
            const nextToId = v.path[(currentSegment + 2) % v.path.length];
            if (!isSignalGreen(nextFromId, nextToId)) {
                return { ...v, progress: currentSegment + 0.9 };
            }
          }
          
          let newProgress = v.progress + v.speed / 60; // 60 FPS
          if (newProgress >= v.path.length -1) {
            newProgress = 0; // Loop path
          }

          return { ...v, progress: newProgress };
        })
      );

      // Animate emergency vehicle
      if (isEmergency) {
          setEmergencyVehicle(v => {
              let newProgress = v.progress + v.speed / 60;
              if (newProgress >= v.path.length -1) {
                  newProgress = 0;
              }
              return {...v, progress: newProgress};
          });
      } else {
        // Reset progress when not in emergency
        setEmergencyVehicle(v => ({...v, progress: 0}));
      }

      // Animate pedestrians
      setPedestrians(currentPeds => 
        currentPeds.map(p => {
          const canCross = p.isVertical ? !lightState : lightState;
          if (!canCross && !isEmergency) {
            // Wait near the edge if can't cross
            if (p.progress > 0.4 && p.progress < 0.6) return p;
            if (p.progress > 0.5) return { ...p, progress: Math.min(p.progress + p.speed / 60, 0.95) };
            if (p.progress < 0.5) return { ...p, progress: Math.max(p.progress - p.speed / 60, 0.05) };
          }

          let newProgress = p.progress + p.speed / 60;
          if (newProgress >= 1) newProgress = 0;

          return {...p, progress: newProgress};
        })
      );

      animationFrameId = requestAnimationFrame(animate);
    };

    animationFrameId = requestAnimationFrame(animate);

    return () => cancelAnimationFrame(animationFrameId);
  }, [isSignalGreen, intersectionMap, isEmergency, lightState]);

  const vehiclePositions = useMemo(() => vehicles.map(v => {
      const currentSegment = Math.floor(v.progress);
      const segmentProgress = v.progress - currentSegment;
      const from = intersectionMap.get(v.path[currentSegment]);
      const to = intersectionMap.get(v.path[(currentSegment + 1) % v.path.length]);

      if (!from || !to) return { id: v.id, x: -100, y: -100 };

      const x = from.x + (to.x - from.x) * segmentProgress;
      const y = from.y + (to.y - from.y) * segmentProgress;
      
      return { id: v.id, x, y };
  }), [vehicles, intersectionMap]);

  const emergencyVehiclePosition = useMemo(() => {
    if (!isEmergency) return null;
    const v = emergencyVehicle;
    const currentSegment = Math.floor(v.progress);
    const segmentProgress = v.progress - currentSegment;
    const from = intersectionMap.get(v.path[currentSegment]);
    const to = intersectionMap.get(v.path[(currentSegment + 1) % v.path.length]);

    if (!from || !to) return { id: v.id, x: -100, y: -100 };

    const x = from.x + (to.x - from.x) * segmentProgress;
    const y = from.y + (to.y - from.y) * segmentProgress;
    
    return { id: v.id, x, y };
  }, [emergencyVehicle, intersectionMap, isEmergency]);

  const pedestrianPositions = useMemo(() => pedestrians.map(p => {
    const intersection = intersectionMap.get(p.intersectionId);
    if (!intersection) return null;

    const crosswalkWidth = 40;
    const offset = (p.progress - 0.5) * crosswalkWidth;
    
    const x = p.isVertical ? intersection.x - 15 : intersection.x + offset;
    const y = p.isVertical ? intersection.y + offset : intersection.y - 15;

    return { id: p.id, x, y };
  }).filter(Boolean), [pedestrians, intersectionMap]);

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
          .animate-pulse-glow {
            animation: pulse-glow 2s infinite ease-out;
          }
          @keyframes pulse-glow {
            0%, 100% {
              filter: drop-shadow(0 0 2px hsl(var(--chart-2)));
            }
            50% {
              filter: drop-shadow(0 0 8px hsl(var(--chart-2) / 0.8));
            }
          }
          `}
      </style>
      <svg viewBox="0 0 600 600" className="h-full w-full max-w-[600px] max-h-[600px]">
        {roads.map(road => {
          const from = intersections.find(i => i.id === road.from)!;
          const to = intersections.find(i => i.id === road.to)!;
          const isEmergencyRoad = isEmergency && (emergencyRoute.includes(road.from) && emergencyRoute.includes(road.to) && emergencyRoute.indexOf(road.to) === emergencyRoute.indexOf(road.from) + 1);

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
        
        {intersections.map((int) => {
          const onEmergencyRoute = isEmergency && emergencyRoute.includes(int.id);
          const isVerticalGreen = onEmergencyRoute || lightState;
          const isHorizontalGreen = onEmergencyRoute || !lightState;

          return (
          <g key={int.id}>
            <circle cx={int.x} cy={int.y} r="12" fill="hsl(var(--background))" />
            <circle cx={int.x} cy={int.y} r="10" fill="hsl(var(--secondary))" />
            <TrafficLight x={int.x} y={int.y - 20} active={isVerticalGreen} isEmergency={onEmergencyRoute} isVertical={true} />
            <TrafficLight x={int.x - 20} y={int.y} active={isHorizontalGreen} isEmergency={onEmergencyRoute} isVertical={false} />
          </g>
        )})}

        {pedestrianPositions.map(pos => pos && <Pedestrian key={pos.id} x={pos.x} y={pos.y} />)}
        
        {vehiclePositions.map(pos => <Vehicle key={pos.id} x={pos.x} y={pos.y} />)}
        
        {emergencyVehiclePosition && <EmergencyVehicle x={emergencyVehiclePosition.x} y={emergencyVehiclePosition.y} />}

        {incidentLocation && (
            <foreignObject x={incidentLocation.x - 15} y={incidentLocation.y - 15} width="30" height="30">
                <div className="flex h-full w-full items-center justify-center rounded-full bg-destructive/20 animate-pulse">
                    <TrafficCone className="h-5 w-5 text-destructive" />
                </div>
            </foreignObject>
        )}

        {isEmergency && emergencyVehicle.progress === 0 && (
             <foreignObject x={intersections.find(i => i.id === emergencyRoute[0])!.x - 15} y={intersections.find(i => i.id === emergencyRoute[0])!.y-15} width="30" height="30">
                 <div className="flex h-full w-full items-center justify-center rounded-full bg-primary/20">
                    <Zap className="h-5 w-5 text-primary" />
                 </div>
            </foreignObject>
        )}
      </svg>
    </div>
  );
}
