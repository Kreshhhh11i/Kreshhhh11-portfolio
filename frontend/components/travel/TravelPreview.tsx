"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { current, totals } from "@/data/travel";
import { useSound } from "@/components/shared/SoundProvider";
const TravelMap = dynamic(() => import("./TravelMap"), { ssr: false });

export function TravelPreview() {
  const { prepareWave } = useSound();
  const card = useRef<HTMLAnchorElement>(null);
  const [near, setNear] = useState(false);
  const pathname = usePathname();
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) { setNear(true); observer.disconnect(); }
    }, { rootMargin: "320px" });
    observer.observe(card.current!);
    return () => observer.disconnect();
  }, []);
  return <Link ref={card} href="/travel" scroll={false} prefetch={false} className="atlas atlas-preview content-frame"
    onClick={event => {
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      prepareWave();
      try {
        sessionStorage.setItem("travel:returnScroll", String(window.scrollY));
        sessionStorage.setItem("nav:scrollY", String(window.scrollY));
      } catch {}
    }}
    aria-label={"Explore my interactive travel map, " + totals.places + " places"}>
    <div className="atlas-preview-window">
      {near && pathname === "/" && <TravelMap />}
      {current && <span className="atlas-now"><svg viewBox="0 0 18 18" width="14" height="14" fill="none" stroke="currentColor" aria-hidden="true"><circle cx="9" cy="9" r="5"/><path d="M9 1v3m0 10v3M1 9h3m10 0h3"/><circle cx="9" cy="9" r="1" fill="currentColor"/></svg> Now <span>·</span> {current.name}</span>}
      <span className="atlas-north" aria-hidden="true">N<svg viewBox="0 0 14 20" width="14" height="20"><path d="m7 1 5 15-5-4Z" fill="currentColor"/><path d="M7 1 2 16l5-4Z" fill="none" stroke="currentColor"/></svg></span>
    </div>
    <div className="atlas-preview-footer"><span>{totals.places} places · {totals.regions} regions<span className="atlas-footer-phrase">, one long way from done</span></span>
      <span className="atlas-explore">Explore <svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="5" y1="19" x2="17" y2="7" /><polyline points="7 7 17 7 17 17" /></svg></span></div>
  </Link>;
}
