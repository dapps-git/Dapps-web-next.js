"use client"

import { useState, useEffect, useRef } from "react"
import { useLanguage } from "@/contexts/LanguageContext"
import { WorkProject, categorySections } from "@/app/works/worksData";

// Define project categories

type Category = "all" | "website" | "app" | "branding" | "social"

export default function WorkMain() {
  const { language } = useLanguage();
  // State to track active category
  const [activeCategory, setActiveCategory] = useState<Category>("all")
  // Removed local isLoading state, rely on global loading
  // Pagination state
  const [currentPage, setCurrentPage] = useState(1)
  const [itemsPerPage, setItemsPerPage] = useState(9)
  const sectionRef = useRef<HTMLDivElement>(null);

  // Handle RTL support for this component
  useEffect(() => {
    const contentContainer = document.querySelector('.work-content');
    if (contentContainer) {
      contentContainer.setAttribute('dir', language === 'ar' ? 'rtl' : 'ltr');
    }
  }, [language]);



  // Add useEffect to handle initial category from URL and history state
  useEffect(() => {
    const searchParams = new URLSearchParams(window.location.search);
    const categoryParam = searchParams.get('category') as Category;

    // Check URL parameters first
    if (categoryParam) {
      setActiveCategory(categoryParam);
      // Store in history state
      window.history.replaceState({ category: categoryParam }, '');
    } else {
      // If no URL param, check history state
      const historyState = window.history.state;
      if (historyState?.category) {
        setActiveCategory(historyState.category);
      } else {
        setActiveCategory('all'); // Default to 'all' if nothing is set
      }
    }
  }, []);

  // Responsive items per page
  useEffect(() => {
    function updateItemsPerPage() {
      if (window.innerWidth < 640) {
        setItemsPerPage(6)
      } else {
        setItemsPerPage(9)
      }
    }
    updateItemsPerPage()
    window.addEventListener('resize', updateItemsPerPage)
    return () => window.removeEventListener('resize', updateItemsPerPage)
  }, [])

  // Reset page when category changes
  useEffect(() => {
    setCurrentPage(1)
  }, [activeCategory])

  // Scroll to top of section when currentPage changes
  useEffect(() => {
    if (sectionRef.current) {
      sectionRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [currentPage]);

  const handleCategoryChange = (category: Category) => {
    setActiveCategory(category);
    // Update history state when category changes
    window.history.replaceState({ category }, '');
  };



  // Inner detail pages removed — works are display-only

  const [allProjects, setAllProjects] = useState<WorkProject[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    async function fetchWorks() {
      try {
        const apiBaseUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
        const res = await fetch(`${apiBaseUrl}/api/works`);
        if (!res.ok) {
          throw new Error(`Failed to fetch works (HTTP ${res.status})`);
        }
        const json = await res.json();

        if (json.success) {
          const mapped: WorkProject[] = json.data.map(
            (w: {
              _id: string;
              title: string;
              titleAr?: string;
              description: string;
              descriptionAr?: string;
              image: string;
              category: string;
              route: string;
            }) => ({
              id: w._id,
              title: w.title,
              titleAr: w.titleAr,
              description: w.description,
              descriptionAr: w.descriptionAr,
              image: w.image,
              category: w.category,
              route: w.route,
            })
          );

          setAllProjects(mapped);
        } else {
          throw new Error(json.error || "Failed to load projects");
        }

      } catch (err: unknown) {
        console.error("Error fetching works:", err);

        setError(
          err instanceof Error
            ? err.message
            : "An error occurred while fetching projects"
        );
      } finally {
        setIsLoading(false);
      }
    }
    fetchWorks();
  }, []);

  // Filter projects by active category
  const filteredProjects = activeCategory === 'all'
    ? allProjects
    : allProjects.filter((project) => project.category === activeCategory)

  // Pagination logic
  const totalPages = Math.ceil(filteredProjects.length / itemsPerPage)
  const paginatedProjects = filteredProjects.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  )

  // Category labels and counts
  const categories = [
    { id: "all", label: categorySections.all[language === "ar" ? "ar" : "en"].title, count: allProjects.length },
    { id: "website", label: categorySections.website[language === "ar" ? "ar" : "en"].title, count: allProjects.filter((p) => p.category === "website").length },
    { id: "app", label: categorySections.app[language === "ar" ? "ar" : "en"].title, count: allProjects.filter((p) => p.category === "app").length },
    { id: "branding", label: categorySections.branding[language === "ar" ? "ar" : "en"].title, count: allProjects.filter((p) => p.category === "branding").length },
    { id: "social", label: categorySections.social[language === "ar" ? "ar" : "en"].title, count: allProjects.filter((p) => p.category === "social").length },
  ];

  // Helper for pagination range with ellipsis
  function getPaginationRange(current: number, total: number): (number | string)[] {
    const delta = 2;
    const range: (number | string)[] = [];
    for (let i = Math.max(1, current - delta); i <= Math.min(total, current + delta); i++) {
      range.push(i);
    }
    // Check first element for ellipsis logic
    if (typeof range[0] === 'number' && (range[0] as number) > 2) {
      range.unshift('...');
      range.unshift(1);
    } else if (typeof range[0] === 'number' && (range[0] as number) === 2) {
      range.unshift(1);
    }
    // Check last element for ellipsis logic
    if (typeof range[range.length - 1] === 'number' && (range[range.length - 1] as number) < total - 1) {
      range.push('...');
      range.push(total);
    } else if (typeof range[range.length - 1] === 'number' && (range[range.length - 1] as number) === total - 1) {
      range.push(total);
    }
    return range;
  }

  return (
    <main ref={sectionRef} className={`container mx-auto px-4 py-10 md:py-20 w-full h-auto md:px-16 lg:px-32 font-poppins work-content ${language === 'ar' ? 'text-right' : ''}`}>
      {/* Navigation - Responsive with horizontal scrolling on mobile */}
      <nav className="w-full mb-6 md:mb-12">
        <div className="flex flex-wrap  justify-center gap-3 md:gap-3">
          {categories.map((category) => (
            <button
              key={category.id}
              onClick={() => handleCategoryChange(category.id as Category)}
              className={`px-3 md:px-7 py-2 md:py-3 cursor-pointer rounded-[8px] text-[12px] md:text-sm whitespace-nowrap border border-gray-300 transition-colors ${activeCategory === category.id ? "bg-[#000539] text-white" : "text-[#000539] hover:bg-gray-100"
                }`}
            >
              {category.label}
            </button>
          ))}
        </div>
      </nav>

      {/* Section Title and Description */}
      <div className="mb-8 md:mb-14">
        <h1 className="text-[25px] md:text-[48px] font-medium inline-flex items-start">
          {categorySections[activeCategory][language === "ar" ? "ar" : "en"].title}
        </h1>
        <p className="mt-2 text-base md:text-lg text-gray-600">
          {categorySections[activeCategory][language === "ar" ? "ar" : "en"].description}
        </p>
      </div>

      {/* Projects Grid - 4 per row mobile, 6 per row desktop */}
      <div className="grid grid-cols-4 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 gap-2 md:gap-3">
        {isLoading ? (
          Array.from({ length: 6 }).map((_, i) => (
            <div key={`skeleton-${i}`} className="bg-gray-200 rounded-[6px] animate-pulse h-[80px] md:h-[110px] w-full"></div>
          ))
        ) : error ? (
          <div className="col-span-full py-10 text-center">
            <p className="text-red-500 font-medium">{error}</p>
            <button
              onClick={() => window.location.reload()}
              className="mt-4 px-6 py-2 bg-[#000539] text-white rounded-lg hover:bg-[#000539]/90 text-sm font-medium transition-colors"
            >
              Retry Loading
            </button>
          </div>
        ) : paginatedProjects.length === 0 ? (
          <div className="col-span-full py-16 text-center text-gray-500 font-light">
            No projects found in this category.
          </div>
        ) : (
          paginatedProjects.map((project) => (
            <div
              key={project.id}
              className="project-card overflow-hidden rounded-[6px] border border-gray-100 shadow-sm transition-shadow hover:shadow-md"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={project.image || "/placeholder.svg"}
                alt={project.title}
                className="w-full h-[80px] md:h-[110px] lg:h-[130px] object-cover transition-transform duration-300 hover:scale-105"
                loading="lazy"
                onError={(e) => { (e.target as HTMLImageElement).src = "/placeholder.svg"; }}
              />
            </div>
          ))
        )}
      </div>

      {/* Pagination Controls */}
      {totalPages > 1 && (
        <div className="flex justify-center items-center mt-8">
          <div className="flex items-center gap-2 px-4 py-3 rounded-2xl bg-white ">
            <button
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className={`flex items-center gap-1 px-2 py-1 text-sm rounded transition-colors ${currentPage === 1 ? 'text-gray-300 cursor-not-allowed' : 'text-[#120E43] hover:bg-[#000000]'}`}
            >
              <span className="text-lg">&#60;</span>
            </button>
            {getPaginationRange(currentPage, totalPages).map((page, idx) =>
              typeof page === 'number' ? (
                <button
                  key={page}
                  onClick={() => setCurrentPage(page)}
                  className={`w-8 h-8 flex items-center justify-center rounded-lg text-base font-medium transition-colors ${currentPage === page
                    ? 'bg-[#000000] text-white shadow'
                    : 'bg-indigo-50 text-[#120E43] hover:bg-indigo-100'
                    }`}
                  style={{ minWidth: 32 }}
                >
                  {page}
                </button>
              ) : (
                <span key={"ellipsis-" + idx} className="px-2 text-gray-400 select-none">...</span>
              )
            )}
            <button
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
              className={`flex items-center gap-1 px-2 py-1 text-sm rounded transition-colors ${currentPage === totalPages ? 'text-gray-300 cursor-not-allowed' : 'text-indigo-600 hover:bg-indigo-50'}`}
            >
              <span className="text-lg">&#62;</span>
            </button>
          </div>
        </div>
      )}
    </main>
  )
}
