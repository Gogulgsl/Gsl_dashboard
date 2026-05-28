import { get } from './client';
import type { ComparisonData } from '@/types';

export function fetchComparison(year1: string, year2: string): Promise<ComparisonData> {
  return get<ComparisonData>('/comparison', { year1, year2 });
}
