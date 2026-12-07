import type { Metadata } from "next";
import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { ProjectBackLink } from "@/components/projects/ProjectBackLink";
import { notFound } from "next/navigation";
import { projects } from "@/data/projects";
import "./project-detail.css";

type ProjectDetails = {
  problem: string;
  approach: string;
  highlights?: { title: string; description: string }[];
  architecture: { label: string; items: string[] }[];
  stats?: { value: string; description: string }[];
  noteTitle?: string;
  note: string;
};

const details: Record<string, ProjectDetails> = {
  relay: {
    problem: "Support teams need a structured way to receive requests, assign ownership, track progress, and preserve conversations while keeping access appropriate to each user's organization and role.",
    approach: "Relay connects a React application to an Express API and a Supabase-backed PostgreSQL database. Its ticket workflows combine organization membership, resource ownership, role checks, and explicit status transitions.",
    highlights: [
      { title: "Organization boundaries", description: "Authenticated requests carry user and organization context. Ticket and comment services use that context to scope access to the appropriate organization." },
      { title: "Role-based workflows", description: "Administrators, agents, and users have different capabilities across ticket management, assignment, and team operations. Resource ownership checks add another layer of control." },
      { title: "Ticket lifecycle", description: "An explicit transition map governs ticket status changes. The service checks assignment and role requirements before allowing a transition." },
      { title: "Comments and assignments", description: "Assignment checks that an agent belongs to the same organization. Comment rules take the user's role, ticket ownership, assignment, and closed status into account." },
      { title: "Organization invitations", description: "Invitations use unique tokens and check the invited email and organization before updating membership and issuing refreshed authentication context." },
    ],
    architecture: [
      { label: "Frontend", items: ["React 19", "Vite", "React Router", "Axios", "Context-based state"] },
      { label: "Backend", items: ["Node.js", "Express 5", "REST API", "Controllers and domain services"] },
      { label: "Security", items: ["JWT bearer authentication", "bcrypt", "Role and organization checks"] },
      { label: "Data", items: ["Supabase", "PostgreSQL", "Tickets, comments, organizations, users, and invitations"] },
      { label: "Reporting", items: ["Recharts", "Ticket status and priority views"] },
    ],
    stats: [
      { value: "4 roles", description: "with distinct levels of access: Super Admin, Administrator, Agent, and User" },
      { value: "12 protected route entries", description: "using the shared frontend route guard" },
      { value: "1-hour JWT expiry", description: "for authenticated sessions" },
      { value: "3 reusable middleware functions", description: "for authentication, role checks, and organization membership" },
      { value: "5 backend service modules", description: "covering authentication, organizations, tickets, status, and comments" },
    ],
    noteTitle: "Engineering takeaways",
    note: "Relay highlights the importance of enforcing access and workflow rules across the API and data-access layers, rather than relying on the interface alone. It also leaves room for stronger automated testing, centralized validation, and database constraints.",
  },
  "sk-tailoring": {
    problem: "A tailoring brand needs a clear way to present its designs and craftsmanship online, while giving prospective customers a direct path to make an enquiry.",
    approach: "SK-Tailoring brings together a React and Vite interface, locally managed gallery assets, animated presentation, and WhatsApp enquiry links. The experience is organized as a component-based site without a transactional backend.",
    highlights: [
      { title: "Interactive circular gallery", description: "An OGL-powered WebGL gallery supports dragging and touch input, with custom shaders for image presentation and resize handling." },
      { title: "Build-time asset discovery", description: "Vite discovers gallery images from dedicated asset folders at build time, then sorts and pairs them with display metadata." },
      { title: "Filterable collection", description: "Visitors can browse designs by category, reveal more items in batches, and open an image preview." },
      { title: "Direct enquiries", description: "WhatsApp links with prefilled messages give visitors a way to ask about the tailoring services." },
      { title: "Motion and navigation", description: "Desktop and mobile navigation, animated transitions, and scroll-linked motion connect the sections of the site." },
    ],
    architecture: [
      { label: "Frontend", items: ["React 19", "Vite 8", "Component-based JSX"] },
      { label: "Styling", items: ["Tailwind CSS 4", "Custom CSS", "Framer Motion"] },
      { label: "Gallery", items: ["OGL", "WebGL", "Custom shaders", "Image textures"] },
      { label: "Content", items: ["Local images", "Vite asset discovery", "Static metadata"] },
      { label: "Enquiries", items: ["WhatsApp deep links", "Prefilled messages"] },
      { label: "Metadata", items: ["React Helmet Async", "Page title and description", "Open Graph metadata"] },
    ],
    stats: [
      { value: "6 gallery filters", description: "including All Designs" },
      { value: "8 default design entries", description: "defined in the grid gallery metadata" },
      { value: "4 designs per batch", description: "revealed through the gallery's Load More control" },
      { value: "11 component files", description: "in the project's component directory" },
    ],
    noteTitle: "Engineering takeaways",
    note: "The project shows how component-based presentation, build-time asset discovery, and a custom WebGL gallery can work together in a frontend-focused site. The gallery also manages its animation loop, resize handling, and cleanup when it is unmounted.",
  },
  sprintly: {
    problem: "Sprintly is a productivity project currently in development. Its goals and features are still taking shape.",
    approach: "The project is being built with React, Express, and Supabase. More information about its design and implementation will be shared as development progresses.",
    architecture: [
      { label: "Interface", items: ["React"] },
      { label: "Server", items: ["Express"] },
      { label: "Data", items: ["Supabase"] },
    ],
    noteTitle: "Currently in development",
    note: "Sprintly is a work in progress. Explore the GitHub repository to follow along, and check back for a more detailed look as the project develops.",
  },
};

type PageProps = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return projects.map((project) => ({ slug: project.slug.toLowerCase() }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const project = projects.find((item) => item.slug.toLowerCase() === slug);
  return project ? { title: `${project.name} | Srikresh`, description: project.description } : {};
}

export default function ProjectDetailPage({ params }: PageProps) {
  return <Suspense fallback={<main className="project-detail" aria-busy="true"><div className="project-detail__inner">Loading project…</div></main>}><ProjectDetailContent params={params} /></Suspense>;
}

async function ProjectDetailContent({ params }: PageProps) {
  const { slug } = await params;
  const project = projects.find((item) => item.slug.toLowerCase() === slug);
  const detail = details[slug];
  if (!project || !detail) notFound();

  return (
    <main className="project-detail">
      <div className="project-detail__inner">
        <ProjectBackLink className="project-detail__back" />

        {project.cover && <div className="project-detail__cover">
          <Image src={project.cover} alt={`${project.name} project preview`} fill priority sizes="(max-width: 768px) 100vw, 800px" />
        </div>}

        <header className="project-detail__header">
          <div className="project-detail__title-row">
            <h1>{project.name}</h1>
            <span className="project-detail__status">{project.status}</span>
          </div>
          <p className="project-detail__description">{project.description}</p>
          <div className="project-detail__links">
            <a href={project.repoUrl} target="_blank" rel="noopener noreferrer">GitHub <svg className="project-detail__arrow" aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="5" y1="19" x2="17" y2="7" /><polyline points="7 7 17 7 17 17" /></svg></a>
            {project.liveUrl && <a href={project.liveUrl} target="_blank" rel="noopener noreferrer">Live demo <svg className="project-detail__arrow" aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="5" y1="19" x2="17" y2="7" /><polyline points="7 7 17 7 17 17" /></svg></a>}
          </div>
        </header>

        <section className="project-detail__section"><h2>Problem</h2><p>{detail.problem}</p></section>
        <section className="project-detail__section"><h2>Approach</h2><p>{detail.approach}</p></section>
        {detail.highlights && <section className="project-detail__section">
          <h2>Key features</h2>
          <ul className="project-detail__list">{detail.highlights.map((highlight) => <li key={highlight.title}><strong>{highlight.title}.</strong> {highlight.description}</li>)}</ul>
        </section>}
        <section className="project-detail__section">
          <h2>Architecture</h2>
          <dl className="project-detail__architecture">
            {detail.architecture.map((row) => <div key={row.label}><dt>{row.label}</dt><dd>{row.items.join(" · ")}</dd></div>)}
          </dl>
        </section>
        {detail.stats && <section className="project-detail__section"><h2>Stats</h2><ul className="project-detail__list">{detail.stats.map((stat) => <li key={stat.value}><strong>{stat.value}</strong> {stat.description}</li>)}</ul></section>}
        <section className="project-detail__section"><h2>{detail.noteTitle ?? "More about the project"}</h2><p>{detail.note}</p></section>
        <section className="project-detail__other-projects" aria-labelledby="other-projects-heading">
          <h2 id="other-projects-heading">Other projects</h2>
          {projects.filter((item) => item.slug.toLowerCase() !== project.slug.toLowerCase()).map((item) => (
            <Link key={item.slug} href={`/projects/${item.slug.toLowerCase()}`} replace className="project-detail__other-link">
              <span
                className={`project-detail__other-icon project-detail__other-icon--${item.slug.toLowerCase()}`}
                style={item.cover ? { backgroundImage: `url('${item.cover}')` } : undefined}
                aria-hidden="true"
              >{!item.cover && item.name.charAt(0)}</span>
              <span>{item.name}</span>
            </Link>
          ))}
        </section>
      </div>
    </main>
  );
}
