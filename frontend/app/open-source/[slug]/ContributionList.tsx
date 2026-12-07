"use client";

import { useState } from "react";
import type { OpenSourceRepository } from "@/data/open-source";

type Filter = "all" | "merged" | "open" | "issues";
const filters: { id: Filter; label: string }[] = [
  { id: "all", label: "All" },
  { id: "merged", label: "Merged" },
  { id: "open", label: "Open" },
  { id: "issues", label: "Issues" },
];

export function ContributionList({ contributions, owner, repo }: { contributions: OpenSourceRepository["contributions"]; owner: string; repo: string }) {
  const [filter, setFilter] = useState<Filter>("all");
  const visible = contributions.filter((item) => filter === "all" || (filter === "issues" ? item.kind === "issue" : item.kind === "pr" && item.state === filter));

  return (
    <section className="repository-detail__contributions" aria-labelledby="contributions-heading">
      <div className="repository-detail__section-heading">
        <h2 id="contributions-heading">Contributions</h2>
        <div className="repository-detail__filters" role="group" aria-label="Filter contributions">
          {filters.map((item) => <button key={item.id} type="button" aria-pressed={filter === item.id} onClick={() => setFilter(item.id)}>{item.label}</button>)}
        </div>
      </div>
      <div className="repository-detail__entries" aria-live="polite">
        {visible.map((item) => {
          const date = item.state === "merged" && item.mergedAt ? item.mergedAt : item.openedAt;
          const status = item.kind === "issue" ? (item.state === "closed" ? "Closed issue" : "Open issue") : item.state;
          const dateLabel = item.state === "merged" && item.mergedAt ? "Merged" : "Opened";
          return (
            <article key={`${item.kind}-${item.number}`} className="repository-detail__entry content-frame">
              <div className="repository-detail__entry-top">
                <span className={`repository-detail__status repository-detail__status--${item.state}`}>{status}</span>
                <span>{dateLabel} <time dateTime={date}>{new Date(date).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" })}</time></span>
              </div>
              <h3>{item.title}</h3>
              {item.summary && <p className="repository-detail__summary">{item.summary}</p>}
              <div className="repository-detail__entry-bottom">
                <span className="repository-detail__reference">{owner}/{repo} #{item.number}</span>
                <a href={item.url} target="_blank" rel="noopener noreferrer">View {item.kind === "pr" ? "PR" : "issue"}<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 19 17 7M7 7h10v10" /></svg></a>
              </div>
            </article>
          );
        })}
        {visible.length === 0 && <p className="repository-detail__empty">No contributions in this category.</p>}
      </div>
    </section>
  );
}
