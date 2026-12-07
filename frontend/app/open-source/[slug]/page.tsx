import type { Metadata } from "next";
import { Suspense } from "react";
import Image from "next/image";
import { notFound } from "next/navigation";
import { getOpenSourceRepository, openSourceRepositories } from "@/data/open-source";
import { OpenSourceBackLink } from "@/components/experience/OpenSourceNavigation";
import { ContributionList } from "./ContributionList";
import "./repository-detail.css";
import "./repository-watermark.css";
import "./repository-actions.css";

type PageProps = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return openSourceRepositories.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const repository = getOpenSourceRepository(slug);
  return repository ? { title: `${repository.name} contributions | Srikresh`, description: repository.description } : {};
}

export default function OpenSourceRepositoryPage({ params }: PageProps) {
  return <Suspense fallback={<main className="repository-detail" aria-busy="true"><div className="repository-detail__inner">Loading contributions…</div></main>}><OpenSourceRepositoryContent params={params} /></Suspense>;
}

async function OpenSourceRepositoryContent({ params }: PageProps) {
  const { slug } = await params;
  const repository = getOpenSourceRepository(slug);
  if (!repository) notFound();

  return (
    <main className="repository-detail">
      <div className="repository-detail__inner">
        <OpenSourceBackLink className="repository-detail__back" />

        <header className="repository-detail__hero content-frame">
          <Image
            className="repository-detail__watermark"
            src={`https://github.com/${repository.owner}.png?size=112`}
            width={112}
            height={112}
            alt=""
            aria-hidden="true"
            unoptimized
          />
          <div className="repository-detail__hero-main">
            <Image className="repository-detail__logo" src={`https://github.com/${repository.owner}.png?size=112`} width={56} height={56} alt="" unoptimized />
            <div className="repository-detail__identity">
              <h1>{repository.name}</h1>
              <p>{repository.description}</p>
            </div>
          </div>
          <div className="repository-detail__hero-bottom">
          <div className="repository-detail__stats" aria-label="Contribution totals">
            <span className="repository-detail__stat repository-detail__stat--merged"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><circle cx="6" cy="5" r="2" /><circle cx="6" cy="19" r="2" /><circle cx="18" cy="19" r="2" /><path d="M6 7v10M18 17v-2a4 4 0 0 0-4-4h-2M12 8l-3 3 3 3" /></svg><strong>{repository.merged}</strong><span>Merged</span></span>
            <span className="repository-detail__stat repository-detail__stat--open"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><circle cx="6" cy="5" r="2" /><circle cx="6" cy="19" r="2" /><circle cx="18" cy="19" r="2" /><path d="M6 7v10M18 17v-6a4 4 0 0 0-4-4h-2M14 4l-3 3 3 3" /></svg><strong>{repository.open}</strong><span>Open</span></span>
            <span className="repository-detail__stat"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><circle cx="12" cy="12" r="8.5" /><circle cx="12" cy="12" r="1" fill="currentColor" stroke="none" /></svg><strong>{repository.issues}</strong><span>Issues</span></span>
          </div>
          <div className="repository-detail__hero-links">
            {repository.website && <a className="repository-detail__repo-link" href={repository.website} target="_blank" rel="noopener noreferrer">Site<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 19 17 7M7 7h10v10" /></svg></a>}
            <a className="repository-detail__repo-link" href={repository.href} target="_blank" rel="noopener noreferrer">GitHub<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 19 17 7M7 7h10v10" /></svg></a>
          </div>
          </div>
        </header>

        <ContributionList contributions={repository.contributions} owner={repository.owner} repo={repository.repo} />
      </div>
    </main>
  );
}
