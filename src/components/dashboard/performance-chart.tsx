"use client";

import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from 'recharts';
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from '@/components/ui/chart';
import { performanceChartData } from '@/lib/data';

const chartConfig = {
  avgWaitTime: {
    label: 'Avg. Wait Time',
    color: 'hsl(var(--primary))',
  },
} satisfies ChartConfig;

export function PerformanceChart() {
  return (
    <ChartContainer config={chartConfig} className="h-[200px] w-full">
      <BarChart
        accessibilityLayer
        data={performanceChartData}
        margin={{
          top: 20,
          right: 0,
          left: -20,
          bottom: 0,
        }}
      >
        <CartesianGrid vertical={false} />
        <XAxis
          dataKey="time"
          tickLine={false}
          tickMargin={10}
          axisLine={false}
          stroke="hsl(var(--muted-foreground))"
          tickFormatter={(value) => value.slice(0, 5)}
        />
        <YAxis
          stroke="hsl(var(--muted-foreground))"
          tickFormatter={(value) => `${value}s`}
        />
        <ChartTooltip
          cursor={false}
          content={<ChartTooltipContent indicator="dot" />}
        />
        <Bar dataKey="avgWaitTime" fill="var(--color-avgWaitTime)" radius={4} />
      </BarChart>
    </ChartContainer>
  );
}
