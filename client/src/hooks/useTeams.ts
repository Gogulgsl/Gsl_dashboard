import { useQuery } from '@tanstack/react-query';
import { fetchTeams } from '@/api/teams';
import type { YLPTeam } from '@/types';

export function useTeams(year: string) {
  return useQuery<YLPTeam[]>({
    queryKey: ['teams', year],
    queryFn: () => fetchTeams(year),
    enabled: !!year,
  });
}
