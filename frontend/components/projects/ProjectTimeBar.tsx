"use client";

import React, { useState, useEffect, useCallback, useRef } from "react";
import "./ProjectTimeBar.css";

export interface TimeBarProject {
  slug?: string;
  name: string;
}

export interface ProjectTimeBarProps {
  projects: TimeBarProject[];
  activeIndex: number;
  onSelect: (index: number) => void;
  duration?: number;
  paused?: boolean;
  className?: string;
}

export default function ProjectTimeBar({
  projects,
  activeIndex,
  onSelect,
  duration = 5200,
  paused = false,
  className = "",
}: ProjectTimeBarProps) {
  const [fillKey, setFillKey] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const [cursorProgress, setCursorProgress] = useState<number | null>(null);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const handlePointerMove = useCallback((event: React.PointerEvent<HTMLDivElement>) => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect || rect.width <= 0) return;
    const ratio = Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width));
    setCursorProgress(ratio * (projects.length - 1));
  }, [projects.length]);

  // Check prefers-reduced-motion
  useEffect(() => {
    if (typeof window === "undefined") return;

    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setPrefersReducedMotion(mq.matches);

    const handler = (e: MediaQueryListEvent) => setPrefersReducedMotion(e.matches);
    mq.addEventListener("change", handler);

    return () => {
      mq.removeEventListener("change", handler);
    };
  }, []);

  const handleSegmentClick = useCallback(
    (index: number) => {
      if (index === activeIndex) {
        setFillKey((k) => k + 1);
      }
      onSelect(index);
    },
    [activeIndex, onSelect]
  );

  return (
    <nav
      className={`project-time-bar ${className}`}
      aria-label="Project timeline navigation"
    >
      {/* Expand mode activates ONLY when hovering or focusing the bar (.time-bar-segments) */}
      <div
        ref={containerRef}
        className={`time-bar-segments ${isHovered ? "is-expanded" : ""}`}
        role="tablist"
        aria-orientation="horizontal"
        onPointerEnter={(e) => {
          if (e.pointerType !== "mouse") return;
          setIsHovered(true);
          handlePointerMove(e);
        }}
        onPointerMove={(e) => { if (e.pointerType === "mouse") handlePointerMove(e); }}
        onPointerLeave={() => {
          setIsHovered(false);
          setCursorProgress(null);
        }}
      >
        {projects.map((project, index) => {
          const isActive = index === activeIndex;
          const displayIndex = String(index + 1).padStart(2, "0");
          let dynamicWidth: number | undefined;
          if (isHovered && cursorProgress !== null) {
            const weight = Math.max(0, 1 - Math.abs(cursorProgress - index));
            dynamicWidth = Math.round(54 + 64 * weight);
          } else if (isHovered) {
            dynamicWidth = isActive ? 118 : 54;
          }

          return (
            <button
              key={project.slug ?? index}
              type="button"
              role="tab"
              aria-selected={isActive}
              aria-label={`Project ${displayIndex}: ${project.name}`}
              tabIndex={0}
              onClick={() => handleSegmentClick(index)}
              onFocus={(e) => {
                if (!e.currentTarget.matches(":focus-visible")) return;
                setIsHovered(true);
                setCursorProgress(index);
              }}
              onBlur={() => {
                setIsHovered(false);
                setCursorProgress(null);
              }}
              className={`time-bar-btn ${isActive ? "is-active" : ""}`}
            >
              <div
                className="time-bar-track"
                style={dynamicWidth ? { width: `${dynamicWidth}px` } : undefined}
              >
                {isActive && (
                  <span
                    key={`${activeIndex}-${fillKey}`}
                    className="time-bar-fill"
                    style={{
                      animationDuration: `${duration}ms`,
                      animationPlayState: paused ? "paused" : "running",
                    }}
                    onAnimationEnd={() => {
                      if (!paused && !prefersReducedMotion && projects.length > 1) {
                        onSelect((activeIndex + 1) % projects.length);
                      }
                    }}
                  />
                )}
              </div>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
