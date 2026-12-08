"use client";

import React, { useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { motion } from "framer-motion";
import { COMPACT_LAPTOP_QUERY, MOBILE_NAV_QUERY, NAV, NavItem } from "@/lib/nav-config";
import { applyPortfolioTheme, themeRevealRadius } from "@/lib/theme";
import { useSound } from "@/components/shared/SoundProvider";
import { MobileSocialMenu } from "@/components/hero/HeroSocials";
import "./Navbar.css";

const OPEN_CLOSE_EASE = [0.22, 1, 0.36, 1] as const;

// Default pre-computed intrinsic widths (px) including padding
const DEFAULT_LABEL_WIDTHS = [47, 33, 73, 63, 44, 83, 48, 61];
const CURRENT_LABEL_WIDTHS = [47, 34, 74, 64, 46, 85, 50, 62];
const DEFAULT_BRANCH_WIDTH = 34;

const sectionIcons: Record<NavItem["id"], React.ReactNode> = {
  home: <><path d="m3 10 9-7 9 7" /><path d="M5 9v11h14V9M9 20v-6h6v6" /></>,
  exp: <><rect x="3" y="7" width="18" height="13" rx="2" /><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 12h18" /></>,
  "open-source": <><circle cx="6" cy="5" r="2" /><circle cx="18" cy="6" r="2" /><circle cx="6" cy="19" r="2" /><path d="M6 7v10M18 8c0 4-3 4-7 4H6" /></>,
  projects: <><path d="M3 6h7l2 2h9v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" /></>,
  skills: <><path d="m8 8-4 4 4 4M16 8l4 4-4 4M14 4l-4 16" /></>,
  playground: <><rect x="3" y="7" width="18" height="12" rx="5" /><path d="M7 13h4m-2-2v4m7-3h.01M18 14h.01" /></>,
  travel: <><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3a15 15 0 0 1 0 18M12 3a15 15 0 0 0 0 18" /></>,
  contact: <><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m4 7 8 6 8-6" /></>,
};

const timeFormatter = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Asia/Kolkata",
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  hour12: false,
});

function mobileLabel(item: NavItem) {
  if (item.id === "exp") return "Experience";
  return item.label;
}

function MobileSectionPicker({ active, complete, navigate }: {
  active: number;
  complete: boolean;
  navigate: (event: React.MouseEvent<HTMLAnchorElement>, id: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const picker = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const current = NAV[active];

  useEffect(() => {
    if (!open) return;
    const dismissOutside = (event: PointerEvent) => {
      if (!picker.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", dismissOutside);
    return () => document.removeEventListener("pointerdown", dismissOutside);
  }, [open]);

  return (
    <div className="mobile-section-picker" ref={picker}
      onBlur={event => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      }}
      onKeyDown={event => {
        if (open && event.key === "Escape") {
          setOpen(false);
          trigger.current?.focus({ preventScroll: true });
        }
      }}>
      <button type="button" className="mobile-section-trigger" ref={trigger}
        aria-expanded={open} aria-controls="mobile-section-list"
        aria-label={`Choose section, current section: ${mobileLabel(current)}`}
        onClick={() => setOpen(value => !value)}>
        <span className="mobile-section-reel" aria-hidden="true">
          {NAV.map((item, index) => (
            <span key={item.id} className="mobile-section-face"
              data-position={index === active ? "current" : index < active ? "below" : "above"}>
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">{sectionIcons[item.id]}</svg>
              {mobileLabel(item)}
            </span>
          ))}
        </span>
        <svg className="section-chevron" width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" aria-hidden="true"><path d="m2 4 4 4 4-4" /></svg>
      </button>
      <ul id="mobile-section-list" className="mobile-section-list" data-open={open} inert={!open} data-lenis-prevent>
        {NAV.map((item, index) => (
          <li key={item.id}>
            <a href={`#${item.id === "exp" ? "experience" : item.id}`}
              aria-current={index === active ? "location" : undefined}
              onClick={event => {
                setOpen(false);
                trigger.current?.focus({ preventScroll: true });
                navigate(event, item.id);
              }}>
              <span className="mobile-section-number" data-completed={index < active || complete} aria-hidden="true">
                <svg className="mobile-section-ring" viewBox="0 0 32 32" fill="none" aria-hidden="true"
                  style={{ "--section-index": index } as React.CSSProperties}>
                  <circle cx="16" cy="16" r="15" pathLength="1" />
                </svg>
                <span>{String(index).padStart(2, "0")}</span>
                <svg width="16" height="16" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path pathLength="1" d="M3.2 6.3l2 2 3.6-4.2" />
                </svg>
              </span>
              {mobileLabel(item)}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}

function getNowIST(): string {
  const now = new Date();
  const parts = timeFormatter.formatToParts(now);
  const hour = parts.find((p) => p.type === "hour")?.value.padStart(2, "0") || "00";
  const minute = parts.find((p) => p.type === "minute")?.value.padStart(2, "0") || "00";
  const second = parts.find((p) => p.type === "second")?.value.padStart(2, "0") || "00";
  return `${hour}:${minute}:${second} IST`;
}

export function Navbar() {
  const { enabled: soundEnabled, toggle: toggleSound, restore: restoreSound } = useSound();
  useEffect(() => { restoreSound(); }, [restoreSound]);
  useEffect(() => {
    document.documentElement.dataset.navMotionReady = "true";
    window.dispatchEvent(new Event("portfolio:motion-ready"));
    return () => { delete document.documentElement.dataset.navMotionReady; };
  }, []);
  const [currentIdx, setCurrentIdx] = useState<number>(0);
  const [pageComplete, setPageComplete] = useState(false);
  // Never render a placeholder like 00:00:00. Empty initially, populated in layout effect before paint.
  const [timeString, setTimeString] = useState<string>("");
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  const [mounted, setMounted] = useState<boolean>(false);
  const [animationsReady, setAnimationsReady] = useState<boolean>(false);
  const [toastItem, setToastItem] = useState<NavItem | null>(null);
  const [showToast, setShowToast] = useState<boolean>(false);
  const [isCompact, setIsCompact] = useState<boolean>(false);
  const [isHoverExpanded, setIsHoverExpanded] = useState<boolean>(false);
  const [isMobile, setIsMobile] = useState(false);
  const [isSmallMobile, setIsSmallMobile] = useState(false);

  // Exact measured widths for continuous, zero-snap animations
  const [labelWidths, setLabelWidths] = useState<number[]>(DEFAULT_LABEL_WIDTHS);
  const [branchWidth, setBranchWidth] = useState<number>(DEFAULT_BRANCH_WIDTH);

  const isExpanded = !isMobile && (!isCompact || isHoverExpanded);

  const navRef = useRef<HTMLElement | null>(null);
  const dotRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const segRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const headRefs = useRef<(HTMLElement | null)[]>([]);
  const textRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const branchTextRef = useRef<HTMLSpanElement | null>(null);

  const topsRef = useRef<number[]>([]);
  const targetsRef = useRef<number[]>([]);
  const lastPRef = useRef<number[]>(new Array(NAV.length - 1).fill(-1));
  const lastIdxRef = useRef<number>(0);
  const pageCompleteRef = useRef(false);
  const rafIdRef = useRef<number | null>(null);
  const measureTopsRef = useRef<() => void>(() => {});
  const isCompactRef = useRef<boolean>(false);
  const hasMountedRef = useRef<boolean>(false);
  const toastTimerRef = useRef<NodeJS.Timeout | null>(null);
  const shownToastSectionsRef = useRef<Set<string>>(new Set());
  const hoverTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const isThemeTransitioningRef = useRef<boolean>(false);

  // Initial client setup: sync theme, clock, active section, compact state & progress
  useEffect(() => {
    setMounted(true);

    const updateMobile = () => {
      const w = window.innerWidth;
      setIsMobile(window.matchMedia(MOBILE_NAV_QUERY).matches);
      setIsSmallMobile(w <= 360);
    };
    updateMobile();
    window.addEventListener("resize", updateMobile);

    // Initial theme sync
    const currentTheme =
      (document.documentElement.getAttribute("data-theme") as "dark" | "light") ||
      (document.documentElement.classList.contains("light") ? "light" : "dark");
    setTheme(currentTheme);
    const syncTheme = () => setTheme(document.documentElement.dataset.theme === "light" ? "light" : "dark");
    window.addEventListener("portfolio:theme-settled", syncTheme);

    // Set real time immediately before paint
    setTimeString(getNowIST());

    // Read attributes set by the head script
    const htmlNav = document.documentElement.getAttribute("data-nav");
    const htmlActive = document.documentElement.getAttribute("data-nav-active");

    let scrollY = window.scrollY || document.documentElement.scrollTop || 0;
    try {
      const savedScroll = sessionStorage.getItem("nav:scrollY");
      if (savedScroll && scrollY === 0) {
        const parsed = parseFloat(savedScroll);
        if (parsed > 0) {
          window.scrollTo({ top: parsed, behavior: "instant" as ScrollBehavior });
          scrollY = window.scrollY || parsed;
        }
      }
    } catch {}

    const compactFlag = window.matchMedia(COMPACT_LAPTOP_QUERY).matches || htmlNav === "compact" || scrollY > 80;
    isCompactRef.current = compactFlag;
    setIsCompact(compactFlag);

    let activeIndex = 0;
    if (htmlActive) {
      const foundIdx = NAV.findIndex((n) => n.id === htmlActive);
      if (foundIdx >= 0) activeIndex = foundIdx;
    }
    lastIdxRef.current = activeIndex;
    setCurrentIdx(activeIndex);

    // Ensure session storage and html attributes are in sync
    try {
      sessionStorage.setItem("nav:compact", compactFlag ? "true" : "false");
      sessionStorage.setItem("nav:active", NAV[activeIndex].id);
      document.documentElement.setAttribute("data-nav", compactFlag ? "compact" : "expanded");
      document.documentElement.setAttribute("data-nav-active", NAV[activeIndex].id);
    } catch {}

    // Double requestAnimationFrame to ensure the first paint finishes before enabling animations
    let frameId2: number;
    const frameId1 = requestAnimationFrame(() => {
      frameId2 = requestAnimationFrame(() => {
        document.documentElement.setAttribute("data-nav-ready", "true");
        setAnimationsReady(true);
      });
    });

    return () => {
      window.removeEventListener("resize", updateMobile);
      window.removeEventListener("portfolio:theme-settled", syncTheme);
      cancelAnimationFrame(frameId1);
      cancelAnimationFrame(frameId2);
    };
  }, []);

  // Normal runtime effects: clock ticking, font measurement, scroll listeners
  useEffect(() => {
    // 1-second clock interval
    const clockInterval = setInterval(() => {
      setTimeString(getNowIST());
    }, 1000);

    const mobileLayout = window.matchMedia(MOBILE_NAV_QUERY);
    const measureWidths = () => {
      if (mobileLayout.matches) return;
      const measured = textRefs.current.map((el, i) => {
        if (!el) return DEFAULT_LABEL_WIDTHS[i];
        return Math.ceil(el.getBoundingClientRect().width);
      });
      setLabelWidths((prev) => {
        const changed = measured.some((w, i) => Math.abs(w - prev[i]) > 2);
        return changed ? measured : prev;
      });

      if (branchTextRef.current) {
        const bw = Math.ceil(branchTextRef.current.getBoundingClientRect().width);
        setBranchWidth((prev) => (Math.abs(bw - prev) > 1 ? bw : prev));
      }
    };

    if (document.fonts) {
      document.fonts.ready.then(measureWidths);
    } else {
      measureWidths();
    }

    // Scroll calculation logic
    let maxScroll = 0;
    const laptopLayout = window.matchMedia(COMPACT_LAPTOP_QUERY);
    const measureTops = () => {
      const currentScrollY = window.scrollY || document.documentElement.scrollTop || 0;
      const innerHeight = window.innerHeight;
      const scrollHeight = document.documentElement.scrollHeight;
      maxScroll = Math.max(0, scrollHeight - innerHeight);
      const offset = innerHeight / 2;

      const rawTops = NAV.map((item) => {
        const el = document.getElementById(item.id === "exp" ? "experience" : item.id);
        if (!el) return 0;
        return el.getBoundingClientRect().top + currentScrollY;
      });
      topsRef.current = rawTops;

      targetsRef.current = rawTops.map((top, i) => {
        if (i === 0) return 0;
        return Math.min(Math.max(0, top - offset), maxScroll);
      });
    };
    measureTopsRef.current = measureTops;

    const updateScroll = () => {
      const scrollY = window.scrollY || document.documentElement.scrollTop || 0;
      // Transformed content can change the scroll extent without resizing the body.
      if (maxScroll !== Math.max(0, document.documentElement.scrollHeight - window.innerHeight)) {
        measureTops();
      }
      const targets = targetsRef.current;

      // Guard against frame lag before scroll restoration or before ready
      if (!animationsReady && scrollY <= 40 && isCompactRef.current) {
        return;
      }

      // Hysteresis for compact mode
      const currentCompact = isCompactRef.current;
      const shouldCompact = laptopLayout.matches || (currentCompact ? scrollY > 40 : scrollY > 80);
      if (shouldCompact !== currentCompact) {
        isCompactRef.current = shouldCompact;
        setIsCompact(shouldCompact);
        try {
          sessionStorage.setItem("nav:compact", shouldCompact ? "true" : "false");
          document.documentElement.setAttribute("data-nav", shouldCompact ? "compact" : "expanded");
        } catch {}
        if (!shouldCompact) {
          setIsHoverExpanded(false);
        }
      }

      if (!targets.length) return;

      const atEnd = maxScroll > 0 && scrollY >= maxScroll - 1;
      if (atEnd !== pageCompleteRef.current) {
        pageCompleteRef.current = atEnd;
        setPageComplete(atEnd);
      }

      let idx = 0;
      let frac = 0;

      if (scrollY <= 0) {
        idx = 0;
        frac = 0;
      } else if (atEnd) {
        idx = targets.length - 1;
        frac = 0;
      } else {
        for (let i = 0; i < targets.length; i++) {
          // Browser scroll positions are rounded, but measured section tops may be fractional.
          if (scrollY + 1 >= targets[i]) {
            idx = i;
          } else {
            break;
          }
        }
        if (idx < targets.length - 1) {
          const span = targets[idx + 1] - targets[idx];
          if (span > 0) {
            frac = Math.min(1, Math.max(0, (scrollY - targets[idx]) / span));
          }
        }
      }

      const progress = idx + frac;
      if (mobileLayout.matches) {
        const last = targets.length - 1;
        const finalFraction = (scrollY - targets[last]) / Math.max(1, maxScroll - targets[last]);
        const steps = atEnd ? targets.length : idx === last ? last + Math.max(0, finalFraction) : progress;
        navRef.current?.style.setProperty("--scroll-steps", String(steps));
      }

      // Update segment lines and HEAD dots with direct DOM properties
      for (let k = 0; k < NAV.length - 1; k++) {
        const p = Math.min(1, Math.max(0, progress - k));
        if (Math.abs(p - lastPRef.current[k]) > 0.001) {
          lastPRef.current[k] = p;
          const segEl = segRefs.current[k];
          if (segEl) {
            segEl.style.setProperty("--p", p.toFixed(4));
          }
          const headEl = headRefs.current[k];
          if (headEl) {
            headEl.style.opacity = p > 0.005 && p < 0.995 ? "1" : "0";
          }
        }
      }

      // Check for index change
      if (idx !== lastIdxRef.current) {
        const prevIdx = lastIdxRef.current;
        lastIdxRef.current = idx;
        setCurrentIdx(idx);
        try {
          sessionStorage.setItem("nav:active", NAV[idx].id);
          document.documentElement.setAttribute("data-nav-active", NAV[idx].id);
        } catch {}

        // Animations & toasts ONLY after page is ready and active interaction occurs
        if (hasMountedRef.current && animationsReady) {
          if (idx > prevIdx) {
            for (let k = prevIdx; k < idx; k++) {
              const dotEl = dotRefs.current[k];
              if (dotEl) {
                dotEl.animate(
                  [
                    { boxShadow: "0 0 0 0 var(--accent)" },
                    { boxShadow: "0 0 0 14px transparent" },
                  ],
                  { duration: 650, easing: "ease-out" }
                );
              }
            }
          }

          const currentDotEl = dotRefs.current[idx];
          if (currentDotEl) {
            currentDotEl.animate(
              [
                { boxShadow: "0 0 0 0 var(--glow)" },
                { boxShadow: "0 0 0 13px transparent" },
              ],
              { duration: 550, easing: "ease-out" }
            );
          }

          // Show each section's message once, while moving down the page.
          if (mobileLayout.matches && idx > prevIdx && !shownToastSectionsRef.current.has(NAV[idx].id)) {
            shownToastSectionsRef.current.add(NAV[idx].id);
            setToastItem(NAV[idx]);
            setShowToast(true);
            if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
            toastTimerRef.current = setTimeout(() => {
              setShowToast(false);
            }, 1800);
          } else if (idx < prevIdx) {
            if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
            setShowToast(false);
          }
        }
      }
    };

    const onScroll = () => {
      if (rafIdRef.current !== null) return;
      rafIdRef.current = requestAnimationFrame(() => {
        updateScroll();
        rafIdRef.current = null;
      });
    };

    const onPageHide = () => {
      try {
        sessionStorage.setItem("nav:compact", isCompactRef.current ? "true" : "false");
        sessionStorage.setItem("nav:active", NAV[lastIdxRef.current]?.id || "home");
        sessionStorage.setItem("nav:scrollY", String(Math.round(window.scrollY || 0)));
      } catch {}
    };

    // Initialize measurements and initial scroll calculation
    measureTops();
    updateScroll();
    hasMountedRef.current = true;

    window.addEventListener("scroll", onScroll, { passive: true });
    const onLayoutChange = () => {
      measureTops();
      onScroll();
    };
    window.addEventListener("resize", onLayoutChange, { passive: true });
    window.addEventListener("load", onLayoutChange, { passive: true });
    window.addEventListener("pagehide", onPageHide);
    window.addEventListener("portfolio:theme-settled", onLayoutChange);

    let resizeObserver: ResizeObserver | null = null;
    if (typeof ResizeObserver !== "undefined") {
      resizeObserver = new ResizeObserver(() => {
        if (!isThemeTransitioningRef.current) onLayoutChange();
      });
      resizeObserver.observe(document.body);
      for (const item of NAV) {
        const section = document.getElementById(item.id === "exp" ? "experience" : item.id);
        if (section) resizeObserver.observe(section);
      }
    }

    return () => {
      clearInterval(clockInterval);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onLayoutChange);
      window.removeEventListener("load", onLayoutChange);
      window.removeEventListener("pagehide", onPageHide);
      window.removeEventListener("portfolio:theme-settled", onLayoutChange);
      if (resizeObserver) resizeObserver.disconnect();
      if (rafIdRef.current !== null) cancelAnimationFrame(rafIdRef.current);
      rafIdRef.current = null;
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
      if (hoverTimeoutRef.current) clearTimeout(hoverTimeoutRef.current);
      measureTopsRef.current = () => {};
    };
  }, [animationsReady]);

  const toggleTheme = async (e: React.MouseEvent<HTMLButtonElement>) => {
    if (isThemeTransitioningRef.current) return;
    isThemeTransitioningRef.current = true;
    e.currentTarget.blur();
    const nextTheme = theme === "dark" ? "light" : "dark";

    const updateDOM = () => {
      setTheme(nextTheme);
      applyPortfolioTheme(nextTheme);
    };

    if (
      typeof document === "undefined" ||
      !("startViewTransition" in document) ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      updateDOM();
      setTimeout(() => {
        isThemeTransitioningRef.current = false;
        window.dispatchEvent(new Event("portfolio:theme-settled"));
      }, 100);
      return;
    }

    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX || rect.left + rect.width / 2;
    const y = e.clientY || rect.top + rect.height / 2;
    const endRadius = themeRevealRadius(x, y);

    try {
      const transition = document.startViewTransition(() => {
        document.documentElement.classList.add("theme-switching");
        flushSync(updateDOM);
      });
      await transition.ready;
      const anim = document.documentElement.animate(
        {
          clipPath: [
            `circle(0px at ${x}px ${y}px)`,
            `circle(${endRadius}px at ${x}px ${y}px)`,
          ],
        },
        {
          duration: 850,
          easing: "cubic-bezier(0.25, 1, 0.4, 1)",
          pseudoElement: "::view-transition-new(root)",
        }
      );
      await anim.finished;
      await transition.finished;
    } catch {
      // Keep the toggle usable if a browser cannot start a view transition.
      if (document.documentElement.dataset.theme !== nextTheme) updateDOM();
    } finally {
      document.documentElement.classList.remove("theme-switching");
      setTimeout(() => {
        isThemeTransitioningRef.current = false;
        window.dispatchEvent(new Event("portfolio:theme-settled"));
        if (navRef.current && !navRef.current.matches(":hover")) {
          if (isCompactRef.current) {
            setIsHoverExpanded(false);
          }
        }
      }, 50);
    }
  };

  const handleNodeClick = (e: React.MouseEvent<HTMLAnchorElement>, id: string) => {
    e.preventDefault();
    // Lenis also handles hash links on window; avoid a second, competing scroll.
    e.stopPropagation();
    measureTopsRef.current();
    try {
      sessionStorage.setItem("nav:active", id);
      document.documentElement.setAttribute("data-nav-active", id);
    } catch {}
    const el = document.getElementById(id === "exp" ? "experience" : id);
    if (el) {
      const yOffset = -96;
      const y = el.getBoundingClientRect().top + window.scrollY + yOffset;
      window.scrollTo({ top: Math.max(0, y), behavior: "smooth" });
    }
  };

  const handleBrandClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    e.stopPropagation();
    try {
      const compact = window.matchMedia(COMPACT_LAPTOP_QUERY).matches;
      sessionStorage.setItem("nav:compact", String(compact));
      sessionStorage.setItem("nav:active", "home");
      document.documentElement.setAttribute("data-nav", compact ? "compact" : "expanded");
      document.documentElement.setAttribute("data-nav-active", "home");
    } catch {}
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleMouseEnterNav = () => {
    if (hoverTimeoutRef.current) {
      clearTimeout(hoverTimeoutRef.current);
      hoverTimeoutRef.current = null;
    }
  };

  const handleMouseEnterGraph = () => {
    if (hoverTimeoutRef.current) {
      clearTimeout(hoverTimeoutRef.current);
      hoverTimeoutRef.current = null;
    }
    if (isCompactRef.current) {
      setIsHoverExpanded(true);
    }
  };

  const handleMouseLeaveNav = () => {
    if (isThemeTransitioningRef.current) return;
    if (hoverTimeoutRef.current) clearTimeout(hoverTimeoutRef.current);
    hoverTimeoutRef.current = setTimeout(() => {
      if (isThemeTransitioningRef.current) return;
      if (isCompactRef.current) {
        setIsHoverExpanded(false);
      }
    }, 140);
  };

  return (
    <>
      <div className="nav-wrap">
        <nav
          className={`nav ${!isExpanded ? "compact" : ""}`}
          style={{ "--section-count": NAV.length } as React.CSSProperties}
          suppressHydrationWarning
          aria-label="Main"
          ref={navRef}
          onMouseEnter={handleMouseEnterNav}
          onMouseLeave={handleMouseLeaveNav}
        >
          {/* Brand */}
          <a
            className="brand"
            href="#home"
            onClick={handleBrandClick}
            aria-label="Kresh11 Home"
            suppressHydrationWarning
          >
            <svg
              className="brand-icon"
              viewBox="0 0 512 512"
              fill="none"
              stroke="currentColor"
              strokeWidth="48"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
              suppressHydrationWarning
            >
              <circle cx="160" cy="96" r="48" />
              <circle cx="160" cy="416" r="48" />
              <circle cx="352" cy="160" r="48" />
              <path d="M160 144v224M352 208c0 96-192 112-192 160" />
            </svg>
            <span>Kresh11</span>
            <motion.span
              className="brand-branch-wrap"
              initial={false}
              suppressHydrationWarning
              animate={{
                width: isExpanded ? branchWidth : 0,
                opacity: isExpanded ? 0.55 : 0,
              }}
              transition={
                animationsReady
                  ? {
                      width: { duration: 0.4, ease: OPEN_CLOSE_EASE },
                      opacity: isExpanded
                        ? { duration: 0.3, delay: 0.05, ease: "easeOut" }
                        : { duration: 0.2, ease: "easeIn" },
                    }
                  : { duration: 0 }
              }
            >
              <span className="brand-branch-text" ref={branchTextRef}>
                main
              </span>
            </motion.span>
          </a>

          <div className="mobile-nav-brand">
            <a className="mobile-monogram" href="#home" aria-label="SK, back to top" onClick={handleBrandClick}>SK</a>
            <MobileSocialMenu />
          </div>
          {(!mounted || isMobile) && (
            <MobileSectionPicker active={currentIdx} complete={pageComplete} navigate={handleNodeClick} />
          )}
          <span className="mobile-scroll-track" aria-hidden="true"><span /></span>

          {/* Graph Steps (hover zone between Home and Contact) */}
          <ul
            className="graph"
            onMouseEnter={handleMouseEnterGraph}
          >
            {NAV.map((item, index) => {
              const isCurrent = currentIdx === index;
              const isLast = index === NAV.length - 1;
              const isPassed = currentIdx > index || (isLast && pageComplete);
              const showLabel = isExpanded || isCurrent;
              const targetWidth = isCurrent
                ? (isSmallMobile && item.id === "playground" ? 36 : CURRENT_LABEL_WIDTHS[index])
                : (labelWidths[index] || DEFAULT_LABEL_WIDTHS[index]);

              return (
                <li
                  key={item.id}
                  data-id={item.id}
                  className={`step ${isCurrent ? "is-current" : ""} ${isPassed ? "is-passed" : ""}`}
                >
                  <a
                    className="node"
                    href={`#${item.id}`}
                    onClick={(e) => handleNodeClick(e, item.id)}
                    aria-current={isCurrent ? "location" : undefined}
                  >
                    <span
                      className="dot"
                      ref={(el) => {
                        dotRefs.current[index] = el;
                      }}
                      aria-hidden="true"
                    >
                      <svg className="nav-section-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        {sectionIcons[item.id]}
                      </svg>
                      <svg className="tick" viewBox="0 0 12 12" aria-hidden="true" suppressHydrationWarning>
                        <path d="M3.2 6.3l2 2 3.6-4.2" />
                      </svg>
                    </span>

                    <motion.span
                      className="label-wrap"
                      initial={false}
                      suppressHydrationWarning
                      animate={{
                        width: showLabel ? targetWidth : 0,
                        opacity: showLabel ? 1 : 0,
                      }}
                      transition={
                        animationsReady
                          ? {
                              width: { duration: 0.4, ease: OPEN_CLOSE_EASE },
                              opacity: showLabel
                                ? { duration: 0.3, delay: 0.05, ease: "easeOut" }
                                : { duration: 0.2, ease: "easeIn" },
                            }
                          : { duration: 0 }
                      }
                    >
                      <span
                        className="label-text"
                        ref={(el) => {
                          textRefs.current[index] = el;
                        }}
                      >
                        {item.id === "playground" ? (
                          <>
                            <span className="label-full">{item.label}</span>
                            <span className="label-short">Play</span>
                          </>
                        ) : (
                          item.label
                        )}
                      </span>
                    </motion.span>

                    <span className="tip" role="tooltip">
                      <b>{item.hash}</b>
                      {item.msg}
                    </span>
                  </a>

                  {!isLast && (
                    <motion.span
                      className="seg"
                      suppressHydrationWarning
                      animate={{ width: isExpanded ? 28 : (isSmallMobile ? 8 : (isMobile ? 12 : 14)) }}
                      transition={
                        animationsReady
                          ? {
                              duration: 0.4,
                              ease: OPEN_CLOSE_EASE,
                            }
                          : { duration: 0 }
                      }
                      ref={(el) => {
                        segRefs.current[index] = el;
                      }}
                      style={{ "--p": 0 } as React.CSSProperties}
                      aria-hidden="true"
                    >
                      <i />
                      <b
                        ref={(el) => {
                          headRefs.current[index] = el;
                        }}
                      />
                    </motion.span>
                  )}
                </li>
              );
            })}
          </ul>

          {/* Tools: Clock + Theme Switcher */}
          <div className="tools">
            <span className="mobile-nav-time" suppressHydrationWarning>{timeString && `${timeString.slice(0, 5)} IST`}</span>
            <span className="clock" suppressHydrationWarning>
              {timeString}
            </span>
            <button type="button" className="theme sound-toggle" data-sound-toggle onClick={toggleSound} aria-label={soundEnabled ? "Mute sounds" : "Enable sounds"} aria-pressed={soundEnabled}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M11 5 6 9H3v6h3l5 4V5Z" />
                {soundEnabled ? <><path d="M15 9a4 4 0 0 1 0 6" /><path d="M18 6a8 8 0 0 1 0 12" /></> : <><path d="m16 9 5 6" /><path d="m21 9-5 6" /></>}
              </svg>
            </button>
            <button
              className="theme"
              onClick={toggleTheme}
              aria-label={(mounted ? theme : "dark") === "dark" ? "Switch to light theme" : "Switch to dark theme"}
              suppressHydrationWarning
            >
              {(mounted ? theme : "dark") === "dark" ? (
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                  suppressHydrationWarning
                >
                  <circle cx="12" cy="12" r="5" />
                  <line x1="12" y1="1" x2="12" y2="3" />
                  <line x1="12" y1="21" x2="12" y2="23" />
                  <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" />
                  <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
                  <line x1="1" y1="12" x2="3" y2="12" />
                  <line x1="21" y1="12" x2="23" y2="12" />
                  <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" />
                  <line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
                </svg>
              ) : (
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                  suppressHydrationWarning
                >
                  <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
                </svg>
              )}
            </button>
          </div>
        </nav>
      </div>

      {/* Phone-only Toast */}
      <div className={`toast ${showToast ? "show" : ""}`} role="status" aria-live="polite">
        {toastItem && (
          <>
            <b>{toastItem.hash}</b>
            {toastItem.msg}
          </>
        )}
      </div>
    </>
  );
}
export default Navbar;
