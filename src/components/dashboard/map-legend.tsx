import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Zap, TrafficCone } from 'lucide-react';

const legendItems = [
  {
    icon: <div className="h-3 w-3 rounded-full bg-destructive" />,
    text: 'High Congestion',
  },
  {
    icon: <div className="h-3 w-3 rounded-full bg-yellow-400" />,
    text: 'Medium Congestion',
  },
  {
    icon: <div className="h-3 w-3 rounded-full bg-green-500" />,
    text: 'Low Congestion',
  },
  {
    icon: <TrafficCone className="h-4 w-4 text-orange-500" />,
    text: 'Incident',
  },
  { icon: <Zap className="h-4 w-4 text-blue-500" />, text: 'Emergency Route' },
];

export function MapLegend() {
  return (
    <Card className="border-none bg-transparent shadow-none">
      <CardHeader className="p-2">
        <CardTitle className="text-base">Legend</CardTitle>
      </CardHeader>
      <CardContent className="p-2 pt-0">
        <div className="space-y-2 pb-4">
          {legendItems.map((item, index) => (
            <div key={index} className="flex items-center gap-2">
              <div className="flex w-4 items-center justify-center">
                {item.icon}
              </div>
              <span className="text-xs text-muted-foreground">{item.text}</span>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
