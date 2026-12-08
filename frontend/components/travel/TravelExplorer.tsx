"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { groups, home, places, roles, totals, type TravelPlace } from "@/data/travel";
import { distanceKm } from "@/lib/travel/geometry";
import { applyPortfolioTheme, themeRevealRadius } from "@/lib/theme";
import { useSound } from "@/components/shared/SoundProvider";
import { restoreCompletedIntro } from "@/components/shared/OpeningSequence";
import TravelMap, { type MapControls } from "./TravelMap";
import { TravelIllustration } from "./TravelIllustration";
import { TravelIntroduction } from "./TravelIntroduction";
import "./travel.css";

function focusHeading(node: HTMLHeadingElement | null) { node?.focus({ preventScroll: true }); }
function PlaceDetails({ place, back }: { place: TravelPlace; back: () => void }) {
  return <>
    <button className="atlas-all" onClick={back}>← All places</button>
    <TravelIllustration id={place.id} name={place.name} />
    <h1 tabIndex={-1} ref={focusHeading}>{place.name}</h1>
    <p className="atlas-meta">{[place.locality, place.state, place.country].filter(Boolean).join(" · ")}</p>
    <p className="atlas-place-coordinates" aria-label="Place coordinates">
      {Math.abs(place.coordinates.latitude).toFixed(4)}° {place.coordinates.latitude < 0 ? "S" : "N"} · {Math.abs(place.coordinates.longitude).toFixed(4)}° {place.coordinates.longitude < 0 ? "W" : "E"}
    </p>
    {place.description && <p className="atlas-memory">{place.description}</p>}
    <div className="atlas-distance">{place.visitedYears?.length ? <span>{place.visitedYears.join(" · ")}　/　</span> : null}
      {distanceKm(home.coordinates, place.coordinates).toLocaleString("en-IN")} km from home</div>
  </>;
}

export function TravelExplorer({ intercepted = false }: { intercepted?: boolean }) {
  const maps = useRef<MapControls>(null);
  const themeTransitioning = useRef(false);
  const { enabled, toggle: toggleSound, restore, prepareWave, playWave, stopWave } = useSound();
  useEffect(() => { restore(); }, [restore]);
  useEffect(() => {
    const pause = () => { if (document.hidden) stopWave(); };
    document.addEventListener("visibilitychange", pause);
    // Direct visits may need a gesture before the browser allows audio.
    const unlock = () => prepareWave();
    document.addEventListener("pointerdown", unlock, { once: true });
    document.addEventListener("keydown", unlock, { once: true });
    return () => {
      document.removeEventListener("visibilitychange", pause);
      document.removeEventListener("pointerdown", unlock);
      document.removeEventListener("keydown", unlock);
      stopWave();
    };
  }, [prepareWave, stopWave]);
  const coordinateReadout = useRef<HTMLElement>(null);
  const updateCoordinates = useCallback((latitude: number, longitude: number) => {
    if (coordinateReadout.current) {
      coordinateReadout.current.textContent = `${Math.abs(latitude).toFixed(2)}° ${latitude < 0 ? "S" : "N"} · ${Math.abs(longitude).toFixed(2)}° ${longitude < 0 ? "W" : "E"}`;
    }
  }, []);
  const router = useRouter();
  const [selected, setSelected] = useState<string | null>(null);
  const [hover, setHover] = useState<string | null>(null);
  const [collapsed, setCollapsed] = useState(false);
  const explorerRef = useRef<HTMLElement>(null);
  const panelRef = useRef<HTMLElement>(null);
  const panelDrag = useRef<{ id: number; startY: number; startOffset: number; maxOffset: number; moved: boolean } | null>(null);
  const suppressHandleClick = useRef(false);
  const reduced = useReducedMotion();
  const place = places.find(p => p.id === selected);
  const focusOverview = useRef(false);
  useEffect(() => {
    document.documentElement.classList.add("atlas-open");
    return () => document.documentElement.classList.remove("atlas-open");
  }, []);
  function select(id: string | null) {
    focusOverview.current = !id && selected !== null;
    setSelected(id); setHover(null); setCollapsed(false); maps.current?.focus(id);
  }
  async function theme(event: React.MouseEvent<HTMLButtonElement>) {
    if (themeTransitioning.current) return;
    themeTransitioning.current = true;
    const button = event.currentTarget;
    const next = document.documentElement.dataset.theme === "light" ? "dark" : "light";
    const update = () => applyPortfolioTheme(next);
    if (!("startViewTransition" in document) || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      update();
      themeTransitioning.current = false;
      window.dispatchEvent(new Event("portfolio:theme-settled"));
      return;
    }
    const rect = button.getBoundingClientRect();
    const x = event.clientX || rect.left + rect.width / 2;
    const y = event.clientY || rect.top + rect.height / 2;
    const radius = themeRevealRadius(x, y);
    try {
      const transition = document.startViewTransition(() => {
        document.documentElement.classList.add("theme-switching");
        update();
      });
      await transition.ready;
      await document.documentElement.animate(
        { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
        { duration: 850, easing: "cubic-bezier(0.25, 1, 0.4, 1)", pseudoElement: "::view-transition-new(root)" }
      ).finished;
      await transition.finished;
    } catch {
      if (document.documentElement.dataset.theme !== next) update();
    } finally {
      document.documentElement.classList.remove("theme-switching");
      themeTransitioning.current = false;
      window.dispatchEvent(new Event("portfolio:theme-settled"));
    }
  }
  return <main ref={explorerRef} className="atlas atlas-explorer" data-collapsed={collapsed || undefined} data-lenis-prevent>
    <TravelMap interactive controls={maps} active={hover} selected={selected} onHover={setHover} onSelect={select} onCoordinates={updateCoordinates} onWave={playWave} />
    <Link href="/#travel" className="atlas-home atlas-control" onClick={event => {
      if (intercepted && event.button === 0 && !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey) {
        event.preventDefault(); router.back();
      } else if (!intercepted && event.button === 0 && !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey) {
        event.preventDefault();
        restoreCompletedIntro();
        let savedPosition: string | null = null;
        try {
          savedPosition = sessionStorage.getItem("travel:returnScroll");
          if (savedPosition !== null) sessionStorage.setItem("nav:scrollY", savedPosition);
        } catch {}
        router.push(savedPosition !== null ? "/" : "/#travel", { scroll: savedPosition === null });
      }
    }}><svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="19" y1="19" x2="7" y2="7" /><polyline points="17 7 7 7 7 17" /></svg> Home</Link>
    <div className="atlas-top-controls">
    <button type="button" className="atlas-sound atlas-control" data-sound-toggle onClick={toggleSound} aria-label={enabled ? "Mute sounds" : "Enable sounds"} aria-pressed={enabled} title={enabled ? "Mute sounds" : "Enable sounds"}>
      <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M11 5 6 9H3v6h3l5 4V5Z" />
        {enabled ? <><path d="M15 9a4 4 0 0 1 0 6" /><path d="M18 6a8 8 0 0 1 0 12" /></> : <><path d="m16 9 5 6" /><path d="m21 9-5 6" /></>}
      </svg>
    </button>
    <button className="atlas-theme atlas-control" onClick={theme} aria-label="Switch map and portfolio theme" title="Switch theme">
      <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
        <g className="atlas-sun"><circle cx="12" cy="12" r="4"/><path d="M12 2v3m0 14v3M2 12h3m14 0h3M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2"/></g>
        <path className="atlas-moon" d="M20 14A8.5 8.5 0 0 1 10 4a8.5 8.5 0 1 0 10 10Z"/>
      </svg>
    </button>
    </div>
    <aside className="atlas-panel" aria-label="Travel journal" ref={panelRef}>
      <button type="button" className="atlas-handle" aria-label={collapsed ? "Expand travel journal" : "Collapse travel journal"}
        aria-expanded={!collapsed} aria-controls="atlas-journal"
        onPointerDown={event => {
          if (event.button !== 0 || !panelRef.current || !explorerRef.current) return;
          const maxOffset = Math.max(0, panelRef.current.offsetHeight - 44);
          const startOffset = parseFloat(getComputedStyle(explorerRef.current).getPropertyValue("--atlas-panel-offset")) || 0;
          panelDrag.current = { id: event.pointerId, startY: event.clientY, startOffset, maxOffset, moved: false };
          suppressHandleClick.current = false;
          event.currentTarget.setPointerCapture(event.pointerId);
        }}
        onPointerMove={event => {
          const drag = panelDrag.current;
          const panel = panelRef.current;
          const explorer = explorerRef.current;
          if (!drag || drag.id !== event.pointerId || !panel || !explorer) return;
          const delta = event.clientY - drag.startY;
          if (!drag.moved && Math.abs(delta) < 6) return;
          drag.moved = true;
          panel.dataset.dragging = "true";
          explorer.dataset.panelDragging = "true";
          explorer.style.setProperty("--atlas-panel-offset", `${Math.max(0, Math.min(drag.maxOffset, drag.startOffset + delta))}px`);
        }}
        onPointerUp={event => {
          const drag = panelDrag.current;
          const panel = panelRef.current;
          const explorer = explorerRef.current;
          if (!drag || drag.id !== event.pointerId || !panel || !explorer) return;
          panelDrag.current = null;
          if (!drag.moved) return;
          suppressHandleClick.current = true;
          const offset = Math.max(0, Math.min(drag.maxOffset, drag.startOffset + event.clientY - drag.startY));
          flushSync(() => setCollapsed(offset > drag.maxOffset / 2));
          delete panel.dataset.dragging;
          delete explorer.dataset.panelDragging;
          // Commit the dragged position before starting the snap transition.
          void explorer.offsetWidth;
          explorer.style.removeProperty("--atlas-panel-offset");
        }}
        onPointerCancel={() => {
          panelDrag.current = null;
          if (panelRef.current) {
            delete panelRef.current.dataset.dragging;
          }
          if (explorerRef.current) {
            delete explorerRef.current.dataset.panelDragging;
            void explorerRef.current.offsetWidth;
            explorerRef.current.style.removeProperty("--atlas-panel-offset");
          }
        }}
        onClick={event => {
          if (event.detail > 0 && suppressHandleClick.current) {
            suppressHandleClick.current = false;
            return;
          }
          setCollapsed(value => !value);
        }}><i /></button>
      <div className="atlas-panel-scroll" id="atlas-journal">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={selected ?? "overview"} className={place ? "atlas-details" : "atlas-overview"}
            initial={{ opacity: 0, y: reduced ? 0 : 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: reduced ? 0 : -3 }}
            transition={{ duration: reduced ? 0 : 0.19, ease: "easeOut" }}>
            {place ? <PlaceDetails place={place} back={() => select(null)} /> : <>
              <h1 tabIndex={-1} ref={node => {
                if (node && focusOverview.current) { focusOverview.current = false; focusHeading(node); }
              }}>Places I’ve been</h1>
              <p className="atlas-opening"><TravelIntroduction /></p>
              <p className="atlas-stats">{totals.places} places <span>·</span> {totals.regions} regions</p>
              <div className="atlas-groups">
                {groups.map(group => <section key={group.region}>
                  <h2>{totals.countries > 1 ? group.region : group.places[0].state}<span>{String(group.places.length).padStart(2, "0")}</span></h2>
                  <ul>{group.places.map(p => <li key={p.id}><button className={hover === p.id ? "is-active" : ""}
                    onMouseEnter={() => setHover(p.id)} onMouseLeave={() => setHover(null)}
                    onFocus={() => setHover(p.id)} onBlur={() => setHover(null)} onClick={() => select(p.id)}>
                    {p.name}{p.roles.filter(role => role !== "visited" && role !== "home" && role !== "current").map(role => <small key={role}>{roles[role]}</small>)}
                  </button></li>)}</ul>
                </section>)}
              </div>
            </>}
          </motion.div>
        </AnimatePresence>
      </div>
    </aside>
    <div className="atlas-controls" aria-label="Map controls" role="group">
      <span ref={coordinateReadout} className="atlas-coordinates" aria-label="Map center coordinates" />
      <button className="atlas-control atlas-recenter" title="Recenter map" aria-label="Recenter map" onClick={() => select(null)}>
        <svg viewBox="0 0 24 24" width="18" height="18" stroke="currentColor" fill="none" strokeWidth="1.5" aria-hidden="true"><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="1.5"/><path d="M12 2v4m0 12v4M2 12h4m12 0h4"/></svg>
      </button>
      <div className="atlas-zoom"><button aria-label="Zoom in" title="Zoom in" onClick={() => maps.current?.zoom(1.65)}>+</button>
        <button aria-label="Zoom out" title="Zoom out" onClick={() => maps.current?.zoom(1 / 1.65)}>−</button></div>
    </div>
    <a className="atlas-credit" href="/maps/SOURCES.txt" target="_blank" rel="noreferrer">Natural Earth · GeoNames</a>
  </main>;
}
