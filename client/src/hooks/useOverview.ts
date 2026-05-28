import { useQuery } from '@tanstack/react-query';
import { fetchOverview } from '@/api/overview';
import type { OverviewStats } from '@/types';

export function useOverview(year: string, programme?: string) {
  return useQuery<OverviewStats>({
    queryKey: ['overview', year, programme],
    queryFn: () => fetchOverview(year, programme),
    enabled: !!year,
  });
}
