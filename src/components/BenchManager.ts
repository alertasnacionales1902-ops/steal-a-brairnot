import * as THREE from 'three';
import { Bench } from './Bench';

export class BenchManager {
  public benches: Bench[] = [];
  public group: THREE.Group;

  constructor() {
    this.group = new THREE.Group();
    this.createBenches();
  }

  private createBenches() {
    const configs = [
      // Central Road Promenade Benches
      { id: 'bench_center_left', position: new THREE.Vector3(-10.5, 0, 15), rotationY: Math.PI / 2 },
      { id: 'bench_center_right', position: new THREE.Vector3(10.5, 0, 15), rotationY: -Math.PI / 2 },

      // Shop & Garden Plazas
      { id: 'bench_shop', position: new THREE.Vector3(16.5, 0, -16), rotationY: Math.PI },
      { id: 'bench_east_garden', position: new THREE.Vector3(16.5, 0, 34), rotationY: 0 },

      // Code Terminal Plaza
      { id: 'bench_terminal', position: new THREE.Vector3(-16.5, 0, -16), rotationY: Math.PI },
      { id: 'bench_west_garden', position: new THREE.Vector3(-16.5, 0, 34), rotationY: 0 },

      // Cave & Mountain Entrance
      { id: 'bench_cave_left', position: new THREE.Vector3(-9.0, 0, -48), rotationY: Math.PI / 2 },
      { id: 'bench_cave_right', position: new THREE.Vector3(9.0, 0, -48), rotationY: -Math.PI / 2 },
    ];

    configs.forEach((cfg) => {
      const bench = new Bench(cfg);
      this.benches.push(bench);
      this.group.add(bench.group);
    });
  }

  public getBenchById(id: string): Bench | undefined {
    return this.benches.find((b) => b.id === id);
  }

  public getNearestBench(playerPos: THREE.Vector3, maxDist: number = 3.5): { bench: Bench; slot: number; dist: number } | null {
    let bestMatch: { bench: Bench; slot: number; dist: number } | null = null;
    let minDist = maxDist;

    for (const bench of this.benches) {
      const slotMatch = bench.getNearestAvailableSlot(playerPos, maxDist);
      if (slotMatch && slotMatch.dist < minDist) {
        minDist = slotMatch.dist;
        bestMatch = { bench, slot: slotMatch.slot, dist: slotMatch.dist };
      }
    }

    return bestMatch;
  }

  public updatePrompts(playerPos: THREE.Vector3, isPlayerSitting: boolean) {
    for (const bench of this.benches) {
      const d = Math.hypot(playerPos.x - bench.position.x, playerPos.z - bench.position.z);
      if (!isPlayerSitting && d < 3.2) {
        const canSit = !bench.isBothOccupied();
        bench.setPromptVisible(true, canSit);
      } else {
        bench.setPromptVisible(false);
      }
    }
  }

  // Solid collision with benches so players don't walk through them
  public resolveCollision(position: THREE.Vector3, radius: number = 0.8): void {
    for (const bench of this.benches) {
      const bx = bench.position.x;
      const bz = bench.position.z;
      const dist = Math.hypot(position.x - bx, position.z - bz);
      if (dist < 2.2) {
        // Approximate box collision in world space
        const halfW = 1.9;
        const halfD = 0.8;
        const cos = Math.cos(bench.rotationY);
        const sin = Math.sin(bench.rotationY);

        const dx = position.x - bx;
        const dz = position.z - bz;

        // Rotate into local space
        const localX = cos * dx + sin * dz;
        const localZ = -sin * dx + cos * dz;

        if (Math.abs(localX) < halfW + radius && Math.abs(localZ) < halfD + radius) {
          const overlapX = (halfW + radius) - Math.abs(localX);
          const overlapZ = (halfD + radius) - Math.abs(localZ);

          if (overlapX < overlapZ) {
            const pushX = (localX > 0 ? 1 : -1) * overlapX;
            position.x += cos * pushX;
            position.z += sin * pushX;
          } else {
            const pushZ = (localZ > 0 ? 1 : -1) * overlapZ;
            position.x += -sin * pushZ;
            position.z += cos * pushZ;
          }
        }
      }
    }
  }
}
