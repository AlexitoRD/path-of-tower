import type { MapDefinition, Point } from '../../types';
import { distanceToRoad, getRoadPath } from './road';
import { getScenery, type Obstacle } from './scenery';

export const TOWER_FOOTPRINT_RADIUS = 16;

/** True when the footprint is on the map and clear of the road (ignores obstacles). */
export function isClearOfRoad(map: MapDefinition, p: Point): boolean {
  const r = TOWER_FOOTPRINT_RADIUS;
  if (p.x < r || p.y < r || p.x > map.width - r || p.y > map.height - r) return false;
  return distanceToRoad(getRoadPath(map), p) >= map.roadWidth / 2 + r;
}

/**
 * True when a tower's whole footprint is on the map, clear of the road and clear of
 * every large obstacle. Touching exactly is allowed. Small decoration never matters.
 */
export function isBuildable(map: MapDefinition, p: Point): boolean {
  if (!isClearOfRoad(map, p)) return false;
  return !overlapsObstacle(getScenery(map).obstacles, p);
}

/** True when a tower's footprint at p overlaps any obstacle circle. Touching is not overlapping. */
export function overlapsObstacle(obstacles: Obstacle[], p: Point): boolean {
  return obstacles.some((o) => {
    const reach = o.radius + TOWER_FOOTPRINT_RADIUS;
    const dx = p.x - o.x;
    const dy = p.y - o.y;
    return dx * dx + dy * dy < reach * reach;
  });
}
