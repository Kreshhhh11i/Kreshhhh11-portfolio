"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";

type SoundKind = "switch" | "swish";
type SoundContextValue = { enabled: boolean; toggle: () => void; play: (sound: SoundKind) => void; restore: () => void };

const SoundContext = createContext<SoundContextValue>({ enabled: false, toggle: () => {}, play: () => {}, restore: () => {} });
const STORAGE_KEY = "portfolio-sound-enabled";

export function SoundProvider({ children }: { children: ReactNode }) {
  const [enabled, setEnabled] = useState(false);
  const enabledRef = useRef(false);
  const audioRef = useRef<AudioContext | null>(null);
  const noiseRef = useRef<AudioBuffer | null>(null);
  const lastPlayedRef = useRef(0);
  const restoredRef = useRef(false);

  const restore = useCallback(() => {
    if (restoredRef.current) return;
    restoredRef.current = true;
    try {
      const saved = localStorage.getItem(STORAGE_KEY) === "true";
      enabledRef.current = saved;
      setEnabled(saved);
    } catch {}
  }, []);

  const play = useCallback((sound: SoundKind) => {
    if (!enabledRef.current || typeof window === "undefined") return;
    const now = performance.now();
    if (now - lastPlayedRef.current < 70) return;
    try {
      const AudioContextClass = window.AudioContext || (window as typeof window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioContextClass) return;
      const audio = audioRef.current ?? new AudioContextClass();
      audioRef.current = audio;
      if (audio.state === "suspended") void audio.resume().catch(() => {});
      if (audio.state === "closed") return;
      const start = audio.currentTime;
      const gain = audio.createGain();
      gain.gain.setValueAtTime(0.0001, start);
      if (sound === "swish") {
        if (!noiseRef.current) {
          const buffer = audio.createBuffer(1, Math.ceil(audio.sampleRate * 0.18), audio.sampleRate);
          const samples = buffer.getChannelData(0);
          for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
          noiseRef.current = buffer;
        }
        const source = audio.createBufferSource();
        const filter = audio.createBiquadFilter();
        source.buffer = noiseRef.current;
        filter.type = "bandpass";
        filter.frequency.setValueAtTime(1800, start);
        filter.frequency.exponentialRampToValueAtTime(600, start + 0.18);
        gain.gain.exponentialRampToValueAtTime(0.06, start + 0.025);
        gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.18);
        source.connect(filter).connect(gain).connect(audio.destination);
        source.start(start);
        source.stop(start + 0.18);
      } else {
        const oscillator = audio.createOscillator();
        oscillator.type = "sine";
        oscillator.frequency.setValueAtTime(650, start);
        oscillator.frequency.exponentialRampToValueAtTime(430, start + 0.08);
        gain.gain.exponentialRampToValueAtTime(0.025, start + 0.006);
        gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.08);
        oscillator.connect(gain).connect(audio.destination);
        oscillator.start(start);
        oscillator.stop(start + 0.09);
      }
      lastPlayedRef.current = now;
    } catch {
      // Sound is optional; interaction remains usable when audio is unavailable.
    }
  }, []);

  const toggle = useCallback(() => {
    restoredRef.current = true;
    const next = !enabledRef.current;
    enabledRef.current = next;
    setEnabled(next);
    try { localStorage.setItem(STORAGE_KEY, next ? "true" : "false"); } catch {}
    if (next) play("switch");
    else if (audioRef.current?.state === "running") void audioRef.current.suspend().catch(() => {});
  }, [play]);

  useEffect(() => {
    const handleClick = (event: MouseEvent) => {
      if (!enabledRef.current || !(event.target instanceof Element)) return;
      const target = event.target.closest<HTMLElement>("button, a[href], [role='button'], [role='tab']");
      if (!target || target.hasAttribute("data-sound-toggle") || target.matches(":disabled, [aria-disabled='true']")) return;
      play("switch");
    };
    document.addEventListener("click", handleClick, true);
    return () => {
      document.removeEventListener("click", handleClick, true);
      if (audioRef.current && audioRef.current.state !== "closed") void audioRef.current.close().catch(() => {});
      audioRef.current = null;
      noiseRef.current = null;
    };
  }, [play]);

  const value = useMemo(() => ({ enabled, toggle, play, restore }), [enabled, toggle, play, restore]);
  return <SoundContext.Provider value={value}>{children}</SoundContext.Provider>;
}

export const useSound = () => useContext(SoundContext);
