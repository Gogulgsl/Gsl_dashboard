import { get, put } from './client';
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

export async function fetchQuizResults(year: string): Promise<QuizGroup[]> {
  const res = await get<{ quiz_results: QuizGroup[] }>('/quiz-results', { year });
  return res.quiz_results;
}

export async function fetchQuizResultsFlat(year: string): Promise<QuizResult[]> {
  const res = await get<{ quiz_results: QuizResult[] }>('/quiz-results/flat', { year });
  return res.quiz_results;
}

export async function updateQuizResult(id: number, data: Partial<QuizResult>): Promise<void> {
  await put(`/quiz-results/${id}`, data as Record<string, unknown>);
}
