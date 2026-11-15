import type {
  DashboardData,
  LearningLogRecord,
  ProfileRecord,
  ProjectRecord,
  SkillRecord,
} from "@/lib/admin-types";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import AdminDashboard from "./admin-dashboard";

export default async function AdminHomePage() {
  const supabase = await createSupabaseServerClient();
  const [profileResult, skillsResult, projectsResult, learningResult] = await Promise.all([
    supabase
      .from("profile")
      .select("id,name,title,tagline,about,photo_url,cv_url,email,github,linkedin,settings,updated_at")
      .eq("id", 1)
      .maybeSingle(),
    supabase.from("skills").select("*").order("sort_order", { ascending: true }),
    supabase.from("projects").select("*").order("sort_order", { ascending: true }),
    supabase.from("learning_log").select("*").order("date", { ascending: false }),
  ]);

  const loadError = [
    profileResult.error,
    skillsResult.error,
    projectsResult.error,
    learningResult.error,
  ].find(Boolean);

  const data: DashboardData = {
    profile: (profileResult.data as ProfileRecord | null) ?? null,
    skills: (skillsResult.data as SkillRecord[] | null) ?? [],
    projects: (projectsResult.data as ProjectRecord[] | null) ?? [],
    learningLog: (learningResult.data as LearningLogRecord[] | null) ?? [],
    loadError: loadError ? "Some content could not be loaded. Confirm both Supabase migrations have run." : null,
  };

  return <AdminDashboard initialData={data} />;
}