"use client";

import { createContext, type ReactNode } from "react";

export const ProjectOverlayContext = createContext(false);

export function ProjectOverlay({ children }: { children: ReactNode }) {
  return <ProjectOverlayContext.Provider value={true}><div className="project-detail-overlay" data-lenis-prevent>{children}</div></ProjectOverlayContext.Provider>;
}
