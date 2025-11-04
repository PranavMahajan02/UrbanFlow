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
};

export function DashboardLayout() {
  const [incident, setIncident] = useState<IncidentDetectionOutput | null>(
    null
  );
  const [congestion, setCongestion] =
    useState<PredictCongestionOutput | null>(null);
  const [isEmergency, setEmergency] = useState(false);
  const [pedestrian, setPedestrian] =
    useState<IncorporatePedestrianAndTransitOutput | null>(null);
  const [liveStats, setLiveStats] = useState<LiveStats>(INITIAL_STATS);
  const [emergencyTimer, setEmergencyTimer] = useState<NodeJS.Timeout | null>(null);

  const handleClear = () => {
    setIncident(null);
    setCongestion(null);
    setEmergency(false);
    setPedestrian(null);
    setLiveStats(INITIAL_STATS);
    if (emergencyTimer) clearTimeout(emergencyTimer);
    // Restart the automatic sequence after a manual clear
    const newTimer = setTimeout(startEmergencySequence, 30000);
    setEmergencyTimer(newTimer);
  };
  
  const startEmergencySequence = useCallback(() => {
    setEmergency(true); // Vehicle starts
  }, []);

  const handleEmergencyCycleComplete = useCallback(() => {
    setEmergency(false); // Vehicle stops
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

  return (
    <SidebarProvider>
      <div className="flex h-dvh w-full flex-col">
        <Header />
        <div className="flex flex-1 overflow-hidden">
          <Sidebar collapsible="icon" className="border-r" variant="sidebar">
            <ControlPanel
              onIncidentResponse={setIncident}
              onCongestionResponse={setCongestion}
              onPedestrianResponse={setPedestrian}
              onEmergencyToggle={() => setEmergency((prev) => !prev)}
              isEmergencyActive={isEmergency}
              onClear={handleClear}
              liveStats={liveStats}
            />
          </Sidebar>
          <SidebarInset className="flex-1 overflow-auto bg-background">
            <MapView
              incident={incident}
              congestion={congestion}
              isEmergency={isEmergency}
              setLiveStats={setLiveStats}
              onEmergencyCycleComplete={handleEmergencyCycleComplete}
            />
          </SidebarInset>
        </div>
      </div>
    </SidebarProvider>
  );
}
