"use client";

import { createPortal } from "react-dom";
import { useEffect, useState, type RefObject, type CSSProperties } from "react";
import type { TerminalState } from "./useTerminalTag";

export function TerminalTag({ state, command, typeRun, tagRef }: {
  state: TerminalState;
  command: string;
  typeRun: number;
  tagRef: RefObject<HTMLDivElement | null>;
}) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  if (!mounted) return null;
  return createPortal(
    <div ref={tagRef} className={`terminal-tag-position terminal-tag-${state}`} aria-hidden="true">
      <div className="terminal-tag-shell">
        <span className="terminal-tag-prompt">&gt;</span>
        <span className="terminal-tag-copy">
          <span key={`${typeRun}-${command}`} className="terminal-tag-command" style={{ "--characters": command.length, "--typing-duration": `${command.length * 38}ms` } as CSSProperties}>{command}<span className="terminal-tag-caret" /></span>
        </span>
      </div>
    </div>, document.body
  );
}
