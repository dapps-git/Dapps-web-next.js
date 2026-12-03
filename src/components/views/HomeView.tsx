"use client";

import Hero from "@/components/sections/Hero";
import Intro from "@/components/sections/Intro";
import Work from "@/components/sections/Work";
import ImageBand from "@/components/sections/ImageBand";
import ServicesList from "@/components/sections/ServicesList";
import Why from "@/components/sections/Why";
import Process from "@/components/sections/Process";
import Faq from "@/components/sections/Faq";
import CtaBand from "@/components/sections/CtaBand";

export default function HomeView() {
  return (
    <>
      <Hero />
      <Intro />
      <Work />
      <ImageBand />
      <ServicesList />
      <Why />
      <Process />
      <Faq />
      <CtaBand />
    </>
  );
}
