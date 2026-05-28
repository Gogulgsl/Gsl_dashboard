import { get, put } from './client';
import type { School, StateDistribution } from '@/types';

export async function fetchSchools(
  year: string,
  zone?: string,
  executive?: string,
  programme?: string,
): Promise<School[]> {
  const res = await get<{ schools: School[] }>('/schools', { year, zone, executive, programme });
  return res.schools;
}

export async function updateSchool(id: number, data: Partial<School>): Promise<void> {
  await put(`/schools/${id}`, data as Record<string, unknown>);
}

export async function fetchStateDistribution(year: string, programme?: string): Promise<StateDistribution[]> {
  const res = await get<{ distribution: StateDistribution[] }>('/schools/state-distribution', { year, programme });
  return res.distribution;
}
