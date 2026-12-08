"use client";

import { useRef, useState, useSyncExternalStore } from "react";

const mobileQuery = "(max-width: 760px)";

function subscribeToMobileView(callback: () => void) {
  const media = window.matchMedia(mobileQuery);
  media.addEventListener("change", callback);
  return () => media.removeEventListener("change", callback);
}

function isMobileView() {
  return window.matchMedia(mobileQuery).matches;
}

export function TravelIllustration({ id, name }: { id: string; name: string }) {
  const base = `/travel/places/${id}`;
  const mobile = useSyncExternalStore(subscribeToMobileView, isMobileView, () => false);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [expanded, setExpanded] = useState(false);
  const picture = <picture>
    <source media="(prefers-reduced-motion: reduce)" srcSet={base + "-still.webp"} />
    <img src={base + ".webp"} alt="" width={448} height={252} />
  </picture>;

  return <figure className="atlas-postcard" aria-label={name + " illustrated postcard"}>
    {mobile ? <>
      <button type="button" className="atlas-postcard-button" aria-label={`Enlarge ${name} illustration`}
        aria-haspopup="dialog" onClick={() => {
          setExpanded(true);
          dialogRef.current?.showModal();
        }}>
        {picture}
      </button>
      <dialog ref={dialogRef} className="atlas-image-dialog" aria-label={`${name} illustration`}
        onClose={() => setExpanded(false)}
        onClick={event => { if (event.target === event.currentTarget) event.currentTarget.close(); }}>
        <button type="button" className="atlas-image-dialog-content" aria-label="Close enlarged image" autoFocus
          onClick={() => dialogRef.current?.close()}>
          {expanded && picture}
          <span>{name}</span>
        </button>
      </dialog>
    </> : picture}
  </figure>;
}
