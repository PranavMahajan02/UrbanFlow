export const intersections = [
    { id: 'A1', x: 100, y: 100 }, { id: 'B1', x: 300, y: 100 }, { id: 'C1', x: 500, y: 100 },
    { id: 'A2', x: 100, y: 300 }, { id: 'B2', x: 300, y: 300 }, { id: 'C2', x: 500, y: 300 },
    { id: 'A3', x: 100, y: 500 }, { id: 'B3', x: 300, y: 500 }, { id: 'C3', x: 500, y: 500 },
  ];
  export const roads = [
    { id: 'r1', from: 'A1', to: 'B1' }, { id: 'r2', from: 'B1', to: 'C1' },
    { id: 'r3', from: 'A2', to: 'B2' }, { id: 'r4', from: 'B2', to: 'C2' },
    { id: 'r5', from: 'A3', to: 'B3' }, { id: 'r6', from: 'B3', to: 'C3' },
    { id: 'r7', from: 'A1', to: 'A2' }, { id: 'r8', from: 'A2', to: 'A3' },
    { id: 'r9', from: 'B1', to: 'B2' }, { id: 'r10', from: 'B2', to: 'B3' },
    { id: 'r11', from: 'C1', to: 'C2' }, { id: 'r12', from: 'C2', to: 'C3' },
  ];
  
  // This is now deprecated and will be calculated dynamically.
  // export const emergencyRoute = ['A3', 'A2', 'A1', 'B1', 'C1', 'C2', 'C3'];
  
