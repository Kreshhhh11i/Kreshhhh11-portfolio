"use client";

import Image from "next/image";
import Link from "next/link";
import { openSourceRepositories } from "@/data/open-source";
import "./OpenSourceContributions.css";

const formatCount = (value: number | null) => value === null ? "—" : new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 1 }).format(value).toLowerCase();

export function OpenSourceContributions() {
  return (
    <div className="open-source-list">
      <div className="open-source-grid" id="open-source-repositories">
        {openSourceRepositories.slice(0, 2).map((item) => (
          <Link key={item.slug} href={`/open-source/${item.slug}`} scroll={false} className="open-source-card content-frame" aria-label={`View ${item.name} contributions`}>
            <div className="open-source-card__header">
              <span className="open-source-card__logo" aria-hidden="true">
                <span>{item.name.charAt(0)}</span>
                <Image src={`https://github.com/${item.owner}.png?size=88`} alt="" width={44} height={44} unoptimized onError={(event) => { event.currentTarget.style.display = "none"; }} />
              </span>
              <div className="open-source-card__text">
                <h3>{item.name}</h3>
                <p>{item.description}</p>
              </div>
              <span className="open-source-card__link" aria-hidden="true">
                <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="5" y1="19" x2="17" y2="7" /><polyline points="7 7 17 7 17 17" /></svg>
              </span>
            </div>
            <div className="open-source-card__stats">
              <span className="open-source-card__metric open-source-card__metric--merged" aria-label={`${item.merged} merged pull requests`}>
                <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><circle cx="6" cy="5" r="2" /><circle cx="6" cy="19" r="2" /><circle cx="18" cy="19" r="2" /><path d="M6 7v10M18 17v-2a4 4 0 0 0-4-4h-2M12 8l-3 3 3 3" /></svg>
                <strong>{item.merged}</strong><span>Merged</span>
              </span>
              <span className="open-source-card__metric open-source-card__metric--open" aria-label={`${item.open} open pull requests`}>
                <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><circle cx="6" cy="5" r="2" /><circle cx="6" cy="19" r="2" /><circle cx="18" cy="19" r="2" /><path d="M6 7v10M18 17v-6a4 4 0 0 0-4-4h-2M14 4l-3 3 3 3" /></svg>
                <strong>{item.open}</strong><span>Open</span>
              </span>
              <span className="open-source-card__metric open-source-card__metric--issue" aria-label={`${item.issues} issues raised`}>
                <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="8.5" /><circle cx="12" cy="12" r="1" fill="currentColor" stroke="none" /></svg>
                <strong>{item.issues}</strong><span>Issues</span>
              </span>
              <span className="open-source-card__popularity">
                <span aria-label={`${item.stars ?? "Unknown"} repository stars`}><svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor"><path d="m12 2.8 2.9 5.9 6.5.9-4.7 4.6 1.1 6.5-5.8-3.1-5.8 3.1 1.1-6.5-4.7-4.6 6.5-.9z" /></svg>{formatCount(item.stars)}</span>
                <span aria-label={`${item.forks ?? "Unknown"} repository forks`}><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><circle cx="6" cy="4" r="2" /><circle cx="18" cy="4" r="2" /><circle cx="12" cy="20" r="2" /><path d="M6 6v3a6 6 0 0 0 6 6m6-9v3a6 6 0 0 1-6 6v3" /></svg>{formatCount(item.forks)}</span>
              </span>
            </div>
          </Link>
        ))}
      </div>
      <Link href="/open-source" scroll={false} className="open-source-list__toggle content-frame">
        VIEW ALL
        <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="5" y1="19" x2="17" y2="7" /><polyline points="7 7 17 7 17 17" /></svg>
      </Link>
    </div>
  );
}
