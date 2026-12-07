"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createContext, useContext, type ReactNode } from "react";
import "./OpenSourceOverlay.css";

export const OpenSourceNavigationContext = createContext<{
  intercepted: boolean;
  previousPath: string | null;
  homePreserved: boolean;
}>({ intercepted: false, previousPath: null, homePreserved: false });

export function OpenSourceOverlay({ children }: { children: ReactNode }) {
  const context = useContext(OpenSourceNavigationContext);
  const pathname = usePathname();
  return (
    <OpenSourceNavigationContext.Provider value={{ ...context, intercepted: true }}>
      <div key={pathname} className="open-source-overlay" data-lenis-prevent>{children}</div>
    </OpenSourceNavigationContext.Provider>
  );
}

export function OpenSourceBackLink({ className, listing = false }: { className: string; listing?: boolean }) {
  const { intercepted, previousPath, homePreserved } = useContext(OpenSourceNavigationContext);
  const router = useRouter();
  const backToHome = listing || (intercepted && previousPath !== "/open-source");
  const href = backToHome ? "/#open-source" : "/open-source";
  return (
    <Link href={href} className={className} scroll={false} onClick={(event) => {
      if (intercepted && (!backToHome || homePreserved) && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey && event.button === 0) {
        event.preventDefault();
        router.back();
      }
    }}>
      <svg aria-hidden="true" viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 12H5m7-7-7 7 7 7" /></svg>
      {backToHome ? "Back to home" : "Back to open source"}
    </Link>
  );
}
