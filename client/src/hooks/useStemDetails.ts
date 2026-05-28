import { useQuery } from '@tanstack/react-query';
import { fetchStemDetails } from '@/api/stem';
import type { StemSchoolDetail, StemSummary } from '@/types';

export function useStemDetails(zone?: string, executive?: string) {
  return useQuery<{ schools: StemSchoolDetail[]; summary: StemSummary }>({
    queryKey: ['stem-details', zone, executive],
    queryFn: () => fetchStemDetails(zone, executive),
  });
}
