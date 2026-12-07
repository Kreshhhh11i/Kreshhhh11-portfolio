"use client";

import { useCallback, useEffect, useRef, useState, type PointerEvent } from "react";

export type TerminalState = "idle" | "hover" | "pressing" | "dragging" | "settling";
type GestureState = "pressing" | "dragging" | "settling" | "settled" | "released";

export function useTerminalTag(command: string) {
  const [state, setState] = useState<TerminalState>("idle");
  const stateRef = useRef<TerminalState>("idle");
  const inside = useRef(false);
  const tagRef = useRef<HTMLDivElement>(null);
  const bounds = useRef<DOMRect | null>(null);
  const hoveredCard = useRef<HTMLElement | null>(null);
  const coords = useRef({ x: 0, y: 0, targetX: 0, targetY: 0, initialized: false });
  const frame = useRef(0);
  const typeRun = useRef(0);
  const reduce = useRef(false);
  const lastPointer = useRef({ x: 0, y: 0 });
  const tagWidth = useRef(200);

  const transition = useCallback((next: TerminalState) => {
    if (next === "hover" && stateRef.current === "idle") typeRun.current += 1;
    if (next !== stateRef.current) {
      stateRef.current = next;
      setState(next);
    }
  }, []);

  const draw = useCallback(() => {
    frame.current = 0;
    const p = coords.current;
    const factor = reduce.current ? 1 : 0.35;
    p.x += (p.targetX - p.x) * factor;
    p.y += (p.targetY - p.y) * factor;
    if (tagRef.current) tagRef.current.style.transform = `translate3d(${p.x.toFixed(2)}px, ${p.y.toFixed(2)}px, 0)`;
    if (Math.abs(p.targetX - p.x) + Math.abs(p.targetY - p.y) > 0.3) frame.current = requestAnimationFrame(draw);
  }, []);

  const position = useCallback((clientX: number, clientY: number) => {
    if (!bounds.current) return;
    const width = tagWidth.current;
    const height = 38;
    const gap = 12;
    const x = Math.max(8, Math.min(clientX - width / 2, window.innerWidth - width - 8));
    const y = clientY + gap + height > window.innerHeight - 8 ? clientY - height - gap : clientY + gap;
    const p = coords.current;
    p.targetX = Math.max(0, x);
    p.targetY = Math.max(0, y);
    if (!p.initialized) { p.x = p.targetX; p.y = p.targetY; p.initialized = true; }
    if (!frame.current) frame.current = requestAnimationFrame(draw);
  }, [draw]);

  const move = useCallback((event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType === "touch") return;
    const card = (event.target as Element).closest<HTMLElement>("[data-swap-index]");
    if (card && !inside.current) {
      inside.current = true;
      hoveredCard.current = card;
      bounds.current = card.getBoundingClientRect();
      tagWidth.current = tagRef.current?.offsetWidth || Math.max(command.length * 7 + 44, 150);
      if (stateRef.current === "idle") transition("hover");
    }
    if (card && event.buttons === 0 && (stateRef.current === "idle" || stateRef.current === "settling")) transition("hover");
    if (!inside.current || !bounds.current) return;
    lastPointer.current = { x: event.clientX, y: event.clientY };
    position(event.clientX, event.clientY);
  }, [command, position, transition]);

  const enter = useCallback((event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType === "touch") return;
    const card = (event.target as Element).closest<HTMLElement>("[data-swap-index]");
    if (!card || inside.current) return;
    inside.current = true;
    hoveredCard.current = card;
    bounds.current = card.getBoundingClientRect();
    tagWidth.current = tagRef.current?.offsetWidth || Math.max(command.length * 7 + 44, 150);
    if (stateRef.current !== "dragging" && stateRef.current !== "pressing" && stateRef.current !== "settling") transition("hover");
    move(event);
  }, [command, move, transition]);

  const leave = useCallback((event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType === "touch" || (event.relatedTarget instanceof Element && event.relatedTarget.closest("[data-swap-index]"))) return;
    inside.current = false;
    hoveredCard.current = null;
    if (stateRef.current === "hover") { transition("idle"); coords.current.initialized = false; }
  }, [transition]);

  const gesture = useCallback((next: GestureState) => {
    if (next === "settled" || next === "released") {
      if (inside.current && hoveredCard.current) {
        const front = hoveredCard.current.closest(".card-swap")?.querySelector<HTMLElement>("[data-front]");
        if (front) { hoveredCard.current = front; bounds.current = front.getBoundingClientRect(); }
        tagWidth.current = tagRef.current?.offsetWidth || tagWidth.current;
        position(lastPointer.current.x, lastPointer.current.y);
      }
      transition(inside.current ? "hover" : "idle");
    } else transition(next);
  }, [position, transition]);

  useEffect(() => {
    if (!inside.current || !tagRef.current) return;
    tagWidth.current = tagRef.current.offsetWidth;
    position(lastPointer.current.x, lastPointer.current.y);
  }, [command, position]);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => { reduce.current = mq.matches; };
    const resize = () => { if (hoveredCard.current) bounds.current = hoveredCard.current.getBoundingClientRect(); };
    update();
    mq.addEventListener("change", update);
    window.addEventListener("resize", resize);
    return () => { mq.removeEventListener("change", update); window.removeEventListener("resize", resize); cancelAnimationFrame(frame.current); };
  }, []);

  return { state, tagRef, typeRun: typeRun.current, enter, leave, move, gesture };
}
