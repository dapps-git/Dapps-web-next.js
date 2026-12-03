"use client";

import Image from "next/image";
import { useLanguage } from "@/contexts/LanguageContext";
import { bandImages } from "@/lib/images";

/** Endlessly drifting strip of photos, each tagged with one of the disciplines. */
export default function ImageBand() {
  const { c } = useLanguage();
  const labels = c.marquee;
  const items = [...bandImages, ...bandImages];

  return (
    <div className="marquee overflow-hidden py-10 md:py-16" aria-hidden="true" dir="ltr">
      <div className="marquee-track" style={{ animationDuration: "55s" }}>
        {items.map((src, i) => (
          <figure
            key={`${src}-${i}`}
            className="relative me-3 aspect-[4/3] w-[15.5rem] shrink-0 md:me-5 overflow-hidden rounded-[1.1rem] bg-mist sm:w-[19rem] md:w-[26rem] md:rounded-[1.5rem]"
          >
            <Image src={src} alt="" fill sizes="(min-width: 768px) 26rem, 18rem" className="object-cover" />
            <figcaption className="absolute start-3 top-3 rounded-full bg-white/90 px-3 py-1.5 text-[0.7rem] font-bold uppercase tracking-[0.1em] text-ink backdrop-blur md:start-4 md:top-4">
              {labels[i % labels.length]}
            </figcaption>
          </figure>
        ))}
      </div>
    </div>
  );
}
