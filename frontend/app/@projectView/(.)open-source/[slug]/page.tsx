import OpenSourceRepositoryPage from "@/app/open-source/[slug]/page";
import { OpenSourceOverlay } from "@/components/experience/OpenSourceNavigation";

export default function InterceptedOpenSourceRepositoryPage({ params }: { params: Promise<{ slug: string }> }) {
  return <OpenSourceOverlay><OpenSourceRepositoryPage params={params} /></OpenSourceOverlay>;
}
