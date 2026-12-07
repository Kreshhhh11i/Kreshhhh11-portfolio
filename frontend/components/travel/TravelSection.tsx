import { ScrollWordReveal } from "@/components/motion/ScrollWordReveal";
import { SectionFade } from "@/components/motion/SectionFade";
import { SectionLabel } from "@/components/motion/SectionLabel";
import { Reveal } from "@/components/motion/Reveal";
import { home } from "@/data/travel";
import { TravelPreview } from "./TravelPreview";
import "./travel.css";

export function TravelSection() {
  return <SectionFade id="travel" className="scroll-mt-24 w-full flex flex-col gap-6 relative">
    <div className="flex items-center justify-between border-b border-[var(--line)] border-dashed pb-3">
      <h2 className="font-ivyora italic font-normal text-xl md:text-2xl text-[var(--ink)]"><ScrollWordReveal text="Places I've been" /></h2>
      <SectionLabel className="font-mono text-[10px] sm:text-xs uppercase tracking-wider text-[var(--muted)]">Travel</SectionLabel>
    </div>
    <p className="atlas-introduction"><ScrollWordReveal text="A few places, a few memories, and plenty more to explore. It all starts from" />{" "}<strong><ScrollWordReveal text={home.name + "."} delay={0.55} /></strong></p>
    <Reveal><TravelPreview /></Reveal>
  </SectionFade>;
}
