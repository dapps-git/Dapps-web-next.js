"use client"

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Image from "next/image";
import WorkDetailBanner from "@/components/work-detail/WorkDetailBanner";
import { ChallengesSection } from "@/components/work-detail/WorkDetailChallenge";
import WorkDetailFeaturedProjects from "@/components/work-detail/WorkDetailFeaturedProjects";
import WorkDetailGallery from "@/components/work-detail/WorkDetailGallery";
import WorkDetailInfo from "@/components/work-detail/WortDetailInfo";
import { useLanguage } from "@/contexts/LanguageContext";

interface LocalizedString {
  en: string;
  ar: string;
}

interface Challenge {
  title: LocalizedString;
  description: LocalizedString;
}

interface FeaturedProject {
  title: LocalizedString;
  description: LocalizedString;
  image: string;
  link: string;
  delay?: number;
}

interface ProjectDetails {
  banner: {
    title: LocalizedString;
    description: LocalizedString;
  };
  info: {
    clientTitle: LocalizedString;
    clientDescription: LocalizedString;
    requirementTitle: LocalizedString;
    requirementDescription: LocalizedString;
  };
  challengesDescription: LocalizedString;
  challenges: Challenge[];
  gallery: {
    captions: LocalizedString[];
  };
  featuredProjectsHeading: LocalizedString;
  featuredProjects: FeaturedProject[];
}

interface ProjectData {
  _id: string;
  title: string;
  titleAr?: string;
  description: string;
  descriptionAr?: string;
  image: string;
  category: string;
  route: string;
  details: ProjectDetails;
}

export default function WorkDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const { language: lang } = useLanguage();
  const [project, setProject] = useState<ProjectData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const route = params?.route as string;

  useEffect(() => {
    if (!route) return;

    async function fetchProjectDetails() {
      try {
        setIsLoading(true);
        setError(null);
        const apiBaseUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
        const res = await fetch(`${apiBaseUrl}/api/works/${route}`);
        
        if (!res.ok) {
          if (res.status === 404) {
            throw new Error(lang === "ar" ? "المشروع غير موجود" : "Project not found");
          }
          throw new Error(lang === "ar" ? "فشل جلب تفاصيل المشروع" : "Failed to load project details");
        }
        
        const json = await res.json();
        if (json.success && json.data) {
          setProject(json.data);
        } else {
          throw new Error(json.error || (lang === "ar" ? "حدث خطأ غير معروف" : "An unknown error occurred"));
        }
      } catch (err: any) {
        console.error("Error fetching project details:", err);
        setError(err.message || "An error occurred");
      } finally {
        setIsLoading(false);
      }
    }

    fetchProjectDetails();
  }, [route, lang]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-black flex flex-col items-center justify-center relative overflow-hidden">
        <div className="relative w-40 h-40 flex items-center justify-center">
          {/* Animated glowing gradient ring */}
          <div
            className="absolute w-full h-full rounded-full animate-spin-slow 
            bg-[conic-gradient(from_0deg,_#040150,_#5A189A,_#000,_#040150)] 
            opacity-90 shadow-[0_0_40px_10px_rgba(90,24,154,0.4)]"
          />

          {/* Inner circle with gradient background */}
          <div
            className="absolute w-36 h-36 rounded-full 
            bg-[linear-gradient(135deg,#040150_0%,#5A189A_50%,#000_100%)] 
            flex items-center justify-center 
            shadow-[0_0_60px_10px_rgba(164,62,249,0.3)]"
          >
            <div className="w-16 h-16 rounded-full border-t-2 border-r-2 border-[#A43EF9] animate-spin" />
          </div>
        </div>

        {/* Subtle loading bar */}
        <div className="absolute bottom-1/3 w-full flex justify-center">
          <div
            className="w-32 h-2 rounded-full 
            bg-gradient-to-r from-[#A43EF9] via-[#5A189A] to-[#E1AAFF] 
            animate-pulse shadow-[0_0_20px_#5A189A]"
          />
        </div>
      </div>
    );
  }

  if (error || !project) {
    return (
      <div className="min-h-screen bg-black flex flex-col items-center justify-center text-center p-6 text-white font-poppins">
        <div className="p-8 rounded-2xl bg-white/5 border border-white/10 max-w-md shadow-2xl backdrop-blur-md">
          <div className="w-16 h-16 bg-red-500/20 border border-red-500/30 rounded-full flex items-center justify-center mx-auto mb-6">
            <svg className="w-8 h-8 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"></path>
            </svg>
          </div>
          <h2 className="text-2xl font-bold mb-3">
            {lang === "ar" ? "عذراً، حدث خطأ ما" : "Oops! Something went wrong"}
          </h2>
          <p className="text-white/60 mb-6 text-sm leading-relaxed">
            {error || (lang === "ar" ? "لم نتمكن من العثور على هذا المشروع." : "We couldn't find the requested project details.")}
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <button
              onClick={() => window.location.reload()}
              className="px-6 py-2.5 bg-white/10 hover:bg-white/20 border border-white/15 rounded-xl text-sm font-semibold transition-colors cursor-pointer"
            >
              {lang === "ar" ? "إعادة المحاولة" : "Try Again"}
            </button>
            <button
              onClick={() => router.push("/works")}
              className="px-6 py-2.5 bg-[#A43EF9] hover:bg-[#A43EF9]/90 rounded-xl text-sm font-semibold transition-colors cursor-pointer shadow-lg shadow-[#A43EF9]/20"
            >
              {lang === "ar" ? "العودة للأعمال" : "Back to Works"}
            </button>
          </div>
        </div>
      </div>
    );
  }

  const { details } = project;

  return (
    <div className="h-auto bg-background text-foreground" dir={lang === "ar" ? "rtl" : "ltr"}>
      {/* Banner Component */}
      <WorkDetailBanner 
        title={details.banner.title[lang] || details.banner.title.en} 
        description={details.banner.description[lang] || details.banner.description.en} 
      />
      
      {/* Detail Info Component */}
      <WorkDetailInfo
        clientTitle={details.info.clientTitle[lang] || details.info.clientTitle.en}
        clientDescription={details.info.clientDescription[lang] || details.info.clientDescription.en}
        requirementTitle={details.info.requirementTitle[lang] || details.info.requirementTitle.en}
        requirementDescription={details.info.requirementDescription[lang] || details.info.requirementDescription.en}
      />
      
      {/* Challenges Component */}
      {details.challenges && details.challenges.length > 0 && (
        <ChallengesSection
          challenges={details.challenges.map((c) => ({ 
            title: c.title[lang] || c.title.en, 
            description: c.description[lang] || c.description.en 
          }))}
          description={details.challengesDescription[lang] || details.challengesDescription.en}
        />
      )}
      
      {/* Gallery Component */}
      <WorkDetailGallery />
      
      {/* Featured Projects Component */}
      {details.featuredProjects && details.featuredProjects.length > 0 && (
        <WorkDetailFeaturedProjects
          projects={details.featuredProjects.map((p) => ({
            image: p.image,
            link: p.link,
            delay: p.delay,
            title: p.title[lang] || p.title.en,
            description: p.description[lang] || p.description.en
          }))}
          heading={details.featuredProjectsHeading[lang] || details.featuredProjectsHeading.en}
        />
      )}
    </div>
  );
}
