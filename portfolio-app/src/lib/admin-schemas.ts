import { z } from "zod";

const optionalUrl = z
  .union([z.string().trim().url(), z.literal(""), z.null()])
  .transform((value) => value || null);

const techStackSchema = z
  .union([
    z.string().max(600),
    z.array(z.string().trim().min(1).max(60)).max(30),
  ])
  .transform((value) => {
    const items = typeof value === "string" ? value.split(",") : value;
    return [...new Set(items.map((item) => item.trim()).filter(Boolean))].slice(0, 30);
  });

export const profileSchema = z.object({
  name: z.string().trim().min(2, "Enter a name.").max(100),
  title: z.string().trim().min(2, "Enter a title.").max(140),
  tagline: z.string().trim().max(220),
  about: z.string().trim().max(3000),
  photo_url: optionalUrl,
  cv_url: optionalUrl,
  email: z.union([z.string().trim().email(), z.literal("")]),
  github: optionalUrl,
  linkedin: optionalUrl,
});

export const skillSchema = z.object({
  id: z.string().uuid().optional(),
  name: z.string().trim().min(1, "Enter a skill name.").max(80),
  category: z.string().trim().min(1, "Enter a category.").max(80),
  icon_url: optionalUrl,
});

export const projectSchema = z.object({
  id: z.string().uuid().optional(),
  title: z.string().trim().min(1, "Enter a project name.").max(120),
  description: z.string().trim().min(1, "Enter a description.").max(2000),
  role: z.string().trim().min(1, "Enter your role.").max(120),
  tech_stack: techStackSchema,
  github_url: optionalUrl,
  live_url: optionalUrl,
  image_url: optionalUrl,
  featured: z.boolean(),
});

export const learningLogSchema = z.object({
  id: z.string().uuid().optional(),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).refine((value) => {
    const [year, month, day] = value.split("-").map(Number);
    const date = new Date(Date.UTC(year, month - 1, day));
    return date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day;
  }, "Choose a valid date."),
  title: z.string().trim().min(1, "Enter a title.").max(120),
  notes: z.string().trim().max(1000),
});

export const settingsSchema = z.object({
  show_hero: z.boolean(),
  show_about: z.boolean(),
  show_skills: z.boolean(),
  show_projects: z.boolean(),
  show_contact: z.boolean(),
  show_learning_log: z.boolean(),
  accent_color: z.string().regex(/^#[\da-fA-F]{6}$/, "Choose a valid accent color."),
});

export type ProfileFormValues = z.input<typeof profileSchema>;
export type ProfileData = z.output<typeof profileSchema>;
export type SkillFormValues = z.input<typeof skillSchema>;
export type SkillData = z.output<typeof skillSchema>;
export type ProjectFormValues = z.input<typeof projectSchema>;
export type ProjectData = z.output<typeof projectSchema>;
export type LearningLogFormValues = z.input<typeof learningLogSchema>;
export type SettingsValues = z.infer<typeof settingsSchema>;