// Simple Priority Queue implementation for Dijkstra's algorithm
class PriorityQueue {
    private collection: { id: string, priority: number }[] = [];
  
    enqueue(element: string, priority: number) {
      if (this.isEmpty()) {
        this.collection.push({ id: element, priority });
      } else {
        let added = false;
        for (let i = 1; i <= this.collection.length; i++) {
          if (priority < this.collection[i - 1].priority) {
            this.collection.splice(i - 1, 0, { id: element, priority });
            added = true;
            break;
          }
        }
        if (!added) {
          this.collection.push({ id: element, priority });
        }
      }
    }
  
    dequeue() {
      return this.collection.shift();
    }
  
    isEmpty() {
      return this.collection.length === 0;
    }
  }
  
  type Intersection = { id: string; x: number; y: number };
  type Road = { id: string; from: string; to: string };
  
  export const dijkstra = (
    startNode: string,
    endNode: string,
    intersections: Intersection[],
    roads: Road[]
  ): string[] => {
    const distances: { [node: string]: number } = {};
    const prev: { [node: string]: string | null } = {};
    const pq = new PriorityQueue();
  
    const adj: { [key: string]: string[] } = {};
    intersections.forEach(i => adj[i.id] = []);
    roads.forEach(r => {
        adj[r.from].push(r.to);
        adj[r.to].push(r.from);
    });
  
    intersections.forEach(intersection => {
      distances[intersection.id] = Infinity;
      prev[intersection.id] = null;
    });
  
    distances[startNode] = 0;
    pq.enqueue(startNode, 0);
  
    while (!pq.isEmpty()) {
      const currentNode = pq.dequeue();
  
      if (!currentNode || currentNode.id === endNode) {
        break;
      }
  
      adj[currentNode.id].forEach(neighbor => {
        // In this simple graph, weight of each edge is 1
        const newDist = distances[currentNode.id] + 1;
  
        if (newDist < distances[neighbor]) {
          distances[neighbor] = newDist;
          prev[neighbor] = currentNode.id;
          pq.enqueue(neighbor, newDist);
        }
      });
    }
  
    const path: string[] = [];
    let current: string | null = endNode;
    while (current) {
      path.unshift(current);
      current = prev[current];
    }
  
    if (path[0] === startNode) {
      return path;
    }
  
    return []; // Return empty array if no path is found
  };
  