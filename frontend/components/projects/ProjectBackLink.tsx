"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useContext, useEffect } from "react";
import { ProjectOverlayContext } from "./ProjectOverlay";
import { useSound } from "@/components/shared/SoundProvider";

export function ProjectBackLink({ className }: { className: string }) {
  const router = useRouter();
  const intercepted = useContext(ProjectOverlayContext);
  const { restore: restoreSound } = useSound();
  useEffect(() => { restoreSound(); }, [restoreSound]);
  return <Link href="/#projects" className={className} onClick={event => {
    if (intercepted && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) {
      event.preventDefault();
      router.back();
    }
  }}><svg className="project-detail__back-arrow" aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="19" y1="12" x2="5" y2="12" /><polyline points="12 5 5 12 12 19" /></svg> Back to projects</Link>;
}
