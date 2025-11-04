'use client';
import React, { useMemo, useState, useEffect, useCallback, useRef } from 'react';
import type { IncidentDetectionOutput, PredictCongestionOutput, LiveStats, Vehicle } from '@/lib/types';
import { TrafficCone, Zap, Car, Siren, PersonStanding, ArrowUp, ArrowDown, ArrowLeft, ArrowRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import { intersections, roads } from '@/lib/map-data';
import { Button } from '../ui/button';
import { dijkstra } from '@/lib/pathfinding';

const getCongestionColor = (level?: string) => {
  switch (level?.toLowerCase()) {
    case 'high': return 'hsl(var(--destructive))';
    case 'medium': return 'hsl(var(--chart-4))';
    case 'low': return 'hsl(var(--chart-2))';
    default: return 'hsl(var(--muted))';
  }
};

const SignalStatusBubble = ({ x, y, text, isVertical }: { x: number, y: number, text: string, isVertical: boolean }) => {
    const bubbleWidth = 70;
    const bubbleHeight = 24;
    const offsetX = isVertical ? 15 : -bubbleWidth / 2;
    const offsetY = isVertical ? -bubbleHeight / 2 : -40;

    return (
        <foreignObject x={x + offsetX} y={y + offsetY} width={bubbleWidth} height={bubbleHeight}>
            <div className="flex items-center justify-center w-full h-full">
                <div className="px-2 py-1 text-xs rounded-md shadow-md bg-card text-card-foreground border border-border">
                    {text}
                </div>
            </div>
        </foreignObject>
    )
};


const TrafficLight = ({ x, y, active, isEmergency, isVertical }: { x: number; y: number; active: boolean, isEmergency: boolean, isVertical: boolean }) => {
    const isGreen = isEmergency || active;
    const isRed = !isEmergency && !active;
    const statusText = isEmergency ? 'Path Clear' : isGreen ? 'Go' : 'Stop';

    const ArrowIcon = isVertical ? ArrowUp : ArrowRight;

    return (
        <>
            <g transform={`translate(${x - (isVertical ? 8: 22)}, ${y - (isVertical ? 22 : 8)}) rotate(${isVertical ? 0 : 90} 10 10)`}>
                <rect width="16" height="32" rx="4" fill="hsl(var(--secondary))" stroke="hsl(var(--border))" />
                <circle 
                    cx="8" 
                    cy="8" 
                    r="5" 
                    fill={isRed ? 'hsl(var(--destructive))' : 'hsl(var(--muted))'}
                    className="transition-colors duration-500" 
                />
                <circle 
                    cx="8" 
                    cy="24" 
                    r="5" 
                    fill={isGreen ? 'hsl(var(--chart-2))' : 'hsl(var(--muted))'}
                    className={cn("transition-colors duration-500", {
                        'animate-pulse-glow': isGreen
                    })}
                />
            </g>
            {isVertical ? (
                <>
                    <foreignObject x={x - 8} y={y - 30} width="16" height="16">
                        <ArrowUp className={cn("w-4 h-4", isGreen ? 'text-green-500' : 'text-destructive')} />
                    </foreignObject>
                    <foreignObject x={x - 8} y={y + 14} width="16" height="16">
                        <ArrowDown className={cn("w-4 h-4", isGreen ? 'text-green-500' : 'text-destructive')} />
                    </foreignObject>
                </>
            ) : (
                <>
                    <foreignObject x={x + 14} y={y-8} width="16" height="16">
                        <ArrowRight className={cn("w-4 h-4", isGreen ? 'text-green-500' : 'text-destructive')} />
                    </foreignObject>
                    <foreignObject x={x - 30} y={y-8} width="16" height="16">
                        <ArrowLeft className={cn("w-4 h-4", isGreen ? 'text-green-500' : 'text-destructive')} />
                    </foreignObject>
                </>
            )}
            <SignalStatusBubble x={x} y={y} text={statusText} isVertical={isVertical} />
        </>
    );
};

const VehicleComponent = ({ x, y, rotation, status }: { x: number, y: number, rotation: number, status: Vehicle['status'] }) => (
    <foreignObject x={x - 12} y={y - 12} width="24" height="24">
      <div style={{ transform: `rotate(${rotation}deg)` }} className="w-full h-full flex items-center justify-center">
        <Car className={cn("w-6 h-6 text-primary transition-colors duration-300", {
          'text-destructive': status === 'waiting',
        })} />
      </div>
    </foreignObject>
);

const EmergencyVehicle = ({ x, y, rotation }: { x: number, y: number, rotation: number }) => (
    <foreignObject x={x - 12} y={y - 12} width="24" height="24">
      <div style={{ transform: `rotate(${rotation}deg)` }} className="w-full h-full flex items-center justify-center">
        <div className="relative w-6 h-6">
            <Siren className="w-6 h-6 text-destructive animate-pulse" />
        </div>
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
  emergency: { active: boolean; start: string; end: string } | null;
  setLiveStats: React.Dispatch<React.SetStateAction<LiveStats>>;
  onEmergencyCycleComplete: () => void;
};

export function MapView({ incident, congestion, emergency, setLiveStats, onEmergencyCycleComplete }: MapViewProps) {
  const [lightState, setLightState] = useState(true); // true for N-S green, false for E-W green
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [emergencyVehicle, setEmergencyVehicle] = useState({ id: 'ev1', path: [], progress: 0, speed: 0.8 });
  const [pedestrians, setPedestrians] = useState<any[]>([]);
  const [hasEmergencyCycleCompleted, setHasEmergencyCycleCompleted] = useState(false);
  const [emergencyRoute, setEmergencyRoute] = useState<string[]>([]);

  const intersectionMap = useMemo(() => new Map(intersections.map(i => [i.id, i])), []);
  const animationFrameId = useRef<number>();
  const isEmergency = emergency?.active;

  const resetSimulation = useCallback(() => {
    const initialVehicles: Vehicle[] = [
      { id: 'v1', path: ['A1', 'B1', 'C1', 'C2', 'B2', 'A2', 'A1'], progress: 0, speed: 0.1, status: 'moving' },
      { id: 'v2', path: ['C3', 'C2', 'C1', 'B1', 'A1', 'A2', 'A3', 'B3', 'C3'], progress: 0, speed: 0.15, status: 'moving' },
      { id: 'v3', path: ['A2', 'B2', 'C2', 'C3', 'B3', 'A3', 'A2'], progress: 0, speed: 0.12, status: 'moving' },
      { id: 'v4', path: ['A3', 'B3', 'C3', 'C2', 'B2', 'A2', 'A3'], progress: 0, speed: 0.17, status: 'moving' },
      { id: 'v5', path: ['B3', 'B2', 'B1'], progress: 0, speed: 0.13, status: 'moving' },
      { id: 'v6', path: ['A3', 'B3', 'C3'], progress: 0, speed: 0.14, status: 'moving' },
    ];
    setVehicles(initialVehicles.map(v => ({
      ...v,
      progress: Math.random() * (v.path.length - 1),
      speed: v.speed + (Math.random() - 0.5) * 0.05
    })));

    setPedestrians(intersections.slice(0, 4).map((int, i) => ({
        id: `p${i}`,
        intersectionId: int.id,
        isVertical: i % 2 === 0,
        progress: Math.random(),
        speed: 0.4
    })));
  }, []);

  useEffect(() => {
    resetSimulation();
  }, [resetSimulation]);

  useEffect(() => {
    if (isEmergency && emergency) {
      const shortestPath = dijkstra(emergency.start, emergency.end, intersections, roads);
      setEmergencyRoute(shortestPath);
      setEmergencyVehicle(v => ({...v, path: shortestPath, progress: 0}));
    } else {
      setEmergencyRoute([]);
    }
  }, [isEmergency, emergency]);

  const isSignalGreen = useCallback((fromId: string, toId: string) => {
    const from = intersectionMap.get(fromId);
    const to = intersectionMap.get(toId);
    if (!from || !to) return false;
    
    if (isEmergency) {
        const onEmergencyRoute = emergencyRoute.includes(fromId) && emergencyRoute.includes(toId);
        if (onEmergencyRoute) return true;
    }

    const isVertical = from.x === to.x;
    return isVertical ? lightState : !lightState;
  }, [lightState, isEmergency, intersectionMap, emergencyRoute]);


  useEffect(() => {
    if (isEmergency) {
        // When emergency starts, don't change lights automatically
        return;
    };
    const timer = setInterval(() => {
      setLightState(prev => !prev);
    }, 8000);
    return () => clearInterval(timer);
  }, [isEmergency]);

  useEffect(() => {
    let pedestriansCrossedInFrame = 0;
    let vehicleTripsInFrame = 0;
  
    const animate = () => {
      setVehicles(currentVehicles =>
        currentVehicles.map(v => {
          const currentSegmentIdx = Math.floor(v.progress);
          const fromId = v.path[currentSegmentIdx];
          const toId = v.path[(currentSegmentIdx + 1) % v.path.length];
          const from = intersectionMap.get(fromId);
          const to = intersectionMap.get(toId);
  
          if (!from || !to) return v;
  
          const segmentProgress = v.progress - currentSegmentIdx;
          const distToIntersection = 1 - segmentProgress;
          let currentStatus: Vehicle['status'] = 'moving';
          let speedMultiplier = 1.0;
  
          if (distToIntersection < 0.2) {
            const nextFromId = v.path[(currentSegmentIdx + 1) % v.path.length];
            const nextToId = v.path[(currentSegmentIdx + 2) % v.path.length];
            if (!isSignalGreen(nextFromId, nextToId)) {
                speedMultiplier = 0; // Stop for red light
                currentStatus = 'waiting';
            }
          }
          
          let newProgress = v.progress + (v.speed * speedMultiplier) / 60; // 60 FPS
          if (newProgress >= v.path.length -1) {
            newProgress = 0; // Loop path
            vehicleTripsInFrame++;
          }
  
          return { ...v, progress: newProgress, status: currentStatus };
        })
      );
  
      if (isEmergency && emergencyVehicle.path.length > 0) {
          setEmergencyVehicle(v => {
              let newProgress = v.progress + v.speed / 60;
              if (newProgress >= v.path.length -1) {
                  newProgress = v.path.length - 1;
                  if (!hasEmergencyCycleCompleted) {
                      setHasEmergencyCycleCompleted(true);
                  }
              }
              return {...v, progress: newProgress};
          });
      } else {
        // Reset progress and completion state when not in emergency
        if (emergencyVehicle.progress > 0) {
            setEmergencyVehicle(v => ({...v, progress: 0}));
        }
        if (hasEmergencyCycleCompleted) {
            setHasEmergencyCycleCompleted(false);
        }
      }
  
      setPedestrians(currentPeds => 
        currentPeds.map(p => {
          const intersection = intersectionMap.get(p.intersectionId);
          if (!intersection) return p;
          
          const canCrossVertically = !lightState;
          const canCrossHorizontally = lightState;
          
          const isAtVerticalCrosswalk = p.isVertical;
          let canCross = false;
          if (isEmergency) {
            // Pedestrians should wait during an emergency
            canCross = false;
          } else {
            canCross = isAtVerticalCrosswalk ? canCrossVertically : canCrossHorizontally;
          }
  
          if (!canCross) {
            if (p.progress > 0.4 && p.progress < 0.6) return p;
            if (p.progress > 0.5) return { ...p, progress: Math.min(p.progress, 0.95) };
            if (p.progress < 0.5) return { ...p, progress: Math.max(p.progress, 0.05) };
          }
  
          let newProgress = p.progress + p.speed / 60;
          if (newProgress >= 1) {
            newProgress = 0;
            pedestriansCrossedInFrame++;
          }
  
          return {...p, progress: newProgress};
        })
      );
      
      if (pedestriansCrossedInFrame > 0 || vehicleTripsInFrame > 0) {
        setLiveStats(prev => ({
          ...prev,
          pedestriansCrossed: prev.pedestriansCrossed + pedestriansCrossedInFrame,
          totalTrips: prev.totalTrips + vehicleTripsInFrame,
          avgWaitTime: prev.avgWaitTime // This would need a more complex calculation
        }));
      }
  
      animationFrameId.current = requestAnimationFrame(animate);
    };
  
    animationFrameId.current = requestAnimationFrame(animate);
  
    return () => {
      if (animationFrameId.current) {
        cancelAnimationFrame(animationFrameId.current);
      }
    };
  }, [isSignalGreen, intersectionMap, isEmergency, lightState, hasEmergencyCycleCompleted, setLiveStats, pedestrians, vehicles, emergencyVehicle.progress, emergencyVehicle.path]);

  useEffect(() => {
    if (hasEmergencyCycleCompleted) {
      onEmergencyCycleComplete();
    }
  }, [hasEmergencyCycleCompleted, onEmergencyCycleComplete]);
  

  const getRotation = (from: {x:number, y:number}, to: {x:number, y:number}) => {
    if (to.x > from.x) return 90;
    if (to.x < from.x) return -90;
    if (to.y > from.y) return 180;
    if (to.y < from.y) return 0;
    return 0;
  }

  const vehiclePositions = useMemo(() => vehicles.map(v => {
      const currentSegment = Math.floor(v.progress);
      const segmentProgress = v.progress - currentSegment;
      const from = intersectionMap.get(v.path[currentSegment]);
      const to = intersectionMap.get(v.path[(currentSegment + 1) % v.path.length]);

      if (!from || !to) return { id: v.id, x: -100, y: -100, rotation: 0, status: v.status, target: null };

      const x = from.x + (to.x - from.x) * segmentProgress;
      const y = from.y + (to.y - from.y) * segmentProgress;
      const rotation = getRotation(from, to);
      const target = to;
      
      return { id: v.id, x, y, rotation, status: v.status, target };
  }), [vehicles, intersectionMap]);

  const emergencyVehiclePosition = useMemo(() => {
    if (!isEmergency || emergencyVehicle.path.length === 0) return null;
    const v = emergencyVehicle;
    const currentSegment = Math.floor(v.progress);
    const segmentProgress = v.progress - currentSegment;
    if(currentSegment >= v.path.length - 1) return null;

    const from = intersectionMap.get(v.path[currentSegment]);
    const to = intersectionMap.get(v.path[currentSegment + 1]);

    if (!from || !to) return { id: v.id, x: -100, y: -100, rotation: 0 };

    const x = from.x + (to.x - from.x) * segmentProgress;
    const y = from.y + (to.y - from.y) * segmentProgress;
    const rotation = getRotation(from, to);
    
    return { id: v.id, x, y, rotation };
  }, [emergencyVehicle, intersectionMap, isEmergency]);

  const pedestrianPositions = useMemo(() => pedestrians.map(p => {
    const intersection = intersectionMap.get(p.intersectionId);
    if (!intersection) return null;

    const crosswalkWidth = 40;
    const offset = (p.progress - 0.5) * crosswalkWidth;
    
    const x = p.isVertical ? intersection.x - 20 : intersection.x + offset;
    const y = p.isVertical ? intersection.y + offset : intersection.y - 20;

    return { id: p.id, x, y };
  }).filter(Boolean), [pedestrians, intersectionMap]);

  const incidentLocation = useMemo(() => {
    if (!incident?.incidentDetected) return null;
    const locationStr = incident.location.toLowerCase();
    const found = intersections.find(i => locationStr.includes(i.id.toLowerCase()));
    return found || intersections[4]; // Default to center
  }, [incident]);

  return (
    <div className="flex h-full w-full flex-col items-center justify-center p-4">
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
      <div className='absolute top-4 left-4 z-10'>
        <Button onClick={resetSimulation} variant='secondary' size='sm'>Reset Simulation</Button>
      </div>
      <svg viewBox="0 0 600 600" className="h-full w-full max-w-[600px] max-h-[600px]">
        <defs>
          <marker id="arrowhead" markerWidth="5" markerHeight="3.5" refX="0" refY="1.75" orient="auto">
            <polygon points="0 0, 5 1.75, 0 3.5" fill="hsl(var(--foreground) / 0.5)" />
          </marker>
        </defs>
        {roads.map(road => {
          const from = intersections.find(i => i.id === road.from)!;
          const to = intersections.find(i => i.id === road.to)!;
          
          let isEmergencyRoad = false;
          if (isEmergency) {
            for (let i = 0; i < emergencyRoute.length - 1; i++) {
              if ((emergencyRoute[i] === road.from && emergencyRoute[i+1] === road.to) || (emergencyRoute[i] === road.to && emergencyRoute[i+1] === road.from)) {
                isEmergencyRoad = true;
                break;
              }
            }
          }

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
          
          const getNeighbor = (id:string, dx:number, dy:number) => {
              const current = intersectionMap.get(id);
              if (!current) return null;
              const neighbor = intersections.find(i => i.x === current.x + dx*200 && i.y === current.y + dy*200);
              return neighbor?.id || null;
          }

          const northNeighbor = getNeighbor(int.id, 0, -1);
          const southNeighbor = getNeighbor(int.id, 0, 1);
          const eastNeighbor = getNeighbor(int.id, 1, 0);
          const westNeighbor = getNeighbor(int.id, -1, 0);
          
          const isVerticalGreen = (northNeighbor || southNeighbor) && isSignalGreen(northNeighbor || int.id, southNeighbor || int.id);
          const isHorizontalGreen = (eastNeighbor || westNeighbor) && !isVerticalGreen;

          return (
          <g key={int.id}>
            <circle cx={int.x} cy={int.y} r="12" fill="hsl(var(--background))" />
            <circle cx={int.x} cy={int.y} r="10" fill="hsl(var(--secondary))" />
            { (northNeighbor || southNeighbor) && <TrafficLight x={int.x} y={int.y} active={isVerticalGreen} isEmergency={onEmergencyRoute} isVertical={true} /> }
            { (eastNeighbor || westNeighbor) && <TrafficLight x={int.x} y={int.y} active={isHorizontalGreen} isEmergency={onEmergencyRoute} isVertical={false} /> }
          </g>
        )})}

        {pedestrianPositions.map(pos => pos && <Pedestrian key={pos.id} x={pos.x} y={pos.y} />)}
        
        {vehiclePositions.map(pos => (
          <React.Fragment key={pos.id}>
            <VehicleComponent x={pos.x} y={pos.y} rotation={pos.rotation} status={pos.status} />
            {pos.target && (
              <line
                x1={pos.x}
                y1={pos.y}
                x2={pos.target.x}
                y2={pos.target.y}
                stroke="hsl(var(--foreground) / 0.5)"
                strokeWidth="1"
                strokeDasharray="2 3"
                markerEnd="url(#arrowhead)"
              />
            )}
          </React.Fragment>
        ))}
        
        {emergencyVehiclePosition && <EmergencyVehicle x={emergencyVehiclePosition.x} y={emergencyVehiclePosition.y} rotation={emergencyVehiclePosition.rotation} />}

        {incidentLocation && (
            <foreignObject x={incidentLocation.x - 15} y={incidentLocation.y - 15} width="30" height="30">
                <div className="flex h-full w-full items-center justify-center rounded-full bg-destructive/20 animate-pulse">
                    <TrafficCone className="h-5 w-5 text-destructive" />
                </div>
            </foreignObject>
        )}

        {isEmergency && emergencyRoute.length > 0 && emergencyVehicle.progress < 0.1 && (
             <foreignObject x={intersectionMap.get(emergencyRoute[0])!.x - 15} y={intersectionMap.get(emergencyRoute[0])!.y-15} width="30" height="30">
                 <div className="flex h-full w-full items-center justify-center rounded-full bg-primary/20">
                    <Zap className="h-5 w-5 text-primary" />
                 </div>
            </foreignObject>
        )}
      </svg>
    </div>
  );
}
