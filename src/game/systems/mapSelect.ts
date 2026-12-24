import { DEFAULT_MAP, MAPS } from '../config/maps';
import type { MapDefinition } from '../../types';

/** Reads `?map=N` from a query string; anything but a whole number 1..10 gives map 1. */
export function mapFromSearch(search: string): MapDefinition {
  const value = new URLSearchParams(search).get('map');
  if (value === null || !/^\d+$/.test(value)) return DEFAULT_MAP;
  return MAPS.find((m) => m.number === Number(value)) ?? DEFAULT_MAP;
}
