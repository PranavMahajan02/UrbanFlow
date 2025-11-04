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
import type { LiveStats } from '@/lib/types';
import { MapLegend } from './map-legend';
import { LiveStatsView } from './live-stats';
import { PerformanceChart } from './performance-chart';

type ControlPanelProps = {
  onEmergencyToggle: () => void;
  isEmergencyActive: boolean;
  onClear: () => void;
  liveStats: LiveStats;
};

export function ControlPanel({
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
         <SidebarGroup>
            <Button
                variant="secondary"
                size="sm"
                onClick={onClear}
                className='w-full'
            >
                <RefreshCw className="mr-2 h-4 w-4" />
                Reset Simulation
            </Button>
        </SidebarGroup>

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
