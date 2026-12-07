export type ProjectKind =
  | "FULL-STACK PERN"
  | "PERFORMANCE LAB"
  | "SUPPORT WORKSPACE"
  | string;

export type ProjectStatus = "ACTIVE" | "SHIPPED" | "BUILDING";

export interface Project {
  slug: string;
  name: string;
  kind: ProjectKind;
  status: ProjectStatus;
  description: string;
  tags: string[];
  liveUrl?: string;
  repoUrl: string;
  cover?: string;
}

export const projects: Project[] = [
  {
    slug: "Relay",
    name: "Relay",
    kind: "FULL-STACK PERN",
    status: "ACTIVE",
    description:
      "An organization-aware helpdesk for managing tickets and team workflows.",
    tags: ["React 19", "Tailwind CSS", "Node.js", "Express", "JWT", "Supabase"],
    cover: "/images/projects/relay.png",
    liveUrl: "https://relay-tms.vercel.app/",
    repoUrl: "https://github.com/Devster11/RELAY",
  },
  {
    slug: "Sk-Tailoring",
    name: "Sk-Tailoring",
    kind: "Client ",
    status: "SHIPPED",
    description:
      "A tailoring showcase with an interactive gallery and WhatsApp enquiries.",
    tags: ["React 19", "Tailwind CSS"],
    cover: "/images/projects/sktailoring.png",
    liveUrl: "https://sktailoring.vercel.app/",
    repoUrl: "https://github.com/Devster11/SK-TAILORING",
  },
  {
    slug: "Sprintly",
    name: "Sprintly",
    kind: "Productivity",
    status: "BUILDING",
    description:
        "A productivity project in development. More details coming soon.",
    tags: ["React", "Express", "Supabase"],
    cover: "/images/projects/sprintly.png",
    repoUrl: "https://github.com/Kreshhhh11i/Sprintly",
  },
];

