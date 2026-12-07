export type ContributionKind = "pr" | "issue";
export type ContributionState = "merged" | "open" | "closed";

export interface OpenSourceContribution {
  kind: ContributionKind;
  state: ContributionState;
  number: number;
  title: string;
  url: string;
  openedAt: string;
  mergedAt?: string;
  summary?: string;
}

export interface OpenSourceRepository {
  slug: string;
  name: string;
  owner: string;
  repo: string;
  description: string;
  href: string;
  website?: string;
  stars: number | null;
  forks: number | null;
  merged: number;
  open: number;
  issues: number;
  contributions: OpenSourceContribution[];
}

// Contribution and repository figures are a GitHub snapshot from 7 December 2026.
export const openSourceRepositories: OpenSourceRepository[] = [
  {
    slug: "heyform",
    name: "HeyForm",
    owner: "heyform",
    repo: "heyform",
    description: "Open-source form builder",
    href: "https://github.com/heyform/heyform",
    website: "https://heyform.net",
    stars: 9102,
    forks: 742,
    merged: 2,
    open: 0,
    issues: 2,
    contributions: [
      {
        kind: "pr", state: "merged", number: 421,
        title: "fix(form-renderer): Fix number field showing zero when cleared",
        url: "https://github.com/heyform/heyform/pull/421",
        openedAt: "2026-11-20T10:09:44Z", mergedAt: "2026-11-20T12:54:46Z",
        summary: "Keeps a cleared number input empty rather than saving zero, with regression coverage.",
      },
      {
        kind: "pr", state: "merged", number: 419,
        title: "fix(answer-utils): validate midnight minutes",
        url: "https://github.com/heyform/heyform/pull/419",
        openedAt: "2026-11-20T08:31:04Z", mergedAt: "2026-11-20T12:49:21Z",
        summary: "Validates time components when the hour or minute is zero and adds regression tests.",
      },
      {
        kind: "issue", state: "closed", number: 420,
        title: "[Bug]: Number field shows zero when cleared",
        url: "https://github.com/heyform/heyform/issues/420",
        openedAt: "2026-11-20T09:20:37Z",
      },
      {
        kind: "issue", state: "closed", number: 418,
        title: "[Bug]: Date validation accepts invalid minutes when the hour is zero.",
        url: "https://github.com/heyform/heyform/issues/418",
        openedAt: "2026-11-20T07:42:57Z",
      },
    ],
  },
  {
    slug: "strapi",
    name: "Strapi",
    owner: "strapi",
    repo: "strapi",
    description: "Open-source headless CMS",
    href: "https://github.com/strapi/strapi",
    website: "https://strapi.io",
    stars: 73675,
    forks: 9983,
    merged: 0,
    open: 1,
    issues: 1,
    contributions: [
      {
        kind: "pr", state: "open", number: 28763,
        title: "fix(database): incorrect sorting by custom status fields",
        url: "https://github.com/strapi/strapi/pull/28763",
        openedAt: "2026-11-21T19:24:16Z",
        summary: "Updates sorting to use a model's custom status field and adds regression tests.",
      },
      {
        kind: "issue", state: "open", number: 28762,
        title: "Sorting by a custom status field uses publication status instead of the field value",
        url: "https://github.com/strapi/strapi/issues/28762",
        openedAt: "2026-11-21T18:52:49Z",
      },
    ],
  },
  {
    slug: "novu",
    name: "Novu",
    owner: "novuhq",
    repo: "novu",
    description: "Open-source notification infrastructure",
    href: "https://github.com/novuhq/novu",
    website: "https://go.novu.co/github",
    stars: 40472,
    forks: 4583,
    merged: 0,
    open: 0,
    issues: 1,
    contributions: [
      {
        kind: "issue", state: "open", number: 13396,
        title: "Bug Report: Inbox data filters match missing fields differently in MongoDB and the Inbox SDK",
        url: "https://github.com/novuhq/novu/issues/13396",
        openedAt: "2026-11-20T19:51:42Z",
        summary: "Reports inconsistent handling of missing fields when filtering for null values.",
      },
    ],
  },
];

export function getOpenSourceRepository(slug: string) {
  return openSourceRepositories.find((repository) => repository.slug === slug);
}

export function formatOpenSourceCount(count: number) {
  return count >= 1000 ? `${(count / 1000).toFixed(1).replace(/\.0$/, "")}k` : String(count);
}
