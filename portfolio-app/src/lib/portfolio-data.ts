import { createClient } from "@supabase/supabase-js";
import type {
  LearningLogRecord,
  ProfileRecord,
  ProjectRecord,
  SkillRecord,
} from "./admin-types";

const sampleProfile: ProfileRecord = {
  id: 1,
  name: "Alex Morgan",
  title: "IT Undergraduate | Internship Candidate",
  tagline: "Building useful software through curiosity and steady iteration.",
  about:
    "I am an information technology undergraduate interested in full-stack development, accessible interfaces, and practical software that solves everyday problems.",
  photo_url: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=960&q=85",
  cv_url: null,
  email: "hello@example.com",
  github: "https://github.com",
  linkedin: "https://www.linkedin.com",
  settings: {
    show_hero: true,
    show_about: true,
    show_skills: true,
    show_projects: true,
    show_contact: true,
    show_learning_log: true,
    accent_color: "#91a7ff",
  },
};

const sampleSkills: SkillRecord[] = [
  { id: "sample-skill-01", name: "TypeScript", category: "Languages", icon_url: null, sort_order: 10 },
  { id: "sample-skill-02", name: "JavaScript", category: "Languages", icon_url: null, sort_order: 20 },
  { id: "sample-skill-03", name: "Python", category: "Languages", icon_url: null, sort_order: 30 },
  { id: "sample-skill-04", name: "React", category: "Frontend", icon_url: null, sort_order: 10 },
  { id: "sample-skill-05", name: "Next.js", category: "Frontend", icon_url: null, sort_order: 20 },
  { id: "sample-skill-06", name: "Node.js", category: "Backend", icon_url: null, sort_order: 10 },
  { id: "sample-skill-07", name: "PostgreSQL", category: "Backend", icon_url: null, sort_order: 20 },
  { id: "sample-skill-08", name: "Git", category: "Tools", icon_url: null, sort_order: 10 },
];

const sampleProjects: ProjectRecord[] = [
  {
    id: "sample-project-01",
    title: "Campus Flow",
    description: "A student-focused planner for classes, tasks, and campus events, built around a calm daily overview.",
    role: "Full-stack developer",
    tech_stack: ["Next.js", "TypeScript", "PostgreSQL"],
    github_url: null,
    live_url: null,
    image_url: "https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=1200&q=85",
    featured: true,
    sort_order: 10,
    created_at: "2026-01-15T00:00:00.000Z",
  },
  {
    id: "sample-project-02",
    title: "Study Circle",
    description: "A lightweight study-group finder that helps classmates coordinate around shared courses and free time.",
    role: "Frontend developer",
    tech_stack: ["React", "JavaScript", "CSS"],
    github_url: null,
    live_url: null,
    image_url: "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=1200&q=85",
    featured: false,
    sort_order: 20,
    created_at: "2026-01-15T00:00:00.000Z",
  },
  {
    id: "sample-project-03",
    title: "Open Notes",
    description: "A small collaborative note workspace for turning technical reading into searchable, shareable study material.",
    role: "Product and engineering",
    tech_stack: ["TypeScript", "Supabase", "Tailwind CSS"],
    github_url: null,
    live_url: null,
    image_url: "https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=1200&q=85",
    featured: false,
    sort_order: 30,
    created_at: "2026-01-15T00:00:00.000Z",
  },
];

const sampleLearningLog: LearningLogRecord[] = [
  {
    id: "sample-learning-01",
    date: "2026-01-15",
    title: "Understanding session refresh",
    notes: "Reviewed how server-rendered routes refresh and persist authentication cookies between requests.",
    created_at: "2026-01-15T00:00:00.000Z",
  },
];

export type PortfolioData = {
  profile: ProfileRecord;
  skills: SkillRecord[];
  projects: ProjectRecord[];
  learningLog: LearningLogRecord[];
};

export const fallbackPortfolio: PortfolioData = {
  profile: sampleProfile,
  skills: sampleSkills,
  projects: sampleProjects,
  learningLog: sampleLearningLog,
};

export async function getPortfolioData(): Promise<PortfolioData> {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!supabaseUrl || !supabaseAnonKey) return fallbackPortfolio;

  try {
    const supabase = createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        autoRefreshToken: false,
        detectSessionInUrl: false,
        persistSession: false,
      },
    });

    const [profileResult, skillsResult, projectsResult, learningResult] = await Promise.all([
      supabase
        .from("profile")
        .select("id,name,title,tagline,about,photo_url,cv_url,email,github,linkedin,settings")
        .eq("id", 1)
        .maybeSingle(),
      supabase.from("skills").select("*").order("sort_order", { ascending: true }),
      supabase.from("projects").select("*").order("sort_order", { ascending: true }),
      supabase.from("learning_log").select("*").order("date", { ascending: false }).limit(6),
    ]);

    if (profileResult.error || !profileResult.data) return fallbackPortfolio;

    return {
      profile: { ...sampleProfile, ...(profileResult.data as Partial<ProfileRecord>) },
      skills: skillsResult.error ? sampleSkills : ((skillsResult.data as SkillRecord[] | null) ?? []),
      projects: projectsResult.error ? sampleProjects : ((projectsResult.data as ProjectRecord[] | null) ?? []),
      learningLog: learningResult.error ? sampleLearningLog : ((learningResult.data as LearningLogRecord[] | null) ?? []),
    };
  } catch {
    return fallbackPortfolio;
  }
}
