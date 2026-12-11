"use client";

import Hero from "@/components/sections/Hero";
import Intro from "@/components/sections/Intro";
import ServiceStack from "@/components/sections/ServiceStack";
import ImageBand from "@/components/sections/ImageBand";
import Work from "@/components/sections/Work";
import Why from "@/components/sections/Why";
import SeoSection from "@/components/sections/SeoSection";
import Process from "@/components/sections/Process";
import Reach from "@/components/sections/Reach";
import Faq from "@/components/sections/Faq";
import CtaBand from "@/components/sections/CtaBand";

export default function HomeView() {
  return (
    <>
      <Hero />
      <Intro />
      <ServiceStack index="02" />
      <ImageBand />
      <Work index="03" />
      <Why index="04" />
      <SeoSection index="05" />
      <Process index="06" />
      <Reach index="07" />
      <Faq index="08" />
      <CtaBand />
    </>
  );
}
