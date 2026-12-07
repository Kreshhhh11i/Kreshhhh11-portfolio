import OpenSourcePage from "@/app/open-source/page";
import { OpenSourceOverlay } from "@/components/experience/OpenSourceNavigation";

export default function InterceptedOpenSourcePage() {
  return <OpenSourceOverlay><OpenSourcePage /></OpenSourceOverlay>;
}
