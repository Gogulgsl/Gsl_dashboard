import { useQuery } from '@tanstack/react-query';
import { fetchQuizResults, fetchQuizResultsFlat } from '@/api/quiz-results';
import type { QuizResult } from '@/types';

interface QuizGroup {
  level: number;
  mode: string;
  results: Array<{
    grade: number;
    avg_score: number;
    max_score: number;
    schools_participating: number | null;
    student_count: number | null;
  }>;
}

export function useQuizResults(year: string) {
  return useQuery<QuizGroup[]>({
    queryKey: ['quiz-results', year],
    queryFn: () => fetchQuizResults(year),
    enabled: !!year,
  });
}

export function useQuizResultsFlat(year: string) {
  return useQuery<QuizResult[]>({
    queryKey: ['quiz-results-flat', year],
    queryFn: () => fetchQuizResultsFlat(year),
    enabled: !!year,
  });
}
