import Image from "next/image";
import type { Metadata } from "next";
import { getPortfolioData } from "@/lib/portfolio-data";
import type { ProjectRecord } from "@/lib/admin-types";
import HeroScene from "./components/hero-scene";
import RevealSection from "./components/reveal-section";
import TiltCard from "./components/tilt-card";

export const revalidate = 900;

export async function generateMetadata(): Promise<Metadata> {
  const { profile } = await getPortfolioData();
  const description = profile.tagline || profile.title;
  const image = profile.photo_url ?? undefined;

  return {
    title: `${profile.name} | ${profile.title}`,
    description,
    openGraph: {
      title: `${profile.name} | Portfolio`,
      description,
      type: "website",
      images: image ? [{ url: image, alt: profile.name }] : [],
    },
    twitter: {
      card: image ? "summary_large_image" : "summary",
      title: `${profile.name} | Portfolio`,
      description,
      images: image ? [image] : [],
    },
  };
}

function ProjectCard({ project, index }: { project: ProjectRecord; index: number }) {
  return (
    <TiltCard className={`project-card${project.featured ? " project-card--featured" : ""}`}>
      <div className="project-card__image">
        {project.image_url ? (
          <Image
            src={project.image_url}
            alt={`${project.title} project preview`}
            fill
            sizes={project.featured ? "(max-width: 760px) 100vw, 58vw" : "(max-width: 760px) 100vw, 42vw"}
            priority={index < 2}
          />
        ) : (
          <div className={`project-art project-art--${index % 3}`} aria-label={`${project.title} visual`} role="img">
            <span className="project-art__index">0{index + 1}</span>
            <span className="project-art__title">{project.title}</span>
          </div>
        )}
        {project.featured && <span className="project-card__flag">Featured work</span>}
      </div>
      <div className="project-card__content">
        <div className="project-card__heading">
          <div>
            <p className="eyebrow">{project.role}</p>
            <h3>{project.title}</h3>
          </div>
          <span className="project-card__number">{String(index + 1).padStart(2, "0")}</span>
        </div>
        <p className="project-card__description">{project.description}</p>
        <ul className="tech-list" aria-label={`${project.title} technologies`}>
          {project.tech_stack.map((technology) => <li key={technology}>{technology}</li>)}
        </ul>
        <div className="project-card__links">
          {project.github_url && <a href={project.github_url} target="_blank" rel="noreferrer">GitHub <span aria-hidden="true">↗</span></a>}
          {project.live_url && <a href={project.live_url} target="_blank" rel="noreferrer">Live demo <span aria-hidden="true">↗</span></a>}
        </div>
      </div>
    </TiltCard>
  );
}

export default async function Home() {
  const { profile, skills, projects, learningLog } = await getPortfolioData();
  const featuredProjects = projects.filter((project) => project.featured);
  const otherProjects = projects.filter((project) => !project.featured);
  const skillsByCategory = skills.reduce<Record<string, typeof skills>>((groups, skill) => {
    (groups[skill.category] ??= []).push(skill);
    return groups;
  }, {});

  return (
    <main className="portfolio-page" id="home" style={{ "--portfolio-accent": profile.settings.accent_color } as React.CSSProperties}>
      <a className="skip-link" href="#main-content">Skip to content</a>
      <header className="site-header">
        <a className="site-brand" href="#home" aria-label={`${profile.name}, home`}>
          <span className="site-brand__mark" aria-hidden="true">{profile.name.trim().charAt(0).toUpperCase()}</span>
          <span>{profile.name}</span>
        </a>
        <nav className="site-nav" aria-label="Main navigation">
          <a href="#home">Home</a>
          {profile.settings.show_projects && <a href="#projects">Projects</a>}
          {profile.settings.show_skills && <a href="#skills">Skills</a>}
          {profile.settings.show_contact && <a href="#contact">Contact</a>}
        </nav>
        <span className="header-status"><span aria-hidden="true" /> Available for internships</span>
      </header>

      <div id="main-content">
        {profile.settings.show_hero && (
          <section className="hero-section" aria-labelledby="hero-title">
            <div className="hero-atmosphere" aria-hidden="true"><span /><span /><span /></div>
            <HeroScene />
            <div className="hero-copy">
              <p className="eyebrow hero-eyebrow"><span className="availability-dot" /> IT UNDERGRADUATE · INTERNSHIP CANDIDATE</p>
              <h1 id="hero-title">{profile.name}<br /><span>Build with purpose.</span></h1>
              <p className="hero-role">{profile.title}</p>
              <p className="hero-tagline">{profile.tagline}</p>
              <div className="hero-actions">
                <a className="button button--primary" href="#projects">View projects <span aria-hidden="true">↘</span></a>
                {profile.cv_url ? (
                  <a className="button button--glass" href={profile.cv_url} target="_blank" rel="noreferrer" download>Download CV <span aria-hidden="true">↓</span></a>
                ) : (
                  <button className="button button--glass" type="button" disabled title="Upload your CV from the admin dashboard">Download CV <span aria-hidden="true">↓</span></button>
                )}
              </div>
              <div className="hero-socials" aria-label="Professional profiles">
                {profile.github && <a href={profile.github} target="_blank" rel="noreferrer">GitHub <span aria-hidden="true">↗</span></a>}
                {profile.linkedin && <a href={profile.linkedin} target="_blank" rel="noreferrer">LinkedIn <span aria-hidden="true">↗</span></a>}
              </div>
            </div>

            <div className="hero-visual">
              <div className="hero-orbit hero-orbit--one" aria-hidden="true" />
              <div className="hero-orbit hero-orbit--two" aria-hidden="true" />
              <div className="hero-photo-frame">
                <Image
                  src={profile.photo_url ?? "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=960&q=85"}
                  alt={`${profile.name} portrait`}
                  fill
                  priority
                  sizes="(max-width: 760px) 70vw, 380px"
                />
                <div className="hero-photo-shine" aria-hidden="true" />
              </div>
              <div className="hero-caption"><span>PORTFOLIO / 2026</span><span>SCROLL TO EXPLORE ↓</span></div>
              <div className="hero-coordinate" aria-hidden="true">01 — 05</div>
            </div>
            <a className="scroll-cue" href="#about"><span aria-hidden="true" /> Explore the work</a>
          </section>
        )}

        {profile.settings.show_about && (
          <RevealSection className="about-section content-section" id="about" aria-labelledby="about-title">
            <div className="section-index"><span>01</span><span>ABOUT</span></div>
            <div className="about-copy">
              <p className="eyebrow">A little about me</p>
              <h2 id="about-title">I like making complex things<br /><span>feel clear and human.</span></h2>
              <p className="about-description">{profile.about}</p>
              <div className="about-bottomline"><span>{profile.title}</span><span>Based in the digital world</span></div>
            </div>
          </RevealSection>
        )}

        {profile.settings.show_skills && (
          <RevealSection className="skills-section content-section" id="skills" aria-labelledby="skills-title">
            <div className="section-index"><span>02</span><span>CAPABILITIES</span></div>
            <div className="section-main">
              <div className="section-heading">
                <div><p className="eyebrow">Tools I reach for</p><h2 id="skills-title">Skills, <span>in practice.</span></h2></div>
                <p>A growing toolkit for building accessible, dependable digital experiences.</p>
              </div>
              <div className="skill-groups">
                {Object.entries(skillsByCategory).map(([category, categorySkills], groupIndex) => (
                  <div className="skill-group" key={category}>
                    <div className="skill-group__heading"><span>0{groupIndex + 1}</span><h3>{category}</h3></div>
                    <ul className="skill-list">
                      {categorySkills.map((skill) => (
                        <li className="skill-chip" key={skill.id}>
                          {skill.icon_url && <Image src={skill.icon_url} alt="" width={18} height={18} />}
                          <span>{skill.name}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
          </RevealSection>
        )}

        {profile.settings.show_projects && (
          <RevealSection className="projects-section content-section" id="projects" aria-labelledby="projects-title">
            <div className="section-index"><span>03</span><span>SELECTED WORK</span></div>
            <div className="section-main">
              <div className="section-heading">
                <div><p className="eyebrow">From idea to interface</p><h2 id="projects-title">Projects with <span>purpose.</span></h2></div>
                <p>Experiments and tools built to solve real problems, one thoughtful detail at a time.</p>
              </div>
              {projects.length === 0 ? (
                <p className="empty-projects">New work is taking shape. Check back soon.</p>
              ) : (
                <>
                  {featuredProjects.length > 0 && (
                    <div className="featured-projects">
                      {featuredProjects.map((project, index) => <ProjectCard key={project.id} project={project} index={index} />)}
                    </div>
                  )}
                  {otherProjects.length > 0 && (
                    <div className="other-projects">
                      {otherProjects.map((project, index) => <ProjectCard key={project.id} project={project} index={featuredProjects.length + index} />)}
                    </div>
                  )}
                </>
              )}
            </div>
          </RevealSection>
        )}

        {profile.settings.show_learning_log && learningLog.length > 0 && (
          <RevealSection className="learning-section content-section" aria-labelledby="learning-title">
            <div className="section-index"><span>04</span><span>LEARNING LOG</span></div>
            <div className="section-main">
              <div className="section-heading">
                <div><p className="eyebrow">Always in progress</p><h2 id="learning-title">Notes from <span>the journey.</span></h2></div>
                <p>Small discoveries, captured while they are still fresh.</p>
              </div>
              <div className="learning-list">
                {learningLog.map((entry) => (
                  <article className="learning-entry" key={entry.id}>
                    <time dateTime={entry.date}>{new Date(`${entry.date}T12:00:00`).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" })}</time>
                    <div><h3>{entry.title}</h3><p>{entry.notes}</p></div>
                    <span aria-hidden="true">↗</span>
                  </article>
                ))}
              </div>
            </div>
          </RevealSection>
        )}

        {profile.settings.show_contact && (
          <RevealSection className="contact-section content-section" id="contact" aria-labelledby="contact-title">
            <div className="section-index"><span>05</span><span>CONTACT</span></div>
            <div className="contact-main">
              <p className="eyebrow">Have a good problem?</p>
              <h2 id="contact-title">Let&apos;s make<br /><span>something matter.</span></h2>
              <p className="contact-note">Open to internship conversations, thoughtful collaborations, and ideas worth building.</p>
              {profile.email && <a className="contact-email" href={`mailto:${profile.email}`}>{profile.email}<span aria-hidden="true">↗</span></a>}
              <div className="contact-links">
                {profile.github && <a href={profile.github} target="_blank" rel="noreferrer">GitHub <span aria-hidden="true">↗</span></a>}
                {profile.linkedin && <a href={profile.linkedin} target="_blank" rel="noreferrer">LinkedIn <span aria-hidden="true">↗</span></a>}
                {profile.cv_url && <a href={profile.cv_url} target="_blank" rel="noreferrer" download>Download CV <span aria-hidden="true">↓</span></a>}
              </div>
            </div>
          </RevealSection>
        )}
      </div>

      <footer className="site-footer">
        <span>© {new Date().getFullYear()} {profile.name}</span>
        <a href="#home">Back to top ↑</a>
        <span>Made with intention.</span>
      </footer>
    </main>
  );
}
