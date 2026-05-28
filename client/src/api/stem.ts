import { get } from './client';
import type { StemSchoolDetail, StemSummary } from '@/types';

interface StemResponse {
  schools: StemSchoolDetail[];
  summary: StemSummary;
}

export async function fetchStemDetails(zone?: string, executive?: string): Promise<StemResponse> {
  return get<StemResponse>('/stem', { zone, executive });
}
