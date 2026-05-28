import { useQuery } from '@tanstack/react-query';
import { fetchZoneSummary } from '@/api/zones';
import type { ZoneSummary } from '@/types';

export function useZoneSummary(year: string, programme?: string) {
  return useQuery<ZoneSummary[]>({
    queryKey: ['zone-summary', year, programme],
    queryFn: () => fetchZoneSummary(year, programme),
    enabled: !!year,
  });
}
