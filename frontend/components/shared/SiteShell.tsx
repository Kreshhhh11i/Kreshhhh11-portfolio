'use client';

import { usePathname, useSelectedLayoutSegment } from 'next/navigation';
import { useEffect, useRef, type ReactNode } from 'react';
import DotGrid from '@/components/shared/DotGrid';
import { Navbar } from '@/components/Navbar/Navbar';
import { OpeningSequence } from '@/components/shared/OpeningSequence';
import { MotionProvider } from '@/components/shared/MotionProvider';
import { OpenSourceNavigationContext } from '@/components/experience/OpenSourceNavigation';

export function SiteShell({ children, projectView }: { children: ReactNode; projectView: ReactNode }) {
  const pathname = usePathname();
  const isProject = pathname.startsWith('/projects/');
  const isOpenSource = pathname === '/open-source' || pathname.startsWith('/open-source/');
  const directProject = useRef(isProject);
  const directOpenSource = useRef(isOpenSource);
  const isTravel = pathname === '/travel';
  const contentSegment = useSelectedLayoutSegment();
  const navigation = useRef<{ current: string; previous: string | null }>({ current: pathname, previous: null });
  if (navigation.current.current !== pathname) {
    navigation.current = { current: pathname, previous: navigation.current.current };
  }
  useEffect(() => { if (!isProject) directProject.current = false; }, [isProject]);
  useEffect(() => { if (!isOpenSource) directOpenSource.current = false; }, [isOpenSource]);
  const projectOverlayOpen = isProject && !directProject.current;
  const openSourceOverlayOpen = isOpenSource && !directOpenSource.current;
  const navigationContext = { intercepted: false, previousPath: navigation.current.previous, homePreserved: !directOpenSource.current };
  if (pathname === '/admin/signatures' || (isTravel && contentSegment === 'travel') || (isOpenSource && directOpenSource.current) || (isProject && directProject.current)) return <OpenSourceNavigationContext.Provider value={navigationContext}>{children}{projectView}</OpenSourceNavigationContext.Provider>;
  return <OpenSourceNavigationContext.Provider value={navigationContext}><div className="contents" inert={isTravel || undefined} style={{ visibility: projectOverlayOpen || openSourceOverlayOpen || isTravel ? 'hidden' : undefined }}><MotionProvider><OpeningSequence>
    <DotGrid />
    <Navbar />
    <div className="relative z-10 flex-1 pt-14 sm:pt-16">{children}</div>
  </OpeningSequence></MotionProvider></div>{projectView}</OpenSourceNavigationContext.Provider>;
}
