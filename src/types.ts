export type Page = 'entrance' | 'dashboard' | 'curriculum' | 'glossary' | 'achievements' | 'settings' | 'simulator';

export interface StudentProfile {
  id: string;
  email: string;
  full_name: string;
  specialty: string; // e.g. "General Customer Service", "Technical Support", "Sales"
  goal_pace: string; // e.g. "130-160 WPM"
  created_at?: string;
}

export interface CourseProgress {
  student_id?: string;
  unit_id: string;
  quiz_score: number;
  completed_at: string;
}

export interface LeaderboardEntry {
  rank: number;
  name: string;
  email: string;
  completedUnits: number;
  avgScore: number;
  specialty: string;
  isCurrentUser?: boolean;
}
