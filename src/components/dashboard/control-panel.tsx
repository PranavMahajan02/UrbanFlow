'use client';

import {
  SidebarContent,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarFooter,
  SidebarSeparator,
} from '@/components/ui/sidebar';
import { Accordion } from '@/components/ui/accordion';
import { Button } from '@/components/ui/button';
import { Zap, RefreshCw } from 'lucide-react';
import { IncidentForm } from './incident-form';
import { CongestionForm } from './congestion-form';
import { PedestrianForm } from './pedestrian-form';
import { PerformanceChart } from './performance-chart';
import type {
  IncidentDetectionOutput,
  PredictCongestionOutput,
  IncorporatePedestrianAndTransitOutput,
  LiveStats,
} from '@/lib/types';
import { MapLegend } from './map-legend';
import { LiveStatsView } from './live-stats';

type ControlPanelProps = {
  onIncidentResponse: (data: IncidentDetectionOutput) => void;
  onCongestionResponse: (data: PredictCongestionOutput) => void;
  onPedestrianResponse: (
    data: IncorporatePedestrianAndTransitOutput
  ) => void;
  onEmergencyToggle: () => void;
  isEmergencyActive: boolean;
  onClear: () => void;
  liveStats: LiveStats;
};

export function ControlPanel({
  onIncidentResponse,
  onCongestionResponse,
  onPedestrianResponse,
  onEmergencyToggle,
  isEmergencyActive,
  onClear,
  liveStats,
}: ControlPanelProps) {
  return (
    <>
      <SidebarHeader>
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold">Controls</h2>
          <Button
            variant="ghost"
            size="icon"
            onClick={onClear}
            title="Clear Map State"
          >
            <RefreshCw className="h-4 w-4" />
          </Button>
        </div>
      </SidebarHeader>
      <SidebarSeparator />
      <SidebarContent className="p-0">
        <SidebarGroup>
          <Button
            onClick={onEmergencyToggle}
            className="w-full"
            variant={isEmergencyActive ? 'destructive' : 'outline'}
          >
            <Zap className="mr-2 h-4 w-4" />
            {isEmergencyActive
              ? 'Disable Emergency Path'
              : 'Dispatch Emergency Vehicle'}
          </Button>
        </SidebarGroup>

        <Accordion type="single" collapsible className="w-full px-2">
          <IncidentForm onIncidentResponse={onIncidentResponse} />
          <CongestionForm onCongestionResponse={onCongestionResponse} />
          <PedestrianForm onPedestrianResponse={onPedestrianResponse} />
        </Accordion>
        
        <SidebarGroup>
            <SidebarGroupLabel>Live Statistics</SidebarGroupLabel>
            <LiveStatsView stats={liveStats} />
        </SidebarGroup>

        <SidebarGroup>
          <SidebarGroupLabel>Performance</SidebarGroupLabel>
          <PerformanceChart />
        </SidebarGroup>
      </SidebarContent>
      <SidebarSeparator />
      <SidebarFooter>
        <MapLegend />
      </SidebarFooter>
    </>
  );
}
