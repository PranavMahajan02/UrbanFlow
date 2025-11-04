export const defaultIncidentData = {
  sensorData:
    'Location: Oak Street & 5th Avenue, Traffic Density: 95%, Average Speed: 5 mph, Anomaly: Sudden stop detected.',
  historicalData:
    'This intersection has a high rate of rear-end collisions, especially during evening rush hour (4-6 PM).',
  currentEvents: 'Downtown concert ending in 30 minutes, expected increase in traffic.',
};

export const defaultCongestionData = {
  historicalData:
    'Friday afternoons typically see a 50% increase in traffic volume on this corridor.',
  currentEvents: 'Major sporting event at the city stadium starting at 7 PM.',
  realTimeSensorInput:
    'Current traffic volume at 80% capacity, average speed has dropped by 15% in the last hour.',
};

export const defaultPedestrianData = {
  pedestrianCrossingRequest: true,
  publicTransportationSchedule:
    'Bus #12 arrives at this stop every 15 minutes, next arrival in 2 minutes.',
  currentSignalTimings: 'North-South: 60s green, East-West: 30s green.',
  intersectionDescription:
    'Four-lane intersection with a hospital on the northeast corner and a school on the southwest corner.',
};

export const performanceChartData = [
    { time: '00:00', avgWaitTime: 45 },
    { time: '03:00', avgWaitTime: 30 },
    { time: '06:00', avgWaitTime: 55 },
    { time: '09:00', avgWaitTime: 70 },
    { time: '12:00', avgWaitTime: 65 },
    { time: '15:00', avgWaitTime: 75 },
    { time: '18:00', avgWaitTime: 85 },
    { time: '21:00', avgWaitTime: 50 },
];
