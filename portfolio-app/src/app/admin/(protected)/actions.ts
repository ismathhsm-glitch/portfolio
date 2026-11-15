"use server";

import { revalidatePath } from "next/cache";
import {
  learningLogSchema,
  profileSchema,
  projectSchema,
  settingsSchema,
  skillSchema,
} from "@/lib/admin-schemas";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { ActionResult } from "@/lib/admin-types";

const editableTables = new Set(["skills", "projects", "learning_log"]);

async function getAdminClient() {
  const adminEmail = process.env.NEXT_PUBLIC_ADMIN_EMAIL?.trim().toLowerCase();
  if (!adminEmail) return { client: null, error: "Admin email is not configured." };

  const client = await createSupabaseServerClient();
  const {
    data: { user },
  } = await client.auth.getUser();

  if (user?.email?.toLowerCase() !== adminEmail) {
    return { client: null, error: "Your session is not authorized to edit this portfolio." };
  }

  return { client, error: null };
}

function invalidResult(error?: string): ActionResult {
  return { success: false, message: error ?? "Check the form fields and try again." };
}

function revalidatePortfolio() {
  revalidatePath("/");
  revalidatePath("/admin");
}

export async function saveProfileAction(values: unknown): Promise<ActionResult> {
  const parsed = profileSchema.safeParse(values);
  if (!parsed.success) return invalidResult(parsed.error.issues[0]?.message);

  const { client, error } = await getAdminClient();
  if (!client) return invalidResult(error);

  const { error: saveError } = await client
    .from("profile")
    .update({ ...parsed.data, email: parsed.data.email || null, updated_at: new Date().toISOString() })
    .eq("id", 1);

  if (saveError) return invalidResult("Profile could not be saved. Check the database migration and try again.");
  revalidatePortfolio();
  return { success: true, message: "Profile saved." };
}

export async function saveSettingsAction(values: unknown): Promise<ActionResult> {
  const parsed = settingsSchema.safeParse(values);
  if (!parsed.success) return invalidResult(parsed.error.issues[0]?.message);

  const { client, error } = await getAdminClient();
  if (!client) return invalidResult(error);

  const { error: saveError } = await client
    .from("profile")
    .update({ settings: parsed.data, updated_at: new Date().toISOString() })
    .eq("id", 1);

  if (saveError) return invalidResult("Settings could not be saved. Check the Phase 2 migration and try again.");
  revalidatePortfolio();
  return { success: true, message: "Settings saved." };
}

export async function saveSkillAction(values: unknown): Promise<ActionResult> {
  const parsed = skillSchema.safeParse(values);
  if (!parsed.success) return invalidResult(parsed.error.issues[0]?.message);

  const { client, error } = await getAdminClient();
  if (!client) return invalidResult(error);
  const { id, ...skill } = parsed.data;

  if (id) {
    const { error: saveError } = await client.from("skills").update(skill).eq("id", id);
    if (saveError) return invalidResult("Skill could not be updated. Check for a duplicate in its category.");
  } else {
    const { data: lastSkill } = await client
      .from("skills")
      .select("sort_order")
      .order("sort_order", { ascending: false })
      .limit(1)
      .maybeSingle();
    const { error: saveError } = await client
      .from("skills")
      .insert({ ...skill, sort_order: (lastSkill?.sort_order ?? 0) + 10 });
    if (saveError) return invalidResult("Skill could not be added. Check for a duplicate in its category.");
  }

  revalidatePortfolio();
  return { success: true, message: id ? "Skill updated." : "Skill added." };
}

export async function saveProjectAction(values: unknown): Promise<ActionResult> {
  const parsed = projectSchema.safeParse(values);
  if (!parsed.success) return invalidResult(parsed.error.issues[0]?.message);

  const { client, error } = await getAdminClient();
  if (!client) return invalidResult(error);
  const { id, ...project } = parsed.data;

  if (id) {
    const { error: saveError } = await client.from("projects").update(project).eq("id", id);
    if (saveError) return invalidResult("Project could not be updated. Check its fields and try again.");
  } else {
    const { data: lastProject } = await client
      .from("projects")
      .select("sort_order")
      .order("sort_order", { ascending: false })
      .limit(1)
      .maybeSingle();
    const { error: saveError } = await client
      .from("projects")
      .insert({ ...project, sort_order: (lastProject?.sort_order ?? 0) + 10 });
    if (saveError) return invalidResult("Project could not be added. Check its name and try again.");
  }

  revalidatePortfolio();
  return { success: true, message: id ? "Project updated." : "Project added." };
}

export async function saveLearningLogAction(values: unknown): Promise<ActionResult> {
  const parsed = learningLogSchema.safeParse(values);
  if (!parsed.success) return invalidResult(parsed.error.issues[0]?.message);

  const { client, error } = await getAdminClient();
  if (!client) return invalidResult(error);
  const { id, ...entry } = parsed.data;

  if (id) {
    const { error: saveError } = await client.from("learning_log").update(entry).eq("id", id);
    if (saveError) return invalidResult("Learning entry could not be updated.");
  } else {
    const { error: saveError } = await client.from("learning_log").insert(entry);
    if (saveError) return invalidResult("Learning entry could not be added.");
  }

  revalidatePortfolio();
  return { success: true, message: id ? "Learning entry updated." : "Learning entry added." };
}

export async function deleteRecordAction(
  table: "skills" | "projects" | "learning_log",
  id: string,
): Promise<ActionResult> {
  if (!editableTables.has(table) || !/^[\da-f-]{36}$/i.test(id)) {
    return invalidResult("Invalid record.");
  }

  const { client, error } = await getAdminClient();
  if (!client) return invalidResult(error);

  const { error: deleteError } = await client.from(table).delete().eq("id", id);
  if (deleteError) return invalidResult("This item could not be deleted. Try again.");

  revalidatePortfolio();
  return { success: true, message: "Item deleted." };
}

export async function reorderRecordsAction(
  table: "skills" | "projects",
  ids: string[],
): Promise<ActionResult> {
  if (
    !editableTables.has(table) ||
    ids.length > 300 ||
    new Set(ids).size !== ids.length ||
    ids.some((id) => !/^[\da-f-]{36}$/i.test(id))
  ) {
    return invalidResult("Invalid item order.");
  }

  const { client, error } = await getAdminClient();
  if (!client) return invalidResult(error);

  const results = await Promise.all(
    ids.map((id, index) => client.from(table).update({ sort_order: (index + 1) * 10 }).eq("id", id)),
  );
  if (results.some((result) => result.error)) return invalidResult("Order could not be saved.");

  revalidatePortfolio();
  return { success: true, message: "Order saved." };
}