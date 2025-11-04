'use client';

import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from 'recharts';
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from '@/components/ui/chart';

const chartData = [
    { time: '00:00', avgWaitTime: 45 },
    { time: '03:00', avgWaitTime: 30 },
    { time: '06:00', avgWaitTime: 55 },
    { time: '09:00', avgWaitTime: 70 },
    { time: '12:00', avgWaitTime: 65 },
    { time: '15:00', avgWaitTime: 75 },
    { time: '18:00', avgWaitTime: 85 },
    { time: '21:00', avgWaitTime: 50 },
];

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
        data={chartData}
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
