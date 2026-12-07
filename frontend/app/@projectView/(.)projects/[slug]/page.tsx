import ProjectDetailPage from "@/app/projects/[slug]/page";
import { ProjectOverlay } from "@/components/projects/ProjectOverlay";

export default function InterceptedProjectPage({ params }: { params: Promise<{ slug: string }> }) {
  return <ProjectOverlay><ProjectDetailPage params={params} /></ProjectOverlay>;
}
