export interface AcademicYear {
  id: number;
  label: string;
  is_current: boolean;
  sort_order: number;
}

export interface School {
  id: number;
  name: string;
  city: string;
  state: string;
  board: string;
  school_code: string | null;
  zone_id: number;
  executive_id: number;
  zone_name: string;
  executive_name: string;
  student_count: number;
}

export interface ZoneSummary {
  zone_name: string;
  school_count: number;
  student_count: number;
  executives: string[];
}

export interface QuizResult {
  id: number;
  level: number;
  mode: string;
  grade: number;
  avg_score: number;
  max_score: number;
}

export interface DocumentationItem {
  id: number;
  category: string;
  sub_category: string | null;
  document_name: string;
  level: string | null;
  owner: string | null;
  is_available: boolean;
  link: string | null;
}

export interface DocCoverage {
  total: number;
  available: number;
  unavailable: number;
  pct: number;
}

export interface OverviewStats {
  total_schools: number;
  total_students: number;
  total_states: number;
  total_zones: number;
  total_executives: number;
  doc_coverage_pct: number;
  quiz_schools: number;
  ylp_teams: number;
}

export interface YLPTeam {
  id: number;
  name: string;
  recording_url: string | null;
}

export interface CategoryCompletion {
  category: string;
  total: number;
  available: number;
  pct: number;
}

export interface ComparisonData {
  years: [string, string];
  schools: Record<string, number>;
  students: Record<string, number>;
  doc_coverage: Record<string, { total: number; available: number; pct: number }>;
  category_completion: Record<string, CategoryCompletion[]>;
}

export interface StateDistribution {
  state: string;
  count: number;
}

export interface StemSchoolDetail {
  id: number;
  school_name: string;
  city: string | null;
  zone_name: string;
  executive_name: string | null;
  school_code: string | null;
  mou_signed: boolean;
  collaboration_year: string | null;
  mou_signed_year: string | null;
  rapport_status: boolean;
  started_sessions: boolean;
  trainer_name: string | null;
  trainer_login_created: boolean;
  adoption_created: boolean;
  trainer_dashboard: string | null;
  notes: string | null;
  source_sheet: string;
}

export interface StemSummary {
  total_schools: number;
  mou_signed_count: number;
  sessions_started_count: number;
  adoption_count: number;
}
