"use client";

import { useEffect, useImperativeHandle, useRef, useState, type Ref } from "react";
import { homeId, places } from "@/data/travel";
import { mountAtlas, type Atlas } from "@/lib/travel/atlas";

export type MapControls = Pick<Atlas, "focus" | "zoom">;
type Props = {
  controls?: Ref<MapControls>;
  interactive?: boolean;
  active?: string | null;
  selected?: string | null;
  onHover?: (id: string | null) => void;
  onSelect?: (id: string) => void;
  onCoordinates?: (latitude: number, longitude: number) => void;
  onWave?: () => void;
};

export default function TravelMap({ controls, interactive = false, active = null, selected, onHover, onSelect, onCoordinates, onWave }: Props) {
  const root = useRef<HTMLDivElement>(null);
  const atlas = useRef<Atlas | null>(null);
  const [failed, setFailed] = useState(false);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    atlas.current = mountAtlas(root.current!, interactive, () => setFailed(true), onCoordinates, onWave, () => setReady(true));
    return () => { atlas.current?.dispose(); atlas.current = null; };
  }, [interactive, onCoordinates, onWave]);
  useEffect(() => { atlas.current?.highlight(active); }, [active]);
  useImperativeHandle(controls, () => ({
    focus: id => atlas.current?.focus(id),
    zoom: factor => atlas.current?.zoom(factor),
  }), []);
  return <div ref={root} className="atlas-map" role={interactive ? "region" : undefined}
    tabIndex={interactive ? 0 : undefined} aria-label={interactive ? "Travel map. Arrow keys pan, plus and minus zoom." : undefined}
    aria-hidden={interactive ? undefined : true}>
    <div className="atlas-focus-area" />
    <canvas aria-hidden="true" /><canvas aria-hidden="true" />
    {places.map((place, index) => {
      const Marker = interactive ? "button" : "span";
      const isHome = place.id === homeId;
      const isCurrent = place.roles.includes("current");
      return <Marker key={place.id} data-place={place.id}
        className={["atlas-marker", isHome && "is-home", isCurrent && "is-now",
          place.roles.some(role => role === "birthplace" || role === "native") && "is-origin",
          (active === place.id || selected === place.id) && "is-active"].filter(Boolean).join(" ")}
        aria-label={interactive ? "Explore " + place.name : undefined} type={interactive ? "button" : undefined}
        aria-pressed={interactive ? selected === place.id : undefined}
        onPointerEnter={interactive ? e => { if (e.pointerType !== "touch") onHover?.(place.id); } : undefined}
        onPointerLeave={interactive ? () => onHover?.(null) : undefined}
        onFocus={interactive ? () => onHover?.(place.id) : undefined}
        onBlur={interactive ? () => onHover?.(null) : undefined} onClick={interactive ? () => onSelect?.(place.id) : undefined}>
        <span className="atlas-symbol" style={{ animationDelay: index * 70 + "ms" }}><i /></span>
        <span className="atlas-label">{place.name}</span>
      </Marker>;
    })}
    {!ready && <small className="atlas-map-error" role="status">{failed ? "Coastline unavailable. The marked places are still available." : "Loading map…"}</small>}
  </div>;
}
