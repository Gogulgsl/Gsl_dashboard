import { get } from './client';
import type { OverviewStats } from '@/types';

export function fetchOverview(year: string, programme?: string): Promise<OverviewStats> {
  return get<OverviewStats>('/overview', { year, programme });
}
