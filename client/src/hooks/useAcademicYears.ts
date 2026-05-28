import { useQuery } from '@tanstack/react-query';
import { fetchAcademicYears } from '@/api/academic-years';
import type { AcademicYear } from '@/types';

export function useAcademicYears() {
  const query = useQuery<AcademicYear[]>({
    queryKey: ['academic-years'],
    queryFn: fetchAcademicYears,
    staleTime: 5 * 60 * 1000,
  });

  const currentYear = query.data?.find((y) => y.is_current) ?? query.data?.[0];

  return {
    ...query,
    years: query.data ?? [],
    currentYear,
  };
}
