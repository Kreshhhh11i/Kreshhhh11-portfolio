import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { faGithub, faLinkedin, faInstagram } from "@fortawesome/free-brands-svg-icons";
import { ViewCount } from "@/components/contact/ViewCount";
import { formatOpenSourceCount, openSourceRepositories } from "@/data/open-source";
import { OpenSourceBackLink } from "@/components/experience/OpenSourceNavigation";
import "./open-source-page.css";

export const metadata: Metadata = {
  title: "Open Source | Srikresh",
  description: "Open-source projects and contributions by Srikresh.",
};

export default function OpenSourcePage() {
  return (
    <main className="oss-index">
      <div className="oss-index__inner">
        <OpenSourceBackLink listing className="oss-index__back" />
        <header className="oss-index__heading">
          <h1>Open Source Contributions</h1>
          <p>Projects I&apos;ve contributed to.</p>
        </header>
        <div className="oss-index__grid">
          {openSourceRepositories.map((item) => (
            <Link key={item.slug} href={`/open-source/${item.slug}`} scroll={false} className="oss-index__card content-frame" aria-label={`View ${item.name} contributions`}>
              <div className="oss-index__card-header">
                <span className="oss-index__logo" aria-hidden="true">
                  <Image src={`https://github.com/${item.owner}.png?size=88`} alt="" width={44} height={44} unoptimized />
                </span>
                <div className="oss-index__card-copy">
                  <h2>{item.name}</h2>
                  <p>{item.description}</p>
                </div>
                <svg className="oss-index__arrow" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="5" y1="19" x2="17" y2="7" /><polyline points="7 7 17 7 17 17" /></svg>
              </div>
              <div className="oss-index__stats">
                <div className="oss-index__contributions">
                  <span className="oss-index__metric oss-index__metric--merged" aria-label={`${item.merged} merged pull requests`}>
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="6" cy="5" r="2" /><circle cx="6" cy="19" r="2" /><circle cx="18" cy="19" r="2" /><path d="M6 7v10M18 17v-2a4 4 0 0 0-4-4h-2M12 8l-3 3 3 3" /></svg>
                    <strong>{item.merged}</strong><span>Merged</span>
                  </span>
                  <span className="oss-index__metric oss-index__metric--open" aria-label={`${item.open} open pull requests`}>
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="6" cy="5" r="2" /><circle cx="6" cy="19" r="2" /><circle cx="18" cy="19" r="2" /><path d="M6 7v10M18 17v-6a4 4 0 0 0-4-4h-2M14 4l-3 3 3 3" /></svg>
                    <strong>{item.open}</strong><span>Open</span>
                  </span>
                  <span className="oss-index__metric oss-index__metric--issue" aria-label={`${item.issues} issues raised`}>
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="8.5" /><circle cx="12" cy="12" r="1" fill="currentColor" stroke="none" /></svg>
                    <strong>{item.issues}</strong><span>Issues</span>
                  </span>
                </div>
                <div className="oss-index__popularity">
                  {item.stars !== null && <span aria-label={`${item.stars.toLocaleString("en")} GitHub stars`}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m12 3 2.7 5.5 6.1.9-4.4 4.3 1 6-5.4-2.8-5.4 2.8 1-6-4.4-4.3 6.1-.9L12 3Z" /></svg>{formatOpenSourceCount(item.stars)}</span>}
                  {item.forks !== null && <span aria-label={`${item.forks.toLocaleString("en")} GitHub forks`}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="6" cy="5" r="2" /><circle cx="18" cy="5" r="2" /><circle cx="12" cy="19" r="2" /><path d="M6 7v2a3 3 0 0 0 3 3h6a3 3 0 0 0 3-3V7M12 12v5" /></svg>{formatOpenSourceCount(item.forks)}</span>}
                </div>
              </div>
            </Link>
          ))}
        </div>
        <footer className="oss-index__footer">
          <div className="oss-index__footer-info"><span>© 2026 Srikesh TR</span><ViewCount /></div>
          <nav className="oss-index__socials" aria-label="Social links">
            {[
              { name: "GitHub", href: "https://github.com/Kreshhhh11i", icon: faGithub },
              { name: "LinkedIn", href: "https://www.linkedin.com/in/srikresh11", icon: faLinkedin },
              { name: "Instagram", href: "https://www.instagram.com/kreshhhh11/", icon: faInstagram },
            ].map(({ name, href, icon }) => <a key={name} href={href} target="_blank" rel="noopener noreferrer" aria-label={name} className="hero-social-btn"><svg className="hero-social-icon" aria-hidden="true" viewBox={`0 0 ${icon.icon[0]} ${icon.icon[1]}`} fill="currentColor"><path d={icon.icon[4] as string} /></svg></a>)}
          </nav>
        </footer>
      </div>
    </main>
  );
}
