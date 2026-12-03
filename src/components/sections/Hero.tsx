"use client";

import { ArrowDown } from "lucide-react";
import type { CSSProperties } from "react";
import { useLanguage } from "@/contexts/LanguageContext";
import { site } from "@/lib/site";
import { heroImages } from "@/lib/images";
import SplitHeading from "@/components/motion/SplitHeading";
import ButtonLink from "@/components/ui/ButtonLink";
import ParallaxImage from "@/components/ui/ParallaxImage";

const delay = (s: number) => ({ "--d": `${s}s` }) as CSSProperties;

export default function Hero() {
  const { c } = useLanguage();

  return (
    <section className="relative pb-6 pt-[calc(var(--header-h)+1rem)] md:pb-10 md:pt-[calc(var(--header-h)+2.5rem)]">
      <div className="shell">
        {/* Label row */}
        <div
          className="hero-in flex flex-wrap items-center justify-between gap-3"
          style={delay(0.05)}
        >
          <p className="eyebrow !text-[0.72rem] !tracking-[0.1em]">{c.hero.eyebrow}</p>
          <a
            href={site.instagram}
            dir="ltr"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-full border border-line px-3.5 py-1.5 text-[0.72rem] font-bold uppercase tracking-[0.1em] transition-colors hover:border-brand hover:text-brand"
          >
            <span className="relative flex size-2" aria-hidden>
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-brand opacity-60" />
              <span className="relative inline-flex size-2 rounded-full bg-brand" />
            </span>
            {c.hero.badge}
          </a>
        </div>

        <SplitHeading
          as="h1"
          immediate
          delay={0.1}
          text={c.hero.title}
          accent={c.hero.accent}
          className="display mt-6 text-[clamp(2.7rem,9.4vw,9.2rem)] md:mt-12"
        />

        <div className="mt-8 grid gap-8 md:mt-12 lg:grid-cols-12">
          <div
            className="hero-in hidden items-end gap-5 text-sm font-bold uppercase tracking-[0.1em] text-muted lg:col-span-5 lg:flex"
            style={delay(0.45)}
          >
            <span className="grid size-11 place-items-center rounded-full bg-ink text-white" aria-hidden>
              <ArrowDown className="size-4" />
            </span>
            {c.hero.scroll}
          </div>

          <div className="lg:col-span-7 lg:col-start-6">
            <p
              className="hero-in max-w-2xl text-[1.1rem] font-medium leading-snug tracking-tight text-ink md:text-[1.6rem] md:leading-[1.3]"
              style={delay(0.4)}
            >
              {c.hero.text}
            </p>
            <div className="hero-in mt-8 flex flex-col gap-3 sm:flex-row" style={delay(0.55)}>
              <ButtonLink href="/service">{c.hero.secondary}</ButtonLink>
              <ButtonLink href="/contact" variant="outline">
                {c.hero.primary}
              </ButtonLink>
            </div>
          </div>
        </div>

        {/* Image collage */}
        <div className="mt-12 grid grid-cols-12 items-start gap-3 md:mt-20 md:gap-5">
          <ParallaxImage
            src={heroImages[0]}
            sizes="(min-width: 768px) 50vw, 100vw"
            className="col-span-12 aspect-[4/3] md:col-span-6 md:aspect-[5/4]"
          />
          <ParallaxImage
            src={heroImages[1]}
            sizes="(min-width: 768px) 25vw, 50vw"
            className="col-span-6 aspect-[4/5] md:col-span-3 md:mt-20"
          />
          <ParallaxImage
            src={heroImages[2]}
            sizes="(min-width: 768px) 25vw, 50vw"
            className="col-span-6 aspect-[4/5] md:col-span-3 md:mt-40"
          />
        </div>
      </div>
    </section>
  );
}
