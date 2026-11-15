"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type CSSProperties } from "react";
import { useForm, useWatch } from "react-hook-form";
import {
  learningLogSchema,
  profileSchema,
  projectSchema,
  settingsSchema,
  skillSchema,
  type LearningLogFormValues,
  type ProfileData,
  type ProfileFormValues,
  type ProjectData,
  type ProjectFormValues,
  type SettingsValues,
  type SkillData,
  type SkillFormValues,
} from "@/lib/admin-schemas";
import type {
  ActionResult,
  DashboardData,
  LearningLogRecord,
  ProfileRecord,
  ProjectRecord,
  SkillRecord,
} from "@/lib/admin-types";
import AssetPicker from "./asset-picker";
import LogoutButton from "./logout-button";
import {
  deleteRecordAction,
  reorderRecordsAction,
  saveLearningLogAction,
  saveProfileAction,
  saveProjectAction,
  saveSettingsAction,
  saveSkillAction,
} from "./actions";

type TabId = "profile" | "skills" | "projects" | "learning" | "settings";

const tabs: { id: TabId; label: string; number: string }[] = [
  { id: "profile", label: "Profile", number: "01" },
  { id: "skills", label: "Skills", number: "02" },
  { id: "projects", label: "Projects", number: "03" },
  { id: "learning", label: "Learning log", number: "04" },
  { id: "settings", label: "Settings", number: "05" },
];

const fallbackSettings: SettingsValues = {
  show_hero: true,
  show_about: true,
  show_skills: true,
  show_projects: true,
  show_contact: true,
  show_learning_log: true,
  accent_color: "#7695ff",
};

function profileDefaults(profile: ProfileRecord | null): ProfileFormValues {
  return {
    name: profile?.name ?? "",
    title: profile?.title ?? "",
    tagline: profile?.tagline ?? "",
    about: profile?.about ?? "",
    photo_url: profile?.photo_url ?? "",
    cv_url: profile?.cv_url ?? "",
    email: profile?.email ?? "",
    github: profile?.github ?? "",
    linkedin: profile?.linkedin ?? "",
  };
}

function notifyText(result: ActionResult, notify: (result: ActionResult) => void) {
  notify(result);
}

function FormError({ children }: { children?: string }) {
  return children ? <span className="form-error">{children}</span> : null;
}

function SectionHeading({ title, description }: { title: string; description: string }) {
  return (
    <div className="section-heading">
      <div>
        <p className="admin-eyebrow">Portfolio / Content</p>
        <h1>{title}</h1>
      </div>
      <p>{description}</p>
    </div>
  );
}

export default function AdminDashboard({ initialData }: { initialData: DashboardData }) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<TabId>("profile");
  const [editingSkill, setEditingSkill] = useState<SkillRecord | null | undefined>(undefined);
  const [editingProject, setEditingProject] = useState<ProjectRecord | null | undefined>(undefined);
  const [notice, setNotice] = useState<ActionResult | null>(null);

  useEffect(() => {
    if (!notice) return;
    const timeout = window.setTimeout(() => setNotice(null), 4200);
    return () => window.clearTimeout(timeout);
  }, [notice]);

  function notify(result: ActionResult) {
    setNotice(result);
    if (result.success) router.refresh();
  }

  const currentTab = tabs.find((tab) => tab.id === activeTab) ?? tabs[0];
  const settings = initialData.profile?.settings ?? fallbackSettings;

  return (
    <div className="admin-shell" style={{ "--admin-accent": settings.accent_color } as CSSProperties}>
      <header className="admin-topbar">
        <Link className="admin-wordmark" href="/" aria-label="Open public portfolio">
          <span className="wordmark-mark" aria-hidden="true">P</span>
          <span>Portfolio desk</span>
        </Link>
        <div className="admin-topbar__right">
          <span className="admin-live-indicator"><span /> Owner workspace</span>
          <LogoutButton />
        </div>
      </header>

      <div className="admin-layout">
        <aside className="admin-sidebar" aria-label="Admin navigation">
          <p className="sidebar-label">Manage</p>
          <nav className="admin-tabs" role="tablist" aria-label="Portfolio sections" aria-orientation="vertical">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                id={`tab-${tab.id}`}
                className={`admin-tab${activeTab === tab.id ? " is-active" : ""}`}
                type="button"
                role="tab"
                aria-selected={activeTab === tab.id}
                aria-controls="admin-panel"
                tabIndex={activeTab === tab.id ? 0 : -1}
                onClick={() => setActiveTab(tab.id)}
                onKeyDown={(event) => {
                  const index = tabs.findIndex((item) => item.id === tab.id);
                  let nextIndex = index;
                  if (event.key === "ArrowDown" || event.key === "ArrowRight") nextIndex = (index + 1) % tabs.length;
                  else if (event.key === "ArrowUp" || event.key === "ArrowLeft") nextIndex = (index - 1 + tabs.length) % tabs.length;
                  else if (event.key === "Home") nextIndex = 0;
                  else if (event.key === "End") nextIndex = tabs.length - 1;
                  else return;
                  event.preventDefault();
                  const nextTab = tabs[nextIndex];
                  setActiveTab(nextTab.id);
                  document.getElementById(`tab-${nextTab.id}`)?.focus();
                }}
              >
                <span className="admin-tab__number">{tab.number}</span>
                <span>{tab.label}</span>
                {activeTab === tab.id && <span className="admin-tab__marker" aria-hidden="true" />}
              </button>
            ))}
          </nav>
          <div className="sidebar-footnote">
            <span className="sidebar-footnote__dot" />
            Changes publish after save
          </div>
        </aside>

        <main className="admin-content" id="admin-panel" role="tabpanel" aria-labelledby={`tab-${activeTab}`}>
          <SectionHeading
            title={currentTab.label}
            description={tabDescription(activeTab)}
          />
          {initialData.loadError && <p className="notice notice--error" role="alert">{initialData.loadError}</p>}

          {activeTab === "profile" && initialData.profile && (
            <ProfilePanel profile={initialData.profile} notify={notify} />
          )}
          {activeTab === "profile" && !initialData.profile && (
            <p className="notice notice--error" role="alert">The profile row is missing. Run the Phase 1 schema migration first.</p>
          )}
          {activeTab === "skills" && (
            <SkillsPanel
              skills={initialData.skills}
              notify={notify}
              onEdit={setEditingSkill}
            />
          )}
          {activeTab === "projects" && (
            <ProjectsPanel
              projects={initialData.projects}
              notify={notify}
              onEdit={setEditingProject}
            />
          )}
          {activeTab === "learning" && (
            <LearningPanel entries={initialData.learningLog} notify={notify} />
          )}
          {activeTab === "settings" && <SettingsPanel settings={settings} notify={notify} />}
        </main>
      </div>

      {editingSkill !== undefined && (
        <SkillEditor skill={editingSkill} onClose={() => setEditingSkill(undefined)} notify={notify} />
      )}
      {editingProject !== undefined && (
        <ProjectEditor project={editingProject} onClose={() => setEditingProject(undefined)} notify={notify} />
      )}
      {notice && (
        <div className={`admin-toast${notice.success ? "" : " admin-toast--error"}`} role="status" aria-live="polite">
          <span aria-hidden="true">{notice.success ? "✓" : "!"}</span>
          {notice.message}
        </div>
      )}
    </div>
  );
}

function tabDescription(tab: TabId) {
  const descriptions: Record<TabId, string> = {
    profile: "Update the details recruiters see first.",
    skills: "Organize your skills and keep the order intentional.",
    projects: "Showcase your work, contribution, and technology choices.",
    learning: "Keep a short record of what you are learning.",
    settings: "Choose which portfolio sections appear to visitors.",
  };
  return descriptions[tab];
}

function ProfilePanel({ profile, notify }: { profile: ProfileRecord; notify: (result: ActionResult) => void }) {
  const {
    register,
    handleSubmit,
    control,
    setValue,
    formState: { errors, isSubmitting, isDirty },
  } = useForm<ProfileFormValues, unknown, ProfileData>({
    resolver: zodResolver(profileSchema),
    defaultValues: profileDefaults(profile),
  });
  const displayName = useWatch({ control, name: "name" });
  const displayTitle = useWatch({ control, name: "title" });
  const displayTagline = useWatch({ control, name: "tagline" });
  const photoUrl = useWatch({ control, name: "photo_url" });
  const cvUrl = useWatch({ control, name: "cv_url" });

  const onSubmit = handleSubmit(async (values) => {
    notifyText(await saveProfileAction(values), notify);
  });

  return (
    <form className="editor-grid" onSubmit={onSubmit}>
      <div className="editor-main">
        <section className="admin-panel">
          <div className="panel-heading">
            <div><h2>Identity</h2><p>Name, role, and introduction</p></div>
            <span className="panel-index">01</span>
          </div>
          <div className="field-grid field-grid--two">
            <label className="form-field">
              <span>Name</span>
              <input {...register("name")} autoComplete="name" />
              <FormError>{errors.name?.message}</FormError>
            </label>
            <label className="form-field">
              <span>Title</span>
              <input {...register("title")} />
              <FormError>{errors.title?.message}</FormError>
            </label>
            <label className="form-field field-grid__full">
              <span>Tagline</span>
              <input {...register("tagline")} maxLength={220} />
              <FormError>{errors.tagline?.message}</FormError>
            </label>
            <label className="form-field field-grid__full">
              <span>About</span>
              <textarea {...register("about")} rows={5} maxLength={3000} />
              <FormError>{errors.about?.message}</FormError>
            </label>
          </div>
        </section>

        <section className="admin-panel">
          <div className="panel-heading">
            <div><h2>Contact links</h2><p>Ways for recruiters to reach you</p></div>
            <span className="panel-index">02</span>
          </div>
          <div className="field-grid field-grid--two">
            <label className="form-field">
              <span>Email</span>
              <input type="email" {...register("email")} autoComplete="email" />
              <FormError>{errors.email?.message}</FormError>
            </label>
            <label className="form-field">
              <span>GitHub URL</span>
              <input type="url" {...register("github")} placeholder="https://github.com/username" />
              <FormError>{errors.github?.message}</FormError>
            </label>
            <label className="form-field field-grid__full">
              <span>LinkedIn URL</span>
              <input type="url" {...register("linkedin")} placeholder="https://www.linkedin.com/in/username" />
              <FormError>{errors.linkedin?.message}</FormError>
            </label>
          </div>
        </section>

        <section className="admin-panel">
          <div className="panel-heading">
            <div><h2>Media</h2><p>Portrait and downloadable CV</p></div>
            <span className="panel-index">03</span>
          </div>
          <div className="media-grid">
            <div className="form-field">
              <span>Profile photo</span>
              <input type="hidden" {...register("photo_url")} />
              <AssetPicker
                kind="image"
                label="Upload photo"
                value={photoUrl ?? ""}
                onUploaded={(url) => setValue("photo_url", url, { shouldDirty: true, shouldValidate: true })}
              />
            </div>
            <div className="form-field">
              <span>CV / Resume</span>
              <input type="hidden" {...register("cv_url")} />
              <AssetPicker
                kind="cv"
                label="Upload PDF"
                value={cvUrl ?? ""}
                onUploaded={(url) => setValue("cv_url", url, { shouldDirty: true, shouldValidate: true })}
              />
            </div>
          </div>
        </section>

        <div className="form-actions">
          <span className="save-state">{isDirty ? "Unsaved changes" : "All changes saved"}</span>
          <button className="primary-button" type="submit" disabled={isSubmitting}>
            {isSubmitting ? "Saving..." : "Save profile"}
          </button>
        </div>
      </div>

      <aside className="preview-column" aria-label="Live profile preview">
        <div className="preview-sticky">
          <div className="panel-heading"><div><h2>Live preview</h2><p>Text updates as you type</p></div><span className="preview-pulse" /></div>
          <div className="profile-preview">
            {photoUrl ? (
              <div className="profile-preview__photo" role="img" aria-label="Profile photo preview" style={{ backgroundImage: `url("${photoUrl.replaceAll('"', "%22")}")` }} />
            ) : <div className="profile-preview__initial" aria-hidden="true">{(displayName || "P").charAt(0).toUpperCase()}</div>}
            <p className="admin-eyebrow">IT / PORTFOLIO</p>
            <h3>{displayName || "Your name"}</h3>
            <p className="profile-preview__title">{displayTitle || "Your title"}</p>
            <p className="profile-preview__tagline">{displayTagline || "Your tagline will appear here."}</p>
          </div>
          <p className="preview-footnote">This preview reflects the profile fields. The public page is completed in Phase 3.</p>
        </div>
      </aside>
    </form>
  );
}

function SkillsPanel({
  skills,
  notify,
  onEdit,
}: {
  skills: SkillRecord[];
  notify: (result: ActionResult) => void;
  onEdit: (skill: SkillRecord | null) => void;
}) {
  const router = useRouter();
  const ordered = [...skills].sort((a, b) => a.sort_order - b.sort_order);

  async function moveItem(index: number, direction: -1 | 1) {
    const nextIndex = index + direction;
    if (nextIndex < 0 || nextIndex >= ordered.length) return;
    const next = [...ordered];
    [next[index], next[nextIndex]] = [next[nextIndex], next[index]];
    const result = await reorderRecordsAction("skills", next.map((skill) => skill.id));
    notify(result);
    if (!result.success) router.refresh();
  }

  async function removeSkill(skill: SkillRecord) {
    if (!window.confirm(`Delete “${skill.name}” from your skills?`)) return;
    const result = await deleteRecordAction("skills", skill.id);
    notify(result);
  }

  const categories = [...new Set(ordered.map((skill) => skill.category))];

  return (
    <section className="admin-panel list-panel">
      <div className="panel-heading">
        <div><h2>Skills library</h2><p>{skills.length} skills across {categories.length} categories</p></div>
        <button className="primary-button" type="button" onClick={() => onEdit(null)}>Add skill</button>
      </div>
      {skills.length === 0 ? <EmptyState title="No skills yet" text="Add the tools and technologies you use." /> : (
        <div className="record-list">
          {ordered.map((skill, index) => (
            <article className="record-row" key={skill.id}>
              <span className="record-order">{String(index + 1).padStart(2, "0")}</span>
              <div className="record-copy"><h3>{skill.name}</h3><span>{skill.category}</span></div>
              {skill.icon_url && <a className="record-link" href={skill.icon_url} target="_blank" rel="noreferrer">Icon</a>}
              <div className="record-actions">
                <button className="icon-button" type="button" aria-label={`Move ${skill.name} up`} title="Move up" disabled={index === 0} onClick={() => moveItem(index, -1)}>↑</button>
                <button className="icon-button" type="button" aria-label={`Move ${skill.name} down`} title="Move down" disabled={index === ordered.length - 1} onClick={() => moveItem(index, 1)}>↓</button>
                <button className="text-button" type="button" onClick={() => onEdit(skill)}>Edit</button>
                <button className="text-button text-button--danger" type="button" onClick={() => removeSkill(skill)}>Delete</button>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}

function SkillEditor({
  skill,
  onClose,
  notify,
}: {
  skill: SkillRecord | null;
  onClose: () => void;
  notify: (result: ActionResult) => void;
}) {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<SkillFormValues, unknown, SkillData>({
    resolver: zodResolver(skillSchema),
    defaultValues: {
      id: skill?.id,
      name: skill?.name ?? "",
      category: skill?.category ?? "",
      icon_url: skill?.icon_url ?? "",
    },
  });

  const onSubmit = handleSubmit(async (values) => {
    const result = await saveSkillAction(values);
    notify(result);
    if (result.success) onClose();
  });

  return (
    <div className="modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && onClose()} onKeyDown={(event) => event.key === "Escape" && onClose()}>
      <section className="editor-dialog" role="dialog" aria-modal="true" aria-labelledby="skill-editor-title" tabIndex={-1}>
        <div className="panel-heading"><div><p className="admin-eyebrow">Skills / Edit</p><h2 id="skill-editor-title">{skill ? "Edit skill" : "Add skill"}</h2></div><button className="icon-button" type="button" aria-label="Close dialog" onClick={onClose}>×</button></div>
        <form className="dialog-form" onSubmit={onSubmit}>
          <label className="form-field"><span>Name</span><input {...register("name")} autoFocus /><FormError>{errors.name?.message}</FormError></label>
          <label className="form-field"><span>Category</span><input {...register("category")} placeholder="Frontend, Backend, Tools..." /><FormError>{errors.category?.message}</FormError></label>
          <label className="form-field"><span>Icon URL <small>Optional</small></span><input type="url" {...register("icon_url")} placeholder="https://..." /><FormError>{errors.icon_url?.message}</FormError></label>
          <div className="form-actions"><button className="secondary-button" type="button" onClick={onClose}>Cancel</button><button className="primary-button" type="submit" disabled={isSubmitting}>{isSubmitting ? "Saving..." : "Save skill"}</button></div>
        </form>
      </section>
    </div>
  );
}

function ProjectsPanel({
  projects,
  notify,
  onEdit,
}: {
  projects: ProjectRecord[];
  notify: (result: ActionResult) => void;
  onEdit: (project: ProjectRecord | null) => void;
}) {
  const router = useRouter();
  const ordered = [...projects].sort((a, b) => Number(b.featured) - Number(a.featured) || a.sort_order - b.sort_order);

  async function moveItem(index: number, direction: -1 | 1) {
    const nextIndex = index + direction;
    if (nextIndex < 0 || nextIndex >= ordered.length) return;
    const next = [...ordered];
    [next[index], next[nextIndex]] = [next[nextIndex], next[index]];
    const result = await reorderRecordsAction("projects", next.map((project) => project.id));
    notify(result);
    if (!result.success) router.refresh();
  }

  async function removeProject(project: ProjectRecord) {
    if (!window.confirm(`Delete “${project.title}”? This cannot be undone.`)) return;
    notify(await deleteRecordAction("projects", project.id));
  }

  return (
    <section className="admin-panel list-panel">
      <div className="panel-heading">
        <div><h2>Project library</h2><p>{projects.length} projects · featured projects appear first</p></div>
        <button className="primary-button" type="button" onClick={() => onEdit(null)}>Add project</button>
      </div>
      {projects.length === 0 ? <EmptyState title="No projects yet" text="Add a project to give recruiters something concrete to explore." /> : (
        <div className="project-record-list">
          {ordered.map((project, index) => (
            <article className="project-record" key={project.id}>
              <div className="project-record__image" role={project.image_url ? "img" : undefined} aria-label={project.image_url ? `${project.title} image` : undefined} style={project.image_url ? { backgroundImage: `url("${project.image_url.replaceAll('"', "%22")}")` } : undefined}>
                {!project.image_url && <span aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>}
              </div>
              <div className="project-record__body">
                <div className="project-record__title"><h3>{project.title}</h3>{project.featured && <span className="featured-label">Featured</span>}</div>
                <p>{project.description}</p>
                <div className="project-meta"><span>{project.role}</span><span>{project.tech_stack.join(" · ") || "No tech tags"}</span></div>
              </div>
              <div className="project-record__actions">
                <button className="icon-button" type="button" aria-label={`Move ${project.title} up`} title="Move up" disabled={index === 0} onClick={() => moveItem(index, -1)}>↑</button>
                <button className="icon-button" type="button" aria-label={`Move ${project.title} down`} title="Move down" disabled={index === ordered.length - 1} onClick={() => moveItem(index, 1)}>↓</button>
                <button className="text-button" type="button" onClick={() => onEdit(project)}>Edit</button>
                <button className="text-button text-button--danger" type="button" onClick={() => removeProject(project)}>Delete</button>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}

function ProjectEditor({
  project,
  onClose,
  notify,
}: {
  project: ProjectRecord | null;
  onClose: () => void;
  notify: (result: ActionResult) => void;
}) {
  const {
    register,
    handleSubmit,
    control,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<ProjectFormValues, unknown, ProjectData>({
    resolver: zodResolver(projectSchema),
    defaultValues: {
      id: project?.id,
      title: project?.title ?? "",
      description: project?.description ?? "",
      role: project?.role ?? "",
      tech_stack: project?.tech_stack.join(", ") ?? "",
      github_url: project?.github_url ?? "",
      live_url: project?.live_url ?? "",
      image_url: project?.image_url ?? "",
      featured: project?.featured ?? false,
    },
  });
  const imageUrl = useWatch({ control, name: "image_url" });

  const onSubmit = handleSubmit(async (values) => {
    const result = await saveProjectAction(values);
    notify(result);
    if (result.success) onClose();
  });

  return (
    <div className="modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && onClose()} onKeyDown={(event) => event.key === "Escape" && onClose()}>
      <section className="editor-dialog editor-dialog--wide" role="dialog" aria-modal="true" aria-labelledby="project-editor-title" tabIndex={-1}>
        <div className="panel-heading"><div><p className="admin-eyebrow">Projects / Edit</p><h2 id="project-editor-title">{project ? "Edit project" : "Add project"}</h2></div><button className="icon-button" type="button" aria-label="Close dialog" onClick={onClose}>×</button></div>
        <form className="dialog-form" onSubmit={onSubmit}>
          <div className="field-grid field-grid--two">
            <label className="form-field"><span>Project name</span><input {...register("title")} autoFocus /><FormError>{errors.title?.message}</FormError></label>
            <label className="form-field"><span>Your role</span><input {...register("role")} /><FormError>{errors.role?.message}</FormError></label>
            <label className="form-field field-grid__full"><span>Description</span><textarea rows={4} {...register("description")} /><FormError>{errors.description?.message}</FormError></label>
            <label className="form-field field-grid__full"><span>Tech stack <small>Comma-separated</small></span><input {...register("tech_stack")} placeholder="React, TypeScript, PostgreSQL" /><FormError>{errors.tech_stack?.message}</FormError></label>
            <label className="form-field"><span>GitHub URL <small>Optional</small></span><input type="url" {...register("github_url")} /><FormError>{errors.github_url?.message}</FormError></label>
            <label className="form-field"><span>Live demo URL <small>Optional</small></span><input type="url" {...register("live_url")} /><FormError>{errors.live_url?.message}</FormError></label>
            <div className="form-field field-grid__full"><span>Project image</span><input type="hidden" {...register("image_url")} /><AssetPicker kind="image" label="Upload project image" value={imageUrl ?? ""} onUploaded={(url) => setValue("image_url", url, { shouldDirty: true, shouldValidate: true })} /></div>
            <label className="check-field field-grid__full"><input type="checkbox" {...register("featured")} /><span><strong>Featured project</strong><small>Show this project before the rest.</small></span></label>
          </div>
          <div className="form-actions"><button className="secondary-button" type="button" onClick={onClose}>Cancel</button><button className="primary-button" type="submit" disabled={isSubmitting}>{isSubmitting ? "Saving..." : "Save project"}</button></div>
        </form>
      </section>
    </div>
  );
}

function LearningPanel({
  entries,
  notify,
}: {
  entries: LearningLogRecord[];
  notify: (result: ActionResult) => void;
}) {
  const [editing, setEditing] = useState<LearningLogRecord | null>(null);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<LearningLogFormValues>({
    resolver: zodResolver(learningLogSchema),
    defaultValues: { date: new Date().toISOString().slice(0, 10), title: "", notes: "" },
  });

  useEffect(() => {
    reset(editing
      ? { id: editing.id, date: editing.date, title: editing.title, notes: editing.notes }
      : { date: new Date().toISOString().slice(0, 10), title: "", notes: "" });
  }, [editing, reset]);

  const onSubmit = handleSubmit(async (values) => {
    const result = await saveLearningLogAction(values);
    notify(result);
    if (result.success) setEditing(null);
  });

  async function removeEntry(entry: LearningLogRecord) {
    if (!window.confirm(`Delete “${entry.title}” from the learning log?`)) return;
    notify(await deleteRecordAction("learning_log", entry.id));
  }

  return (
    <div className="learning-layout">
      <section className="admin-panel">
        <div className="panel-heading"><div><h2>{editing ? "Edit entry" : "New entry"}</h2><p>A date and a few clear sentences</p></div><span className="panel-index">01</span></div>
        <form className="dialog-form" onSubmit={onSubmit}>
          <label className="form-field"><span>Date</span><input type="date" {...register("date")} /><FormError>{errors.date?.message}</FormError></label>
          <label className="form-field"><span>What did you learn?</span><input {...register("title")} maxLength={120} /><FormError>{errors.title?.message}</FormError></label>
          <label className="form-field"><span>Notes</span><textarea rows={5} {...register("notes")} maxLength={1000} /><FormError>{errors.notes?.message}</FormError></label>
          <div className="form-actions"><span />{editing && <button className="secondary-button" type="button" onClick={() => setEditing(null)}>Cancel edit</button>}<button className="primary-button" type="submit" disabled={isSubmitting}>{isSubmitting ? "Saving..." : editing ? "Update entry" : "Add entry"}</button></div>
        </form>
      </section>
      <section className="admin-panel">
        <div className="panel-heading"><div><h2>Recent entries</h2><p>{entries.length} saved notes</p></div><span className="panel-index">02</span></div>
        {entries.length === 0 ? <EmptyState title="No learning notes" text="Your new entries will collect here." /> : (
          <div className="learning-list">
            {[...entries].sort((a, b) => b.date.localeCompare(a.date)).map((entry) => (
              <article className="learning-row" key={entry.id}>
                <time dateTime={entry.date}>{new Date(`${entry.date}T12:00:00`).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" })}</time>
                <h3>{entry.title}</h3>
                <p>{entry.notes}</p>
                <div className="record-actions"><button className="text-button" type="button" onClick={() => setEditing(entry)}>Edit</button><button className="text-button text-button--danger" type="button" onClick={() => removeEntry(entry)}>Delete</button></div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

function SettingsPanel({ settings, notify }: { settings: SettingsValues; notify: (result: ActionResult) => void }) {
  const {
    register,
    handleSubmit,
    control,
    formState: { isSubmitting, isDirty },
  } = useForm<SettingsValues>({
    resolver: zodResolver(settingsSchema),
    defaultValues: settings,
  });

  const onSubmit = handleSubmit(async (values) => {
    notify(await saveSettingsAction(values));
  });
  const accentColor = useWatch({ control, name: "accent_color" });

  return (
    <form className="settings-layout" onSubmit={onSubmit} style={{ "--admin-accent": accentColor } as CSSProperties}>
      <section className="admin-panel">
        <div className="panel-heading"><div><h2>Visible sections</h2><p>Control which sections appear on the public portfolio.</p></div><span className="panel-index">01</span></div>
        <div className="toggle-list">
          <label className="toggle-row"><span><strong>Hero</strong><small>First impression and primary links</small></span><input type="checkbox" {...register("show_hero")} /></label>
          <label className="toggle-row"><span><strong>About</strong><small>Personal introduction and role</small></span><input type="checkbox" {...register("show_about")} /></label>
          <label className="toggle-row"><span><strong>Skills</strong><small>Grouped technologies and tools</small></span><input type="checkbox" {...register("show_skills")} /></label>
          <label className="toggle-row"><span><strong>Projects</strong><small>Featured and full project list</small></span><input type="checkbox" {...register("show_projects")} /></label>
          <label className="toggle-row"><span><strong>Contact</strong><small>Email and professional links</small></span><input type="checkbox" {...register("show_contact")} /></label>
          <label className="toggle-row"><span><strong>Learning log</strong><small>Recent learning notes</small></span><input type="checkbox" {...register("show_learning_log")} /></label>
        </div>
      </section>
      <section className="admin-panel">
        <div className="panel-heading"><div><h2>Accent color</h2><p>Applied to highlights and interactive details.</p></div><span className="panel-index">02</span></div>
        <label className="color-field"><span className="color-swatch" style={{ backgroundColor: accentColor }} /><span><strong>Portfolio accent</strong><small>Choose a brand color</small></span><input type="color" {...register("accent_color")} aria-label="Portfolio accent color" /></label>
        <div className="color-preview"><span>Featured work</span><button type="button">Accent preview</button></div>
        <div className="form-actions"><span className="save-state">{isDirty ? "Unsaved changes" : "All changes saved"}</span><button className="primary-button" type="submit" disabled={isSubmitting}>{isSubmitting ? "Saving..." : "Save settings"}</button></div>
      </section>
    </form>
  );
}

function EmptyState({ title, text }: { title: string; text: string }) {
  return <div className="empty-state"><span aria-hidden="true">—</span><h3>{title}</h3><p>{text}</p></div>;
}