'use client';
import type { LiveStats } from "@/lib/types";
import { Card, CardContent } from "@/components/ui/card";
import { Users, Car, Timer, Route, Siren } from "lucide-react";

type LiveStatsProps = {
    stats: LiveStats;
}

export function LiveStatsView({ stats }: LiveStatsProps) {
    const statItems = [
        { icon: <Timer />, label: "Avg. Wait", value: `${stats.avgWaitTime.toFixed(0)}s` },
        { icon: <Route />, label: "Total Trips", value: stats.totalTrips },
        { icon: <Car />, label: "Vehicles", value: stats.vehiclesOnRoad },
        { icon: <Users />, label: "Pedestrians", value: stats.pedestriansCrossed },
        { icon: <Siren />, label: "Emergencies", value: stats.emergencyVehiclesCleared },
    ];

    return (
        <div className="p-2">
            <Card>
                <CardContent className="p-2">
                    <div className="grid grid-cols-2 gap-2 text-center">
                        {statItems.map((item, index) => (
                            <div key={index} className="flex flex-col items-center justify-center space-y-1 rounded-md bg-secondary p-2">
                                <div className="text-muted-foreground">{item.icon}</div>
                                <div className="text-xs text-muted-foreground">{item.label}</div>
                                <div className="text-sm font-bold">{item.value}</div>
                            </div>
                        ))}
                    </div>
                </CardContent>
            </Card>
        </div>
    )
}
