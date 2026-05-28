import { get } from './client';
import type { AcademicYear } from '@/types';

export function fetchAcademicYears(): Promise<AcademicYear[]> {
  return get<AcademicYear[]>('/academic-years');
}
