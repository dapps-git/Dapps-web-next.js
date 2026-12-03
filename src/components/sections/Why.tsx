"use client";

import { useLanguage } from "@/contexts/LanguageContext";
import SectionLabel from "@/components/ui/SectionLabel";
import SplitHeading from "@/components/motion/SplitHeading";
import Reveal from "@/components/motion/Reveal";

export default function Why({ index = "04" }: { index?: string }) {
  const { c } = useLanguage();
  const w = c.why;

  return (
    <section className="section bg-mist">
      <div className="shell">
        <SectionLabel index={index} title={w.eyebrow} />

        <div className="mt-10 grid gap-8 md:mt-14 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <SplitHeading
              text={w.title}
              accent={w.accent}
              className="display text-[2.4rem] sm:text-[3.6rem] lg:text-[5.4rem]"
            />
          </div>
          <Reveal delay={0.15} className="lg:col-span-4 lg:pt-4">
            <p className="text-lg font-medium leading-snug text-muted md:text-xl">{w.text}</p>
          </Reveal>
        </div>

        <Reveal
          stagger={0.1}
          className="mt-14 grid gap-px border-y border-ink/15 bg-ink/15 sm:grid-cols-2 md:mt-24 lg:grid-cols-4"
        >
          {w.items.map((item, i) => (
            <article
              key={item.title}
              className="bg-mist py-8 pe-6 sm:px-6 lg:px-8 lg:py-10 lg:first:ps-0"
            >
              <span className="text-sm font-bold tabular-nums text-brand">
                {String(i + 1).padStart(2, "0")}
              </span>
              <h3 className="display mt-16 text-[1.7rem] leading-[1.1] md:mt-24 md:text-[2rem]">
                {item.title}
              </h3>
              <p className="mt-4 max-w-xs leading-relaxed text-muted">{item.text}</p>
            </article>
          ))}
        </Reveal>
      </div>
    </section>
  );
}
