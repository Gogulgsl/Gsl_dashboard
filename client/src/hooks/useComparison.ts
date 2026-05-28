import { useQuery } from '@tanstack/react-query';
import { fetchComparison } from '@/api/comparison';
import type { ComparisonData } from '@/types';

export function useComparison(year1: string, year2: string) {
  return useQuery<ComparisonData>({
    queryKey: ['comparison', year1, year2],
    queryFn: () => fetchComparison(year1, year2),
    enabled: !!year1 && !!year2,
  });
}
