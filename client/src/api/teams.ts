import { get, put } from './client';
import type { YLPTeam } from '@/types';

export async function fetchTeams(year: string): Promise<YLPTeam[]> {
  const res = await get<{ teams: YLPTeam[] }>('/teams', { year });
  return res.teams;
}

export async function updateTeam(id: number, data: Partial<YLPTeam>): Promise<void> {
  await put(`/teams/${id}`, data as Record<string, unknown>);
}
