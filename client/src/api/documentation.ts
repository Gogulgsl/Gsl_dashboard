import { get, put } from './client';
import type { DocumentationItem, DocCoverage } from '@/types';

interface DocResponse {
  categories: Record<string, DocumentationItem[]>;
  coverage: DocCoverage;
}

export async function fetchDocumentation(year: string): Promise<DocResponse> {
  return get<DocResponse>('/documentation', { year });
}

export async function updateDocItem(id: number, data: Partial<DocumentationItem>): Promise<void> {
  await put(`/documentation/${id}`, data as Record<string, unknown>);
}

export async function fetchDocCoverage(year: string): Promise<DocCoverage> {
  const res = await get<{ total: number; available: number; unavailable: number; pct: number }>('/documentation/coverage', { year });
  return res;
}
