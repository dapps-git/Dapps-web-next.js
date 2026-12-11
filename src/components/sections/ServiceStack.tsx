"use client";

import { useRef } from "react";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import Link from "@/components/ui/LocalLink";
import { useLanguage } from "@/contexts/LanguageContext";
import { serviceImages } from "@/lib/images";
import { gsap, useGSAP, MOTION_OK } from "@/lib/gsap";
import type { ServiceSlug } from "@/lib/site";
import SectionLabel from "@/components/ui/SectionLabel";
import SiteMock from "@/components/ui/SiteMock";
import SplitHeading from "@/components/motion/SplitHeading";
import Reveal from "@/components/motion/Reveal";

const surfaces = [
  "bg-[#f1eff6] text-ink",
  "bg-[#e6dcf8] text-ink",
  "bg-[#cdb6f1] text-brand-deep",
  "on-dark bg-brand-mid text-white",
  "on-dark bg-brand-deep text-white",
];

/** The five website types as cards that stack on top of each other while you scroll. */
export default function ServiceStack({ index = "02" }: { index?: string }) {
  const { c } = useLanguage();
  const s = c.servicesSection;
  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const cards = gsap.utils.toArray<HTMLElement>("[data-stack-card]");
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        cards.forEach((card, i) => {
          const inner = card.querySelector("[data-stack-inner]");
          const mock = card.querySelector("[data-stack-mock]");
          // The mock-up glides up into place as its card arrives.
          if (mock) {
            gsap.fromTo(
              mock,
              { yPercent: 14, rotate: 1.5 },
              {
                yPercent: 0,
                rotate: 0,
                ease: "none",
                scrollTrigger: { trigger: card, start: "top 90%", end: "top 35%", scrub: true },
              },
            );
          }
          // Photo drifts from a slight zoom to rest while the card scrolls into place.
          const photo = card.querySelector("[data-stack-photo] img");
          if (photo) {
            gsap.fromTo(
              photo,
              { scale: 1.18 },
              {
                scale: 1,
                ease: "none",
                scrollTrigger: { trigger: card, start: "top 95%", end: "top 20%", scrub: true },
              },
            );
          }
          // Title, text and chips rise in one after another.
          const text = card.querySelectorAll("[data-stack-text] > *");
          if (text.length) {
            gsap.from(text, {
              y: 28,
              opacity: 0,
              duration: 0.9,
              stagger: 0.1,
              ease: "power3.out",
              scrollTrigger: { trigger: card, start: "top 70%", once: true },
            });
          }
          // The card underneath eases back as the next one slides over it.
          if (i < cards.length - 1 && inner) {
            gsap.to(inner, {
              scale: 0.94,
              filter: "brightness(0.82)",
              ease: "none",
              scrollTrigger: { trigger: cards[i + 1], start: "top 85%", end: "top 22%", scrub: true },
            });
          }
        });
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section className="section">
      <div className="shell">
        <SectionLabel index={index} title={s.eyebrow} />

        <div className="mt-10 grid gap-8 md:mt-14 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-9">
            <SplitHeading text={s.title} accent={s.accent} className="display h-section" />
          </div>
          <Reveal className="flex items-end lg:col-span-3 lg:justify-end">
            <Link href="/service" className="link-underline">
              {s.viewAll}
              <ArrowUpRight className="size-4 rtl:-scale-x-100" aria-hidden />
            </Link>
          </Reveal>
        </div>

        <div ref={root} className="mt-12 md:mt-20">
          {c.services.map((service, i) => (
            <article
              key={service.slug}
              data-stack-card
              className="mb-4 md:mb-6 lg:sticky"
              style={{ top: `calc(var(--header-h) + ${0.75 + i * 0.6}rem)` }}
            >
              <div
                data-stack-inner
                className={`grid gap-8 rounded-[1.5rem] p-5 will-change-transform md:rounded-[2rem] md:p-8 lg:min-h-[min(28rem,calc(100svh_-_var(--header-h)_-_6.5rem))] lg:grid-cols-12 lg:gap-10 ${surfaces[i % surfaces.length]}`}
              >
                <div className="flex flex-col justify-between gap-6 lg:col-span-5">
                  <div className="flex items-center justify-between border-b border-current/25 pb-4 text-[0.75rem] font-bold uppercase tracking-[0.12em]">
                    <span>{String(i + 1).padStart(2, "0")}</span>
                    <span className="opacity-70">
                      {String(i + 1).padStart(2, "0")} / {String(c.services.length).padStart(2, "0")}
                    </span>
                  </div>

                  <div data-stack-text>
                    <h3 className="display text-[2rem] leading-[1.05] md:text-[clamp(2rem,0.8rem+2.3vw,3.1rem)]">
                      {service.title}
                    </h3>
                    <p className="mt-4 max-w-md text-[1.02rem] leading-relaxed opacity-80">{service.short}</p>
                    <ul className="mt-4 flex flex-wrap gap-2">
                      {service.deliverables.slice(0, 2).map((d) => (
                        <li
                          key={d}
                          className="rounded-full border border-current/25 px-3.5 py-1.5 text-[0.8rem] font-semibold"
                        >
                          {d}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <Link
                    href={`/service/${service.slug}`}
                    className="group inline-flex w-fit items-center gap-3 text-[0.95rem] font-semibold"
                  >
                    <span className="grid size-12 place-items-center rounded-full bg-current/10 ring-1 ring-current/25 transition-colors duration-500 group-hover:bg-white group-hover:text-brand-deep">
                      <ArrowUpRight
                        className="size-5 transition-transform duration-500 [transition-timing-function:var(--ease-out-expo)] group-hover:rotate-45 rtl:-scale-x-100"
                        aria-hidden
                      />
                    </span>
                    {s.learnMore}
                  </Link>
                </div>

                <div data-stack-photo className="relative min-h-[16rem] overflow-hidden rounded-[1.25rem] lg:col-span-7 lg:min-h-0">
                  <Image
                    src={serviceImages[service.slug as ServiceSlug]}
                    alt=""
                    fill
                    sizes="(min-width: 1024px) 55vw, 100vw"
                    className="object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-tr from-brand-deep/55 via-transparent to-transparent" />
                  <div
                    data-stack-mock
                    className="absolute bottom-[-3%] end-[-2%] w-[82%] max-w-[32rem] will-change-transform sm:w-[70%]"
                  >
                    <SiteMock kind={service.slug as ServiceSlug} />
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
