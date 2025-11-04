'use client';

import { useState, useEffect, useCallback } from 'react';
import {
  SidebarProvider,
  Sidebar,
  SidebarInset,
} from '@/components/ui/sidebar';
import { Header } from '@/components/dashboard/header';
import { ControlPanel } from '@/components/dashboard/control-panel';
import { MapView } from '@/components/dashboard/map-view';
import type {
  IncidentDetectionOutput,
  PredictCongestionOutput,
  IncorporatePedestrianAndTransitOutput,
} from '@/lib/types';
import type { LiveStats } from '@/lib/types';

const INITIAL_STATS: LiveStats = {
  avgWaitTime: 0,
  totalTrips: 0,
  vehiclesOnRoad: 0,
  pedestriansCrossed: 0,
  emergencyVehiclesCleared: 0,
};

const emergencyScenarios = [
    { start: 'A3', end: 'C3' },
    { start: 'A1', end: 'C3' },
    { start: 'C1', end: 'A3' },
    { start: 'B1', end: 'B3' },
];

export function DashboardLayout() {
  const [incident, setIncident] = useState<IncidentDetectionOutput | null>(
    null
  );
  const [congestion, setCongestion] =
    useState<PredictCongestionOutput | null>(null);
  const [emergency, setEmergency] = useState<{active: boolean; start: string, end: string} | null>(null);
  const [pedestrian, setPedestrian] =
    useState<IncorporatePedestrianAndTransitOutput | null>(null);
  const [liveStats, setLiveStats] = useState<LiveStats>(INITIAL_STATS);
  const [emergencyTimer, setEmergencyTimer] = useState<NodeJS.Timeout | null>(null);
  const [mapResetKey, setMapResetKey] = useState(0);

  const handleClear = () => {
    setIncident(null);
    setCongestion(null);
    setEmergency(null);
    setPedestrian(null);
    setLiveStats(INITIAL_STATS);
    setMapResetKey(prev => prev + 1); // This will trigger a re-render of the map view
    if (emergencyTimer) clearTimeout(emergencyTimer);
    // Restart the automatic sequence after a manual clear
    const newTimer = setTimeout(startEmergencySequence, 30000);
    setEmergencyTimer(newTimer);
  };
  
  const startEmergencySequence = useCallback(() => {
    const randomScenario = emergencyScenarios[Math.floor(Math.random() * emergencyScenarios.length)];
    setEmergency({ active: true, ...randomScenario }); // Vehicle starts with a random scenario
  }, []);

  const handleEmergencyCycleComplete = useCallback(() => {
    setEmergency(null); // Vehicle stops
    setLiveStats(prev => ({...prev, emergencyVehiclesCleared: prev.emergencyVehiclesCleared + 1}));
    const restartTimer = setTimeout(() => {
        startEmergencySequence();
    }, 15000); // Restart after 15 seconds
    setEmergencyTimer(restartTimer);
  }, [startEmergencySequence]);

  useEffect(() => {
    // Start the first emergency sequence 30 seconds after the component mounts
    const initialTimer = setTimeout(() => {
      startEmergencySequence();
    }, 30000);
    setEmergencyTimer(initialTimer);

    // Cleanup timers on component unmount
    return () => {
      if (emergencyTimer) clearTimeout(emergencyTimer);
      if (initialTimer) clearTimeout(initialTimer);
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // Run only once on mount

  const handleEmergencyToggle = () => {
      if (emergency) {
          setEmergency(null);
      } else {
          const randomScenario = emergencyScenarios[Math.floor(Math.random() * emergencyScenarios.length)];
          setEmergency({ active: true, ...randomScenario });
      }
  }

  return (
    <SidebarProvider>
      <div className="flex h-dvh w-full flex-col">
        <Header />
        <div className="flex flex-1 overflow-hidden">
          <Sidebar collapsible="icon" className="border-r" variant="sidebar">
            <ControlPanel
              onEmergencyToggle={handleEmergencyToggle}
              isEmergencyActive={!!emergency?.active}
              onClear={handleClear}
              liveStats={liveStats}
            />
          </Sidebar>
          <SidebarInset className="flex-1 overflow-auto bg-background">
            <MapView
              key={mapResetKey}
              incident={incident}
              congestion={congestion}
              emergency={emergency}
              setLiveStats={setLiveStats}
              onEmergencyCycleComplete={handleEmergencyCycleComplete}
            />
          </SidebarInset>
        </div>
      </div>
    </SidebarProvider>
  );
}
