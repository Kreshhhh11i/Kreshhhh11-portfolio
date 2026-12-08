"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";

type SoundKind = "switch" | "swish";
type SoundContextValue = { enabled: boolean; toggle: () => void; play: (sound: SoundKind) => void; restore: () => void; prepareWave: () => void; playWave: () => void; stopWave: () => void };

const SoundContext = createContext<SoundContextValue>({ enabled: true, toggle: () => {}, play: () => {}, restore: () => {}, prepareWave: () => {}, playWave: () => {}, stopWave: () => {} });
const STORAGE_KEY = "portfolio-sound-enabled";
const WAVE_VOLUME = 0.6;

export function SoundProvider({ children }: { children: ReactNode }) {
  const [enabled, setEnabled] = useState(true);
  const enabledRef = useRef(true);
  const audioRef = useRef<AudioContext | null>(null);
  const noiseRef = useRef<AudioBuffer | null>(null);
  const restoredRef = useRef(false);
  const waveRef = useRef<HTMLAudioElement | null>(null);
  const waveUnlockRef = useRef<Promise<void> | null>(null);
  const waveUnlockedRef = useRef(false);
  const waveGenerationRef = useRef(0);

  const restore = useCallback(() => {
    if (restoredRef.current) return;
    restoredRef.current = true;
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      const saved = stored === null || stored === "true";
      enabledRef.current = saved;
      setEnabled(saved);
    } catch {}
  }, []);

  const prepareWave = useCallback(() => {
    restore();
    if (!enabledRef.current || typeof window === "undefined") return;
    const wave = waveRef.current ?? new Audio("/sounds/travel-radial.mp3");
    waveRef.current = wave;
    wave.preload = "auto";
    if (waveUnlockRef.current || waveUnlockedRef.current) return;
    wave.volume = 0;
    const generation = waveGenerationRef.current;
    waveUnlockRef.current = wave.play().then(() => {
      waveUnlockedRef.current = true;
      if (waveGenerationRef.current === generation) {
        wave.pause();
        wave.currentTime = 0;
      }
      wave.volume = WAVE_VOLUME;
    }).catch(() => { wave.volume = WAVE_VOLUME; }).finally(() => { waveUnlockRef.current = null; });
  }, [restore]);

  const stopWave = useCallback(() => {
    waveGenerationRef.current++;
    const wave = waveRef.current;
    if (wave) { wave.pause(); wave.currentTime = 0; }
  }, []);

  const playWave = useCallback(() => {
    restore();
    const wave = waveRef.current ?? new Audio("/sounds/travel-radial.mp3");
    waveRef.current = wave;
    wave.preload = "auto";
    if (!enabledRef.current || document.hidden) return;
    const generation = ++waveGenerationRef.current;
    const start = () => {
      if (generation !== waveGenerationRef.current || !enabledRef.current || document.hidden) return;
      wave.pause();
      wave.currentTime = 0;
      wave.volume = WAVE_VOLUME;
      void wave.play().catch(() => {});
    };
    if (waveUnlockRef.current) void waveUnlockRef.current.then(start);
    else start();
  }, [restore]);

  const play = useCallback((sound: SoundKind) => {
    restore();
    if (!enabledRef.current || typeof window === "undefined") return;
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
        gain.gain.exponentialRampToValueAtTime(0.082, start + 0.006);
        gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.08);
        oscillator.connect(gain).connect(audio.destination);
        oscillator.start(start);
        oscillator.stop(start + 0.09);
      }
    } catch {
      // Sound is optional; interaction remains usable when audio is unavailable.
    }
  }, [restore]);

  const toggle = useCallback(() => {
    restoredRef.current = true;
    const next = !enabledRef.current;
    enabledRef.current = next;
    setEnabled(next);
    try { localStorage.setItem(STORAGE_KEY, next ? "true" : "false"); } catch {}
    if (next) { play("switch"); prepareWave(); }
    else {
      stopWave();
      if (audioRef.current?.state === "running") void audioRef.current.suspend().catch(() => {});
    }
  }, [play, prepareWave, stopWave]);

  useEffect(() => {
    // A browser may still send a click after a drag, including a card swipe.
    let press: { id: number; x: number; y: number } | null = null;
    let dragged = false;
    const onPointerDown = (event: PointerEvent) => {
      if (!event.isPrimary || event.button !== 0) return;
      press = { id: event.pointerId, x: event.clientX, y: event.clientY };
      dragged = false;
    };
    const onPointerMove = (event: PointerEvent) => {
      if (press?.id !== event.pointerId || dragged) return;
      dragged = Math.hypot(event.clientX - press.x, event.clientY - press.y) >= 6;
    };
    const onPointerEnd = (event: PointerEvent) => {
      if (press?.id !== event.pointerId) return;
      onPointerMove(event);
      press = null;
    };
    const handleClick = (event: MouseEvent) => {
      const target = event.target;
      if (!(target instanceof Element) || (event.detail > 0 && dragged)) return;
      if (target.closest("[data-sound-toggle], :disabled, [aria-disabled='true']")) return;
      // A label activates its control with a second click.
      const label = target.closest("label");
      if (label?.control && !label.control.contains(target) && !target.closest("a[href], button")) return;
      play("switch");
    };
    const passiveCapture = { capture: true, passive: true };
    document.addEventListener("pointerdown", onPointerDown, passiveCapture);
    document.addEventListener("pointermove", onPointerMove, passiveCapture);
    document.addEventListener("pointerup", onPointerEnd, passiveCapture);
    document.addEventListener("pointercancel", onPointerEnd, passiveCapture);
    document.addEventListener("click", handleClick, true);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown, true);
      document.removeEventListener("pointermove", onPointerMove, true);
      document.removeEventListener("pointerup", onPointerEnd, true);
      document.removeEventListener("pointercancel", onPointerEnd, true);
      document.removeEventListener("click", handleClick, true);
      if (audioRef.current && audioRef.current.state !== "closed") void audioRef.current.close().catch(() => {});
      audioRef.current = null;
      noiseRef.current = null;
      stopWave();
      waveRef.current = null;
      waveUnlockedRef.current = false;
    };
  }, [play, stopWave]);

  const value = useMemo(() => ({ enabled, toggle, play, restore, prepareWave, playWave, stopWave }), [enabled, toggle, play, restore, prepareWave, playWave, stopWave]);
  return <SoundContext.Provider value={value}>{children}</SoundContext.Provider>;
}

export const useSound = () => useContext(SoundContext);
