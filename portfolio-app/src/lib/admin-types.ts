import type { SettingsValues } from "./admin-schemas";

export type ProfileRecord = {
  id: number;
  name: string;
  title: string;
  tagline: string;
  about: string;
  photo_url: string | null;
  cv_url: string | null;
  email: string | null;
  github: string | null;
  linkedin: string | null;
  settings: SettingsValues;
};

export type SkillRecord = {
  id: string;
  name: string;
  category: string;
  icon_url: string | null;
  sort_order: number;
};

export type ProjectRecord = {
  id: string;
  title: string;
  description: string;
  role: string;
  tech_stack: string[];
  github_url: string | null;
  live_url: string | null;
  image_url: string | null;
  featured: boolean;
  sort_order: number;
  created_at: string;
};

export type LearningLogRecord = {
  id: string;
  date: string;
  title: string;
  notes: string;
  created_at: string;
};

export type DashboardData = {
  profile: ProfileRecord | null;
  skills: SkillRecord[];
  projects: ProjectRecord[];
  learningLog: LearningLogRecord[];
  loadError: string | null;
};

export type ActionResult = {
  success: boolean;
  message: string;
};