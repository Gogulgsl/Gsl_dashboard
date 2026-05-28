import { get } from './client';
import type { ZoneSummary } from '@/types';

export async function fetchZoneSummary(year: string, programme?: string): Promise<ZoneSummary[]> {
  const res = await get<{ zones: ZoneSummary[] }>('/zones/summary', { year, programme });
  return res.zones;
}
