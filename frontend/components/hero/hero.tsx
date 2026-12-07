"use client";

import React, { useState, useRef, useEffect } from "react";
import { MagnetLines } from "@/components/ui/magnet-lines";
import { HeroLanyard } from "@/components/hero/HeroLanyard";
import { HeroSocials } from "@/components/hero/HeroSocials";
import { WordReveal } from "@/components/motion/WordReveal";

// Switch between the interactive 3D Lanyard and the original photo orbit block
const SHOW_LANYARD = true;

const playgroundData = [
  { id: "about", title: "About", content: "Final-year B.Tech Information Technology student and Full Stack Developer passionate about building high-impact web apps.", pos: { top: "34%", left: "12%" }, delay: "0s" },
  { id: "exp", title: "Experience", content: "Full Stack Developer intern. Building scalable products, modern architectures, and solving algorithmic problems.", pos: { top: "9%", left: "50%" }, delay: "0.3s" },
  { id: "stack", title: "Tech Stack", content: "JavaScript, React, Next.js, Tailwind CSS, Node.js, Express, and PostgreSQL.", pos: { top: "34%", left: "88%" }, delay: "0.6s" },
  { id: "edu", title: "Education", content: "B.Tech in Information Technology with a strong foundation in core computer science and software development.", pos: { top: "66%", left: "88%" }, delay: "0.9s" },
  { id: "contact", title: "Contact", content: "Available for full-time SDE roles, collaborations, and projects. Let's connect and build together!", pos: { top: "91%", left: "50%" }, delay: "1.2s" },
  { id: "projects", title: "Projects", content: "HelpDeskr and other production-ready applications with responsive modern UX and robust backends.", pos: { top: "66%", left: "12%" }, delay: "1.5s" },
];

export function Hero() {
  useEffect(() => {
    document.documentElement.dataset.heroMotionReady = "true";
    window.dispatchEvent(new Event("portfolio:motion-ready"));
    return () => { delete document.documentElement.dataset.heroMotionReady; };
  }, []);
  const [isPlaygroundActive, setIsPlaygroundActive] = useState(false);
  const [activeCard, setActiveCard] = useState<string | null>(null);

  const containerRef = useRef<HTMLDivElement | null>(null);
  const cardsRef = useRef<(HTMLDivElement | null)[]>([]);
  const linesRef = useRef<(SVGLineElement | null)[]>([]);

  const dragState = useRef(playgroundData.map(() => ({
    isDragging: false,
    isHovered: false,
    dragX: 0,
    dragY: 0,
    startX: 0,
    startY: 0,
    initialMouseX: 0,
    initialMouseY: 0
  })));
  const isDraggingClickRef = useRef(false);
  const activeCardRef = useRef<string | null>(null);

  // Sync activeCard to ref for rAF loop
  useEffect(() => {
    activeCardRef.current = activeCard;
  }, [activeCard]);

  // Pre-calculate percentage multipliers for fast line updates
  const anchorPercentages = useRef(playgroundData.map(c => ({
    x: parseFloat(c.pos.left) / 100,
    y: parseFloat(c.pos.top) / 100
  })));

  useEffect(() => {
    if (!isPlaygroundActive) return;

    let animationFrameId: number;
    const start = Date.now();

    // Disable CSS transition on inner cards during active floating so rAF updates have 0ms latency
    cardsRef.current.forEach((el) => {
      if (el) el.style.transition = "none";
    });

    const animate = () => {
      const elapsed = Date.now() - start;
      const container = containerRef.current;
      const w = container ? container.clientWidth : 0;
      const h = container ? container.clientHeight : 0;

      cardsRef.current.forEach((el, i) => {
        if (!el) return;

        const state = dragState.current[i];
        const card = playgroundData[i];

        // Slowed down: Independent X and Y sine waves for organic Lissajous curves (Zero Gravity effect)
        const timeX = (elapsed * 0.0003) + (i * 2.1);
        const timeY = (elapsed * 0.00025) + (i * 1.5);

        const floatX = Math.sin(timeX) * 12;
        const floatY = Math.cos(timeY) * 16;
        const rotate = Math.sin(timeX * 0.5) * 2;

        if (!state.isDragging) {
          // Smooth rubber-band return to origin
          state.dragX += (0 - state.dragX) * 0.06;
          state.dragY += (0 - state.dragY) * 0.06;
        }

        const totalX = floatX + state.dragX;
        const totalY = floatY + state.dragY;

        el.style.transform = `translate(${totalX}px, ${totalY}px) rotate(${rotate}deg)`;

        // Update connecting SVG line
        const lineEl = linesRef.current[i];
        if (lineEl && w && h) {
          const anchorX = w * anchorPercentages.current[i].x;
          const anchorY = h * anchorPercentages.current[i].y;
          lineEl.setAttribute("x2", (anchorX + totalX).toString());
          lineEl.setAttribute("y2", (anchorY + totalY).toString());

          // Glow effect on interaction
          const isHighlighted = state.isDragging || state.isHovered || activeCardRef.current === card.id;
          if (isHighlighted) {
            lineEl.setAttribute("stroke", "var(--primary-text)");
            lineEl.style.filter = "drop-shadow(0 0 6px var(--primary-text))";
          } else {
            lineEl.setAttribute("stroke", "var(--dashed-borders)");
            lineEl.style.filter = "none";
          }
        }
      });
      animationFrameId = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      cancelAnimationFrame(animationFrameId);
      cardsRef.current.forEach((el, i) => {
        if (!el) return;
        // Match the 1200ms cubic-bezier transition of opening animation on close
        el.style.transition = "transform 1200ms cubic-bezier(0.23, 1, 0.32, 1)";
        el.style.transform = "translate(0px, 0px) rotate(0deg)";

        // Reset drag states on close
        const state = dragState.current[i];
        if (state) {
          state.dragX = 0;
          state.dragY = 0;
          state.isDragging = false;
          state.isHovered = false;
        }
      });
    };
  }, [isPlaygroundActive]);

  const activeCardData = playgroundData.find((c) => c.id === activeCard);

  const togglePlayground = () => {
    setIsPlaygroundActive((prev) => {
      const next = !prev;
      if (!next) setActiveCard(null); // Close panel when playground closes
      return next;
    });
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLButtonElement>, i: number) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    const state = dragState.current[i];
    state.isDragging = true;
    state.initialMouseX = e.clientX;
    state.initialMouseY = e.clientY;
    state.startX = state.dragX;
    state.startY = state.dragY;
    isDraggingClickRef.current = false;
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLButtonElement>, i: number) => {
    const state = dragState.current[i];
    if (state.isDragging) {
      const dx = e.clientX - state.initialMouseX;
      const dy = e.clientY - state.initialMouseY;
      state.dragX = state.startX + dx;
      state.dragY = state.startY + dy;

      if (Math.hypot(dx, dy) > 5) {
        isDraggingClickRef.current = true;
      }
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLButtonElement>, i: number) => {
    e.currentTarget.releasePointerCapture(e.pointerId);
    const state = dragState.current[i];
    state.isDragging = false;
  };

  return (
    <section className="w-full relative flex flex-col pt-0 lg:pt-20">
      {/* Social Media Links for Desktop > 1400px beside navbar */}
      <HeroSocials />

      {/* Main Content Split */}
      <div className="relative z-10 flex-1 grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 items-center lg:items-start">
        {/* Left Column (Tagline & Bio) */}
        <div className="w-full order-2 lg:order-1 relative z-10 flex flex-col items-center lg:items-start text-center lg:text-left gap-5 sm:gap-6 justify-center lg:self-center lg:py-8">
          <div data-hero-label className="flex flex-wrap items-center justify-center lg:justify-start gap-x-3 gap-y-1 max-w-full text-[11px] sm:text-xs text-[var(--secondary-text)] font-mono">
            <div className="flex items-center gap-2 whitespace-nowrap">
              <span className="h-1.5 w-1.5 rounded-full bg-[#f5643e] shrink-0" />
              <span>Available for work</span>
            </div>
            <span aria-hidden="true" className="h-3 w-px bg-[var(--dashed-borders)]" />
            <div className="whitespace-nowrap">
              <span className="lg:hidden">FullStack / SDE Dev</span>
              <span className="hidden lg:inline">FullStack / SDE Developer</span>
            </div>
          </div>

          <h1 className="w-full lg:w-[calc(100%+3rem)] text-center lg:text-left text-[clamp(1.75rem,8vw,2.25rem)] sm:text-[clamp(2.5rem,5.8vw,3rem)] lg:text-[clamp(2.875rem,4vw,3.25rem)] xl:text-[clamp(3.125rem,4vw,3.5rem)] 2xl:text-[clamp(3.5rem,4vw,4rem)] font-bold font-sans tracking-tight text-[var(--primary-text)] leading-[1.12] sm:leading-[1.1]">
            <WordReveal text="Breaking systems to" className="block" trigger="view" waitForHeroCue notifyHeroStart />
            <WordReveal text="Understand systems." className="block mt-1 sm:mt-1.5 lg:mt-2 font-ivyora italic font-normal tracking-normal text-[var(--primary-text)]" trigger="view" waitForHeroCue delay={0.4} />
          </h1>

          {/* Bio Description (2 sentences) */}
          <p data-hero-subtitle aria-label="I build, break, debug, and ship web applications with the PERN stack. When the editor closes, you'll probably find me exploring, gaming, or taking pictures." className="text-[var(--secondary-text)] text-sm sm:text-base lg:text-[15px] xl:text-base leading-relaxed max-w-lg text-center lg:text-left">
            <span aria-hidden="true">{"I build, break, debug, and ship web applications with the PERN stack. When the editor closes, you'll probably find me exploring, gaming, or taking pictures.".split(" ").map((word, index) => <span key={index}><span data-hero-word className="inline-block">{word === "PERN" ? <span className="text-[var(--primary-text)] font-medium">PERN</span> : word === "stack." ? <><span className="text-[var(--primary-text)] font-medium">stack</span>.</> : word}</span>{" "}</span>)}</span>
          </p>

          {/* Action Buttons */}
          <div data-hero-actions className="flex flex-wrap justify-center lg:justify-start items-center gap-3 sm:gap-4 pt-1 z-20">
            <span className="inline-flex">
            <a
              href="#projects"
              className="group w-[clamp(120px,38vw,160px)] h-12 rounded-full border border-[var(--primary-text)] bg-[var(--primary-text)] text-[var(--background)] font-mono text-[11px] min-[360px]:text-xs uppercase tracking-wider font-semibold whitespace-nowrap hover:opacity-90 transition-opacity flex items-center justify-center gap-2 shadow-md cursor-pointer"
            >
              View Projects
              <svg className="transition-transform duration-300 group-hover:rotate-45" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="5" y1="19" x2="17" y2="7"></line>
                <polyline points="7 7 17 7 17 17"></polyline>
              </svg>
            </a>
            </span>
            <span className="inline-flex">
            <a
              href="/srikresh-resume.pdf"
              target="_blank"
              rel="noopener noreferrer"
              className="group w-[clamp(120px,38vw,160px)] h-12 rounded-full bg-transparent border border-[var(--dashed-borders)] text-[var(--primary-text)] font-mono text-[11px] min-[360px]:text-xs uppercase tracking-wider font-semibold whitespace-nowrap hover:bg-[var(--card-tint)] transition-colors flex items-center justify-center gap-2 cursor-pointer"
            >
              View resume
              <svg className="transition-transform duration-300 group-hover:rotate-45" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="5" y1="19" x2="17" y2="7"></line>
                <polyline points="7 7 17 7 17 17"></polyline>
              </svg>
            </a>
            </span>
          </div>
        </div>

        {/* Right Column (Interactive 3D Lanyard or Original Photo & Orbit Effect) */}
        {SHOW_LANYARD ? (
          <div className="order-1 lg:order-2 relative z-30 w-full h-[440px] sm:h-[460px] lg:h-[720px] flex items-start justify-center pt-0 overflow-visible lg:-mt-20">
            <div className="absolute z-30 -top-[76px] sm:-top-[80px] lg:-top-[132px] left-0 w-full h-[140%] lg:h-[1312px] pointer-events-none overflow-visible">
              <HeroLanyard />
            </div>
          </div>
        ) : (
          <div className="order-1 lg:order-2 relative w-full flex justify-center lg:justify-end items-center pb-8 lg:pb-0">
            <div className="flex flex-col items-center gap-8 w-full max-w-[500px]">
              {/* Grid and Photo Container (Playground Bounds) */}
              <div ref={containerRef} className="relative flex justify-center items-center w-full aspect-square">
                {/* Magnetic Lines behind the photo */}
                <div className="absolute inset-0 flex justify-center items-center pointer-events-none z-10">
                  <MagnetLines
                    rows={15}
                    columns={15}
                    lineColor="#ffffff"
                    lineWidth="2px"
                    lineHeight="16px"
                    containerSize="100%"
                    className="opacity-40"
                  />
                </div>

                {/* Connecting SVG Lines (Visible when active) */}
                <div className={`absolute inset-0 z-10 pointer-events-none transition-opacity duration-[1200ms] ease-[cubic-bezier(0.23,1,0.32,1)] ${isPlaygroundActive ? "delay-300 opacity-100" : "opacity-0"}`}>
                  <svg className="w-full h-full overflow-visible">
                    {playgroundData.map((card, i) => (
                      <line
                        key={`line-${card.id}`}
                        ref={(el) => { linesRef.current[i] = el; }}
                        x1="50%" y1="50%" x2={card.pos.left} y2={card.pos.top}
                        stroke="var(--dashed-borders)" strokeWidth="1" strokeDasharray="4 4"
                      />
                    ))}
                  </svg>
                </div>

                {/* Floating Cards */}
                {playgroundData.map((card, i) => (
                  <div
                    key={`card-${card.id}`}
                    className="absolute z-20 transition-all duration-[1200ms] ease-[cubic-bezier(0.23,1,0.32,1)]"
                    style={{
                      top: isPlaygroundActive ? card.pos.top : "50%",
                      left: isPlaygroundActive ? card.pos.left : "50%",
                      opacity: isPlaygroundActive ? 1 : 0,
                      transform: isPlaygroundActive ? "translate(-50%, -50%) scale(1)" : "translate(-50%, -50%) scale(0)",
                      pointerEvents: isPlaygroundActive ? "auto" : "none"
                    }}
                  >
                    <div
                      ref={(el) => { cardsRef.current[i] = el; }}
                      className="will-change-transform"
                    >
                      <button
                        onPointerDown={(e) => handlePointerDown(e, i)}
                        onPointerMove={(e) => handlePointerMove(e, i)}
                        onPointerUp={(e) => handlePointerUp(e, i)}
                        onPointerCancel={(e) => handlePointerUp(e, i)}
                        onPointerEnter={() => { dragState.current[i].isHovered = true; }}
                        onPointerLeave={() => { dragState.current[i].isHovered = false; }}
                        onClick={(e) => {
                          if (isDraggingClickRef.current) {
                            e.preventDefault();
                            return;
                          }
                          setActiveCard(activeCard === card.id ? null : card.id);
                        }}
                        className={`px-3 py-1.5 rounded-full border bg-[var(--background)] text-[10px] sm:text-xs font-mono whitespace-nowrap transition-colors duration-300 touch-none cursor-grab active:cursor-grabbing ${activeCard === card.id
                          ? "border-[var(--primary-text)] shadow-md text-[var(--primary-text)]"
                          : "border-[var(--dashed-borders)] text-[var(--secondary-text)] hover:text-[var(--primary-text)]"
                          }`}
                      >
                        {card.title}
                      </button>
                    </div>
                  </div>
                ))}

                {/* Detail Panel */}
                <div className={`absolute bottom-4 left-1/2 -translate-x-1/2 w-[90%] max-w-sm z-40 bg-[var(--background)] border border-[var(--dashed-borders)] p-4 rounded-lg shadow-xl pointer-events-auto transition-all duration-300 ${activeCard ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4 pointer-events-none"}`}>
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="text-[var(--primary-text)] font-mono text-xs uppercase tracking-wider">{activeCardData?.title}</h3>
                    <button onClick={() => setActiveCard(null)} className="text-[var(--secondary-text)] hover:text-[var(--primary-text)]" aria-label="Close detail panel">
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
                    </button>
                  </div>
                  <p className="text-[var(--secondary-text)] text-xs sm:text-sm leading-relaxed font-sans">{activeCardData?.content}</p>
                </div>

                {/* Profile Image Group */}
                <div className="relative w-64 h-64 md:w-72 md:h-72 z-30">
                  <button
                    onClick={togglePlayground}
                    className={`w-full h-full relative transition-all duration-[1200ms] ease-[cubic-bezier(0.23,1,0.32,1)] cursor-pointer group ${isPlaygroundActive ? "scale-[0.72] sm:scale-[0.78] md:scale-[0.85]" : "hover:scale-[1.02]"}`}
                    aria-label={isPlaygroundActive ? "Close interactive playground" : "Open interactive playground"}
                  >
                    {/* Image Container */}
                    <div
                      className="w-full h-full overflow-hidden bg-[#2a201c] transition-shadow duration-[1200ms] ease-[cubic-bezier(0.23,1,0.32,1)]"
                      style={{
                        borderRadius: "70px",
                        boxShadow: isPlaygroundActive ? "0 0 20px rgba(0,0,0,0.4)" : "0 0 40px rgba(0,0,0,0.5)"
                      }}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src="/images/profile/srikesh.jpg"
                        alt="Srikesh TR"
                        className={`w-full h-full object-cover transition-all duration-[1200ms] ease-[cubic-bezier(0.23,1,0.32,1)] ${isPlaygroundActive ? "blur-md scale-110 opacity-50" : "blur-0 scale-100 opacity-100"
                          }`}
                      />
                    </div>
                  </button>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap justify-center items-center gap-4 z-20">
                <button className="group px-6 py-3 rounded-full bg-[var(--primary-text)] text-[var(--background)] font-mono text-xs uppercase tracking-wider font-semibold hover:opacity-90 transition-opacity flex items-center gap-2 shadow-md">
                  View Projects
                  <svg className="transition-transform duration-300 group-hover:rotate-45" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <line x1="5" y1="19" x2="17" y2="7"></line>
                    <polyline points="7 7 17 7 17 17"></polyline>
                  </svg>
                </button>
                <button className="group px-6 py-3 rounded-full bg-transparent border border-[var(--dashed-borders)] text-[var(--primary-text)] font-mono text-xs uppercase tracking-wider font-semibold hover:bg-[var(--card-tint)] transition-colors flex items-center gap-2">
                  Let's talk
                  <svg className="transition-transform duration-300 group-hover:rotate-45" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <line x1="5" y1="19" x2="17" y2="7"></line>
                    <polyline points="7 7 17 7 17 17"></polyline>
                  </svg>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
