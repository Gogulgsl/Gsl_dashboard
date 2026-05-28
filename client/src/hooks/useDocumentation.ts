import { useQuery } from '@tanstack/react-query';
import { fetchDocumentation, fetchDocCoverage } from '@/api/documentation';
import type { DocumentationItem, DocCoverage } from '@/types';

interface DocData {
  categories: Record<string, DocumentationItem[]>;
  coverage: DocCoverage;
}

export function useDocumentation(year: string) {
  return useQuery<DocData>({
    queryKey: ['documentation', year],
    queryFn: () => fetchDocumentation(year),
    enabled: !!year,
  });
}

export function useDocCoverage(year: string) {
  return useQuery<DocCoverage>({
    queryKey: ['doc-coverage', year],
    queryFn: () => fetchDocCoverage(year),
    enabled: !!year,
  });
}
