import { useQuery } from '@tanstack/react-query';
import { fetchSchools, fetchStateDistribution } from '@/api/schools';
import type { School, StateDistribution } from '@/types';

export function useSchools(year: string, zone?: string, executive?: string, programme?: string) {
  return useQuery<School[]>({
    queryKey: ['schools', year, zone, executive, programme],
    queryFn: () => fetchSchools(year, zone, executive, programme),
    enabled: !!year,
  });
}

export function useStateDistribution(year: string, programme?: string) {
  return useQuery<StateDistribution[]>({
    queryKey: ['state-distribution', year, programme],
    queryFn: () => fetchStateDistribution(year, programme),
    enabled: !!year,
  });
}
