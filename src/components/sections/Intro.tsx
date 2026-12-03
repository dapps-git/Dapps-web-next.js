"use client";

import { useRef } from "react";
import Link from "@/components/ui/LocalLink";
import { ArrowUpRight } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { gsap, useGSAP, MOTION_OK, NO_MOTION } from "@/lib/gsap";
import SectionLabel from "@/components/ui/SectionLabel";
import Reveal from "@/components/motion/Reveal";

export default function Intro() {
  const { c } = useLanguage();
  const i = c.intro;
  const statement = useRef<HTMLParagraphElement>(null);
  const words = i.statement.split(" ");

  // Words light up from soft grey to ink as the paragraph scrolls through.
  useGSAP(
    () => {
      const targets = statement.current?.querySelectorAll(".scrub-word");
      if (!targets?.length) return;
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        gsap.to(targets, {
          color: "#0a0714",
          ease: "none",
          stagger: 0.12,
          scrollTrigger: {
            trigger: statement.current,
            start: "top 82%",
            end: "bottom 55%",
            scrub: 0.5,
          },
        });
      });
      mm.add(NO_MOTION, () => {
        gsap.set(targets, { color: "#0a0714" });
      });
      return () => mm.revert();
    },
    { scope: statement, dependencies: [i.statement] },
  );

  return (
    <section className="section">
      <div className="shell">
        <SectionLabel index="01" title={i.label} />

        <div className="mt-10 grid gap-10 md:mt-14 lg:grid-cols-12 lg:gap-8">
          <Reveal className="lg:col-span-3">
            <Link href="/about" className="link-underline">
              {i.link}
              <ArrowUpRight className="size-4 rtl:-scale-x-100" aria-hidden />
            </Link>
          </Reveal>

          <p
            ref={statement}
            className="text-[1.65rem] font-semibold leading-[1.18] tracking-tight sm:text-[2.2rem] md:text-[2.7rem] lg:col-span-9 lg:text-[3.1rem]"
          >
            {words.map((w, idx) => (
              <span key={`${i.statement}-${idx}`}>
                <span className="scrub-word">{w}</span>
                {idx < words.length - 1 ? " " : null}
              </span>
            ))}
          </p>
        </div>

        <Reveal
          stagger={0.1}
          className="mt-16 grid grid-cols-2 border-t border-line md:mt-24 lg:grid-cols-4"
        >
          {i.stats.map((stat) => (
            <div
              key={stat.label}
              className="border-s border-line py-8 ps-5 first:!border-s-0 first:!ps-0 md:py-10 md:ps-8 max-lg:nth-[2n+1]:!border-s-0 max-lg:nth-[2n+1]:!ps-0 max-lg:nth-[n+3]:border-t"
            >
              <div className="display text-[3.6rem] sm:text-[5rem] lg:text-[6.5rem]">{stat.value}</div>
              <div className="mt-3 text-[0.72rem] font-bold uppercase tracking-[0.1em] text-muted">
                {stat.label}
              </div>
            </div>
          ))}
        </Reveal>
      </div>
    </section>
  );
}
