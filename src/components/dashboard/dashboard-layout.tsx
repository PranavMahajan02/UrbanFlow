"use client";

import { useState } from 'react';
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

export function DashboardLayout() {
  const [incident, setIncident] = useState<IncidentDetectionOutput | null>(
    null
  );
  const [congestion, setCongestion] =
    useState<PredictCongestionOutput | null>(null);
  const [isEmergency, setEmergency] = useState(false);
  const [pedestrian, setPedestrian] =
    useState<IncorporatePedestrianAndTransitOutput | null>(null);

  const handleClear = () => {
    setIncident(null);
    setCongestion(null);
    setEmergency(false);
    setPedestrian(null);
  };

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
            />
          </Sidebar>
          <SidebarInset className="flex-1 overflow-auto bg-background">
            <MapView
              incident={incident}
              congestion={congestion}
              isEmergency={isEmergency}
            />
          </SidebarInset>
        </div>
      </div>
    </SidebarProvider>
  );
}
