"use client";

import { useRef } from "react";
import Image from "next/image";
import { useLanguage } from "@/contexts/LanguageContext";
import { processImages } from "@/lib/images";
import { gsap, useGSAP, MOTION_OK } from "@/lib/gsap";
import SectionLabel from "@/components/ui/SectionLabel";
import SplitHeading from "@/components/motion/SplitHeading";

const surfaces = [
  "bg-[#f1eff6] text-ink",
  "bg-[#e6dcf8] text-ink",
  "bg-[#cdb6f1] text-brand-deep",
  "on-dark bg-brand-deep text-white",
];

export default function Process({ index = "05" }: { index?: string }) {
  const { c } = useLanguage();
  const p = c.process;
  const stack = useRef<HTMLDivElement>(null);

  // Each card eases back slightly as the next one slides over it.
  useGSAP(
    () => {
      const cards = gsap.utils.toArray<HTMLElement>("[data-process-card]");
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        cards.forEach((card, i) => {
          if (i === cards.length - 1) return;
          gsap.to(card.querySelector("[data-process-inner]"), {
            scale: 0.95,
            filter: "brightness(0.88)",
            ease: "none",
            scrollTrigger: {
              trigger: cards[i + 1],
              start: "top 85%",
              end: "top 25%",
              scrub: true,
            },
          });
        });
      });
      return () => mm.revert();
    },
    { scope: stack },
  );

  return (
    <section className="section">
      <div className="shell">
        <SectionLabel index={index} title={p.eyebrow} />
        <SplitHeading
          text={p.title}
          accent={p.accent}
          className="display h-section mt-10 max-w-6xl md:mt-14"
        />

        <div ref={stack} className="mt-12 md:mt-20">
          {p.steps.map((step, i) => (
            <article
              key={step.title}
              data-process-card
              className="mb-4 md:mb-6 lg:sticky"
              style={{ top: `calc(var(--header-h) + ${0.75 + i * 0.6}rem)` }}
            >
              <div
                data-process-inner
                className={`flex flex-col justify-between gap-8 rounded-[1.5rem] p-5 will-change-transform md:gap-10 md:rounded-[2rem] md:p-10 lg:min-h-[min(30rem,calc(100svh_-_var(--header-h)_-_4.5rem))] ${surfaces[i % surfaces.length]}`}
              >
                <div className="flex items-center justify-between border-b border-current/25 pb-4 text-[0.75rem] font-bold uppercase tracking-[0.12em]">
                  <span>{step.title}</span>
                  <span className="opacity-70">
                    {p.stepLabel} {String(i + 1).padStart(2, "0")} / {String(p.steps.length).padStart(2, "0")}
                  </span>
                </div>

                <div className="grid items-end gap-6 lg:grid-cols-12 lg:gap-8">
                  <div
                    className="display hidden text-[clamp(6.5rem,10vw,12rem)] leading-[0.8] lg:col-span-3 lg:block"
                    aria-hidden
                  >
                    {String(i + 1).padStart(2, "0")}
                  </div>
                  <div className="lg:col-span-4">
                    <h3 className="text-[1.6rem] font-semibold leading-tight tracking-tight md:text-[2.1rem]">
                      {step.tagline}
                    </h3>
                    <p className="mt-4 max-w-md text-[1.02rem] leading-relaxed opacity-75">{step.text}</p>
                    <ul className="mt-6 flex flex-wrap gap-2">
                      {step.tags.map((t) => (
                        <li
                          key={t}
                          className="rounded-full border border-current/25 px-3.5 py-1.5 text-[0.8rem] font-semibold"
                        >
                          {t}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="relative aspect-[16/10] overflow-hidden rounded-[1.1rem] md:rounded-[1.4rem] lg:col-span-5 lg:aspect-[4/3]">
                    <Image
                      src={processImages[i % processImages.length]}
                      alt=""
                      fill
                      sizes="(min-width: 1024px) 40vw, 100vw"
                      className="object-cover"
                    />
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
