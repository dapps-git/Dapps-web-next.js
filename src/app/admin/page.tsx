"use client";

import React, { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import {
  Briefcase,
  LayoutDashboard,
  FolderOpen,
  Plus,
  LogOut,
  RefreshCw,
  Edit2,
  Trash2,
  Globe,
  Upload,
  User,
  PlusCircle,
  X,
  FileText,
  Eye,
  CheckCircle2,
  AlertCircle,
  ChevronRight,
  Sparkles,
  Link as LinkIcon
} from "lucide-react";

interface TranslationResponse {
  success: boolean;
  text?: string;
  error?: string;
}

interface Challenge {
  title: { en: string; ar: string };
  description: { en: string; ar: string };
}

interface Work {
  _id?: string;
  title: string;
  titleAr: string;
  description: string;
  descriptionAr: string;
  category: string;
  route: string;
  image: string;
  details?: {
    banner?: {
      title?: { en: string; ar: string };
      description?: { en: string; ar: string };
    };
    info?: {
      clientTitle?: { en: string; ar: string };
      clientDescription?: { en: string; ar: string };
      requirementTitle?: { en: string; ar: string };
      requirementDescription?: { en: string; ar: string };
    };
    challengesDescription?: { en: string; ar: string };
    challenges?: Challenge[];
    gallery?: {
      captions?: Array<{ en: string; ar: string }>;
    };
  };
}

export default function AdminDashboard() {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);

  // States
  const [token, setToken] = useState<string | null>(null);
  const [adminName, setAdminName] = useState("Admin");
  const [activeTab, setActiveTab] = useState<"overview" | "works" | "add">("overview");
  
  // Works States
  const [works, setWorks] = useState<Work[]>([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({ total: 0, website: 0, app: 0, branding: 0, social: 0 });
  const [categoryFilter, setCategoryFilter] = useState("all");
  
  // Form States
  const [editingWorkRoute, setEditingWorkRoute] = useState<string | null>(null);
  const [formError, setFormError] = useState("");
  const [formSuccess, setFormSuccess] = useState("");
  const [saving, setSaving] = useState(false);
  const [translatingField, setTranslatingField] = useState<string | null>(null);

  // Dynamic Image State
  const [imagePreview, setImagePreview] = useState<string | null>(null);

  // Form Fields
  const [title, setTitle] = useState("");
  const [titleAr, setTitleAr] = useState("");
  const [description, setDescription] = useState("");
  const [descriptionAr, setDescriptionAr] = useState("");
  const [category, setCategory] = useState("website");
  const [route, setRoute] = useState("");
  const [image, setImage] = useState("");

  // Banner details
  const [bannerTitleEn, setBannerTitleEn] = useState("");
  const [bannerTitleAr, setBannerTitleAr] = useState("");
  const [bannerDescEn, setBannerDescEn] = useState("");
  const [bannerDescAr, setBannerDescAr] = useState("");

  // Client & Requirement Info
  const [clientDescEn, setClientDescEn] = useState("");
  const [clientDescAr, setClientDescAr] = useState("");
  const [reqDescEn, setReqDescEn] = useState("");
  const [reqDescAr, setReqDescAr] = useState("");

  // Challenges
  const [challenges, setChallenges] = useState<Challenge[]>([]);

  // Delete modal state
  const [deleteWork, setDeleteWork] = useState<Work | null>(null);
  const [deleting, setDeleting] = useState(false);

  // Toasts
  const [toasts, setToasts] = useState<Array<{ id: number; message: string; type: "success" | "error" | "info" }>>([]);

  const addToast = (message: string, type: "success" | "error" | "info" = "info") => {
    const id = Date.now();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  };

  // Auth check
  useEffect(() => {
    const storedToken = localStorage.getItem("adminToken");
    const storedName = localStorage.getItem("adminName");
    if (!storedToken) {
      router.push("/admin/login");
      return;
    }
    setToken(storedToken);
    if (storedName) setAdminName(storedName);

    // Verify auth
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
    fetch(`${apiUrl}/api/auth/verify`, {
      headers: { Authorization: `Bearer ${storedToken}` },
    })
      .then((res) => {
        if (!res.ok) {
          localStorage.removeItem("adminToken");
          router.push("/admin/login");
        }
      })
      .catch(() => {
        localStorage.removeItem("adminToken");
        router.push("/admin/login");
      });
  }, [router]);

  // Load Data
  const loadWorks = async () => {
    if (!token) return;
    setLoading(true);
    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
      const res = await fetch(`${apiUrl}/api/works`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (data.success) {
        const list = data.data || [];
        setWorks(list);
        
        // Calculate Stats
        const statsObj = {
          total: list.length,
          website: list.filter((w: Work) => w.category === "website").length,
          app: list.filter((w: Work) => w.category === "app").length,
          branding: list.filter((w: Work) => w.category === "branding").length,
          social: list.filter((w: Work) => w.category === "social" || w.category === "social-media").length,
        };
        setStats(statsObj);
      } else {
        addToast("Failed to load portfolio works", "error");
      }
    } catch (err) {
      addToast("Failed to connect to backend API", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token) {
      loadWorks();
    }
  }, [token]);

  // Translate to Arabic Automatically
  const handleAutoTranslate = async (sourceText: string, fieldId: string, setTranslation: (val: string) => void) => {
    if (!sourceText) {
      addToast("Please enter English text first before translating", "info");
      return;
    }
    setTranslatingField(fieldId);
    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
      const res = await fetch(`${apiUrl}/api/works/translate`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ text: sourceText }),
      });
      const data: TranslationResponse = await res.json();
      if (data.success && data.text) {
        setTranslation(data.text);
        addToast("Translated to Arabic successfully!", "success");
      } else {
        addToast(data.error || "Translation failed", "error");
      }
    } catch (err) {
      addToast("Failed to translate: API unreachable", "error");
    } finally {
      setTranslatingField(null);
    }
  };

  // File Upload to Base64
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      addToast("Please choose an image file (PNG, JPG, WEBP)", "error");
      return;
    }

    if (file.size > 8 * 1024 * 1024) {
      addToast("Image size should be less than 8MB", "error");
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      const base64String = reader.result as string;
      setImage(base64String);
      setImagePreview(base64String);
      addToast("Image loaded successfully!", "success");
    };
    reader.readAsDataURL(file);
  };

  // Submit Work Form
  const handleSubmitWork = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !description || !image || !category || !route) {
      setFormError("All starred (*) fields are required.");
      return;
    }

    setSaving(true);
    setFormError("");
    setFormSuccess("");

    const formattedRoute = route.trim().toLowerCase().replace(/\s+/g, "-");

    const payload = {
      title,
      titleAr: titleAr || title,
      description,
      descriptionAr: descriptionAr || description,
      category,
      route: formattedRoute,
      image,
      details: {
        banner: {
          title: { en: bannerTitleEn || title, ar: bannerTitleAr || titleAr || title },
          description: { en: bannerDescEn || description, ar: bannerDescAr || descriptionAr || description },
        },
        info: {
          clientTitle: { en: "Client", ar: "العميل" },
          clientDescription: { en: clientDescEn || "Client portfolio project.", ar: clientDescAr || "مشروع العميل." },
          requirementTitle: { en: "Requirement", ar: "المتطلبات" },
          requirementDescription: { en: reqDescEn || "Full service details.", ar: reqDescAr || "تفاصيل الخدمة." },
        },
        challengesDescription: { en: "Main Challenges", ar: "التحديات الرئيسية" },
        challenges,
        gallery: {
          captions: [{ en: `${title} Gallery`, ar: `معرض ${titleAr || title}` }],
        },
      },
    };

    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
      const isEdit = !!editingWorkRoute;
      const url = isEdit ? `${apiUrl}/api/works/${editingWorkRoute}` : `${apiUrl}/api/works`;
      const method = isEdit ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (data.success) {
        addToast(isEdit ? "Work updated successfully!" : "Work added successfully!", "success");
        setFormSuccess(isEdit ? "Project updated successfully!" : "Project added successfully!");
        
        // Reset and redirect
        resetForm();
        setActiveTab("works");
        loadWorks();
      } else {
        setFormError(data.error || "Failed to save portfolio work.");
      }
    } catch (err) {
      setFormError("API connection error. Make sure your server is running.");
    } finally {
      setSaving(false);
    }
  };

  // Edit Work Trigger
  const handleEditWork = (w: Work) => {
    setEditingWorkRoute(w.route);
    setTitle(w.title);
    setTitleAr(w.titleAr || "");
    setDescription(w.description);
    setDescriptionAr(w.descriptionAr || "");
    setCategory(w.category);
    setRoute(w.route);
    setImage(w.image);
    setImagePreview(w.image);

    setBannerTitleEn(w.details?.banner?.title?.en || "");
    setBannerTitleAr(w.details?.banner?.title?.ar || "");
    setBannerDescEn(w.details?.banner?.description?.en || "");
    setBannerDescAr(w.details?.banner?.description?.ar || "");

    setClientDescEn(w.details?.info?.clientDescription?.en || "");
    setClientDescAr(w.details?.info?.clientDescription?.ar || "");
    setReqDescEn(w.details?.info?.requirementDescription?.en || "");
    setReqDescAr(w.details?.info?.requirementDescription?.ar || "");

    setChallenges(w.details?.challenges || []);
    
    setActiveTab("add");
  };

  // Delete Work Operation
  const handleDeleteConfirm = async () => {
    if (!deleteWork) return;
    setDeleting(true);
    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
      const res = await fetch(`${apiUrl}/api/works/${deleteWork.route}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (data.success) {
        addToast("Work deleted successfully!", "success");
        setDeleteWork(null);
        loadWorks();
      } else {
        addToast(data.error || "Failed to delete work", "error");
      }
    } catch (err) {
      addToast("Failed to delete: API error", "error");
    } finally {
      setDeleting(false);
    }
  };

  // Reset Form state
  const resetForm = () => {
    setEditingWorkRoute(null);
    setTitle("");
    setTitleAr("");
    setDescription("");
    setDescriptionAr("");
    setCategory("website");
    setRoute("");
    setImage("");
    setImagePreview(null);
    setBannerTitleEn("");
    setBannerTitleAr("");
    setBannerDescEn("");
    setBannerDescAr("");
    setClientDescEn("");
    setClientDescAr("");
    setReqDescEn("");
    setReqDescAr("");
    setChallenges([]);
    setFormError("");
    setFormSuccess("");
  };

  // Challenges CRUD
  const addChallenge = () => {
    setChallenges((prev) => [...prev, { title: { en: "", ar: "" }, description: { en: "", ar: "" } }]);
  };

  const removeChallenge = (index: number) => {
    setChallenges((prev) => prev.filter((_, i) => i !== index));
  };

  const handleChallengeChange = (index: number, lang: "en" | "ar", field: "title" | "description", val: string) => {
    setChallenges((prev) => {
      const copy = [...prev];
      if (field === "title") {
        copy[index].title[lang] = val;
      } else {
        copy[index].description[lang] = val;
      }
      return copy;
    });
  };

  // Logout
  const handleLogout = () => {
    localStorage.removeItem("adminToken");
    localStorage.removeItem("adminName");
    addToast("Logged out successfully", "info");
    router.push("/admin/login");
  };

  const filteredWorks = works.filter((w) => {
    if (categoryFilter === "all") return true;
    return w.category === categoryFilter;
  });

  return (
    <div className="relative min-h-screen bg-[#07070a] text-slate-100 font-sans flex overflow-hidden">
      {/* Glow effects */}
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-purple-900/10 rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-indigo-900/10 rounded-full blur-[140px] pointer-events-none" />

      {/* Toast Notification Stack */}
      <div className="fixed top-6 right-6 z-[999] flex flex-col gap-3 pointer-events-none max-w-sm">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`pointer-events-auto flex items-center gap-3 py-3 px-5 rounded-2xl border backdrop-blur-xl shadow-2xl transition-all duration-300 animate-slide-in ${
              toast.type === "success"
                ? "bg-emerald-950/20 border-emerald-500/20 text-emerald-400"
                : toast.type === "error"
                ? "bg-red-950/20 border-red-500/20 text-red-400"
                : "bg-slate-900/80 border-white/5 text-slate-300"
            }`}
          >
            {toast.type === "success" ? (
              <CheckCircle2 size={16} />
            ) : toast.type === "error" ? (
              <AlertCircle size={16} />
            ) : (
              <Sparkles size={16} />
            )}
            <span className="text-xs font-semibold">{toast.message}</span>
          </div>
        ))}
      </div>

      {/* ─── Sidebar Navigation ─── */}
      <aside className="w-[260px] bg-[#0c0c14]/90 border-r border-white/[0.05] flex flex-col flex-shrink-0 relative z-40 backdrop-blur-2xl">
        {/* Sidebar Brand Header */}
        <div className="py-7 px-6 border-b border-white/[0.05] flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-purple-800 to-purple-500 flex items-center justify-center font-bold text-white shadow-lg shadow-purple-900/30">
            D
          </div>
          <div className="flex flex-col">
            <span className="text-sm font-bold tracking-wide">Dapps Admin</span>
            <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Control Panel</span>
          </div>
        </div>

        {/* Navigation items */}
        <nav className="flex-1 py-6 px-4 flex flex-col gap-1 overflow-y-auto">
          <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider px-3 mb-2 block">
            Dashboard Options
          </span>
          <button
            onClick={() => { setActiveTab("overview"); resetForm(); }}
            className={`w-full flex items-center gap-3 py-3 px-4 rounded-xl text-xs font-semibold tracking-wide transition-all duration-200 cursor-pointer ${
              activeTab === "overview"
                ? "bg-purple-950/30 border border-purple-500/20 text-purple-400 font-bold"
                : "text-slate-400 hover:bg-white/[0.03] hover:text-slate-200 border border-transparent"
            }`}
          >
            <LayoutDashboard size={15} />
            Overview
          </button>
          <button
            onClick={() => { setActiveTab("works"); resetForm(); }}
            className={`w-full flex items-center gap-3 py-3 px-4 rounded-xl text-xs font-semibold tracking-wide transition-all duration-200 cursor-pointer ${
              activeTab === "works"
                ? "bg-purple-950/30 border border-purple-500/20 text-purple-400 font-bold"
                : "text-slate-400 hover:bg-white/[0.03] hover:text-slate-200 border border-transparent"
            }`}
          >
            <FolderOpen size={15} />
            Manage Works
          </button>
          <button
            onClick={() => { setActiveTab("add"); resetForm(); }}
            className={`w-full flex items-center gap-3 py-3 px-4 rounded-xl text-xs font-semibold tracking-wide transition-all duration-200 cursor-pointer ${
              activeTab === "add"
                ? "bg-purple-950/30 border border-purple-500/20 text-purple-400 font-bold"
                : "text-slate-400 hover:bg-white/[0.03] hover:text-slate-200 border border-transparent"
            }`}
          >
            <Plus size={15} />
            {editingWorkRoute ? "Edit Work" : "Add New Work"}
          </button>
        </nav>

        {/* Sidebar Footer badge */}
        <div className="p-4 border-t border-white/[0.05] flex flex-col gap-3">
          <div className="flex items-center gap-3 p-3 bg-white/[0.02] border border-white/[0.04] rounded-2xl">
            <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-indigo-800 to-indigo-500 flex items-center justify-center font-bold text-xs">
              {adminName[0].toUpperCase()}
            </div>
            <div className="flex flex-col">
              <span className="text-xs font-semibold text-slate-200">{adminName}</span>
              <span className="text-[10px] text-slate-500 font-medium">Administrator</span>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 py-2.5 px-4 bg-red-500/10 hover:bg-red-500/15 border border-red-500/20 hover:border-red-500/30 rounded-xl text-xs font-bold text-red-400 transition-all duration-200 cursor-pointer"
          >
            <LogOut size={13} />
            Sign Out
          </button>
        </div>
      </aside>

      {/* ─── Main Content Wrapper ─── */}
      <main className="flex-1 flex flex-col overflow-y-auto min-h-screen relative z-10">
        
        {/* Topbar */}
        <header className="py-5 px-8 bg-[#07070a]/40 border-b border-white/[0.05] backdrop-blur-md flex items-center justify-between sticky top-0 z-30">
          <div>
            <h2 className="text-base font-bold tracking-tight text-white capitalize">
              {activeTab === "overview" && "Dashboard Overview"}
              {activeTab === "works" && "All Portfolio Works"}
              {activeTab === "add" && (editingWorkRoute ? "Edit Portfolio Project" : "Add Dynamic Portfolio Project")}
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              {activeTab === "overview" && "Visual summary and latest works."}
              {activeTab === "works" && "View, edit, search or delete dynamic items."}
              {activeTab === "add" && "Complete project details, banners, and requirements below."}
            </p>
          </div>
          <button
            onClick={loadWorks}
            disabled={loading}
            className="p-2 bg-white/[0.03] hover:bg-white/[0.06] border border-white/[0.05] rounded-xl text-slate-400 hover:text-slate-100 cursor-pointer disabled:opacity-50 transition-all duration-200"
          >
            <RefreshCw size={15} className={loading ? "animate-spin" : ""} />
          </button>
        </header>

        {/* Page Inner Content Container */}
        <div className="p-8 flex-1 max-w-6xl w-full mx-auto">
          
          {/* ───────────────── Tab 1: Overview ───────────────── */}
          {activeTab === "overview" && (
            <div className="flex flex-col gap-8 animate-fade-in">
              
              {/* Premium Stat cards */}
              <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
                {[
                  { label: "Total Projects", val: stats.total, color: "from-purple-800 to-purple-600" },
                  { label: "Websites", val: stats.website, color: "from-blue-800 to-blue-600" },
                  { label: "Apps", val: stats.app, color: "from-emerald-800 to-emerald-600" },
                  { label: "Branding", val: stats.branding, color: "from-amber-800 to-amber-600" },
                  { label: "Social Media", val: stats.social, color: "from-rose-800 to-rose-600" }
                ].map((s, idx) => (
                  <div 
                    key={idx}
                    className="relative overflow-hidden backdrop-blur-xl bg-white/[0.02] border border-white/[0.05] rounded-2xl p-5 flex flex-col gap-2"
                  >
                    <div className={`absolute top-0 right-0 w-16 h-16 bg-gradient-to-tr ${s.color} opacity-20 filter blur-xl rounded-full`} />
                    <span className="text-[10px] font-bold text-slate-500 tracking-wider uppercase">{s.label}</span>
                    <span className="text-3xl font-extrabold text-white leading-none mt-1">{s.val}</span>
                  </div>
                ))}
              </div>

              {/* Informative Dashboard header banner */}
              <div className="backdrop-blur-xl bg-gradient-to-r from-purple-900/10 to-indigo-900/10 border border-purple-500/10 rounded-2xl p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div className="flex flex-col gap-1">
                  <h3 className="text-sm font-bold text-purple-300 flex items-center gap-2">
                    <Sparkles size={14} className="animate-pulse" />
                    Dynamic Portfolio Operations Enabled
                  </h3>
                  <p className="text-xs text-slate-400">
                    You can add, edit, or delete any work dynamically. The changes automatically reflect in real-time on your frontend website layout!
                  </p>
                </div>
                <button
                  onClick={() => { resetForm(); setActiveTab("add"); }}
                  className="flex-shrink-0 flex items-center gap-2 py-2.5 px-5 bg-gradient-to-r from-purple-800 to-purple-600 hover:from-purple-700 hover:to-purple-500 text-xs font-bold rounded-xl text-white shadow-lg cursor-pointer transition-all duration-200"
                >
                  <Plus size={14} />
                  Add New Work
                </button>
              </div>

              {/* Recent projects preview */}
              <div className="flex flex-col gap-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-white">Recent Projects</h3>
                  <button onClick={() => setActiveTab("works")} className="text-xs text-purple-400 hover:text-purple-300 font-bold flex items-center gap-1">
                    Manage All
                    <ChevronRight size={13} />
                  </button>
                </div>

                <div className="backdrop-blur-xl bg-white/[0.02] border border-white/[0.05] rounded-2xl overflow-hidden">
                  <table className="w-full border-collapse">
                    <thead>
                      <tr className="bg-white/[0.01] border-b border-white/[0.05] text-left">
                        <th className="py-4 px-5 text-[10px] text-slate-400 font-bold uppercase tracking-wider">Thumbnail</th>
                        <th className="py-4 px-5 text-[10px] text-slate-400 font-bold uppercase tracking-wider">Title</th>
                        <th className="py-4 px-5 text-[10px] text-slate-400 font-bold uppercase tracking-wider">Category</th>
                        <th className="py-4 px-5 text-[10px] text-slate-400 font-bold uppercase tracking-wider">Route Slug</th>
                        <th className="py-4 px-5 text-[10px] text-slate-400 font-bold uppercase tracking-wider text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {loading ? (
                        <tr>
                          <td colSpan={5} className="py-12 text-center text-xs text-slate-500">
                            <div className="flex items-center justify-center gap-2">
                              <RefreshCw size={14} className="animate-spin text-purple-500" />
                              Fetching from API...
                            </div>
                          </td>
                        </tr>
                      ) : works.length === 0 ? (
                        <tr>
                          <td colSpan={5} className="py-16 text-center text-xs text-slate-500">
                            No portfolio works exist in the database. Click &quot;Add New Work&quot; to begin!
                          </td>
                        </tr>
                      ) : (
                        works.slice(0, 5).map((w) => (
                          <tr key={w.route} className="border-b border-white/[0.03] hover:bg-white/[0.01] transition-all duration-150">
                            <td className="py-4 px-5">
                              <img
                                src={w.image}
                                alt={w.title}
                                className="w-11 h-8 rounded-lg object-cover border border-white/5"
                                onError={(e) => {
                                  (e.target as HTMLImageElement).src = "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=150&q=80";
                                }}
                              />
                            </td>
                            <td className="py-4 px-5">
                              <span className="text-xs font-bold text-white block">{w.title}</span>
                              {w.titleAr && <span className="text-[10px] text-slate-500 block" dir="rtl">{w.titleAr}</span>}
                            </td>
                            <td className="py-4 px-5">
                              <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full uppercase ${
                                w.category === "website" ? "bg-blue-500/10 text-blue-400" :
                                w.category === "app" ? "bg-emerald-500/10 text-emerald-400" :
                                w.category === "branding" ? "bg-amber-500/10 text-amber-400" :
                                "bg-rose-500/10 text-rose-400"
                              }`}>
                                {w.category}
                              </span>
                            </td>
                            <td className="py-4 px-5 font-mono text-[11px] text-slate-400">/{w.route}</td>
                            <td className="py-4 px-5 text-right">
                              <div className="flex items-center justify-end gap-2">
                                <button
                                  onClick={() => handleEditWork(w)}
                                  className="p-1.5 hover:bg-white/[0.05] rounded-lg text-slate-400 hover:text-purple-400 cursor-pointer transition-all duration-150"
                                >
                                  <Edit2 size={13} />
                                </button>
                                <button
                                  onClick={() => setDeleteWork(w)}
                                  className="p-1.5 hover:bg-white/[0.05] rounded-lg text-slate-400 hover:text-red-400 cursor-pointer transition-all duration-150"
                                >
                                  <Trash2 size={13} />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* ───────────────── Tab 2: Manage Works ───────────────── */}
          {activeTab === "works" && (
            <div className="flex flex-col gap-6 animate-fade-in">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <span className="text-xs font-semibold text-slate-400">
                  {filteredWorks.length} project{filteredWorks.length !== 1 && "s"} found
                </span>
                
                {/* Category filters */}
                <div className="flex flex-wrap gap-2">
                  {["all", "website", "app", "branding", "social"].map((cat) => (
                    <button
                      key={cat}
                      onClick={() => setCategoryFilter(cat)}
                      className={`px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider border transition-all duration-200 cursor-pointer ${
                        categoryFilter === cat
                          ? "bg-purple-950/40 border-purple-500/30 text-purple-400 shadow-md"
                          : "bg-white/[0.02] border-white/5 text-slate-400 hover:text-slate-200 hover:bg-white/[0.04]"
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              {/* Grid or Table layout for works */}
              <div className="backdrop-blur-xl bg-white/[0.02] border border-white/[0.05] rounded-3xl overflow-hidden">
                <table className="w-full border-collapse">
                  <thead>
                    <tr className="bg-white/[0.01] border-b border-white/[0.05] text-left">
                      <th className="py-4 px-5 text-[10px] text-slate-400 font-bold uppercase tracking-wider">Thumbnail</th>
                      <th className="py-4 px-5 text-[10px] text-slate-400 font-bold uppercase tracking-wider">Title</th>
                      <th className="py-4 px-5 text-[10px] text-slate-400 font-bold uppercase tracking-wider">Category</th>
                      <th className="py-4 px-5 text-[10px] text-slate-400 font-bold uppercase tracking-wider">Route Slug</th>
                      <th className="py-4 px-5 text-[10px] text-slate-400 font-bold uppercase tracking-wider text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {loading ? (
                      <tr>
                        <td colSpan={5} className="py-12 text-center text-xs text-slate-500">
                          <div className="flex items-center justify-center gap-2">
                            <RefreshCw size={14} className="animate-spin text-purple-500" />
                            Fetching from API...
                          </div>
                        </td>
                      </tr>
                    ) : filteredWorks.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="py-16 text-center text-xs text-slate-500">
                          No portfolio works found matching this filter category.
                        </td>
                      </tr>
                    ) : (
                      filteredWorks.map((w) => (
                        <tr key={w.route} className="border-b border-white/[0.03] hover:bg-white/[0.01] transition-all duration-150">
                          <td className="py-4 px-5">
                            <img
                              src={w.image}
                              alt={w.title}
                              className="w-11 h-8 rounded-lg object-cover border border-white/5"
                              onError={(e) => {
                                (e.target as HTMLImageElement).src = "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=150&q=80";
                              }}
                            />
                          </td>
                          <td className="py-4 px-5">
                            <span className="text-xs font-bold text-white block">{w.title}</span>
                            {w.titleAr && <span className="text-[10px] text-slate-500 block" dir="rtl">{w.titleAr}</span>}
                          </td>
                          <td className="py-4 px-5">
                            <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full uppercase ${
                              w.category === "website" ? "bg-blue-500/10 text-blue-400" :
                              w.category === "app" ? "bg-emerald-500/10 text-emerald-400" :
                              w.category === "branding" ? "bg-amber-500/10 text-amber-400" :
                              "bg-rose-500/10 text-rose-400"
                            }`}>
                              {w.category}
                            </span>
                          </td>
                          <td className="py-4 px-5 font-mono text-[11px] text-slate-400">/{w.route}</td>
                          <td className="py-4 px-5 text-right">
                            <div className="flex items-center justify-end gap-2">
                              <button
                                onClick={() => handleEditWork(w)}
                                className="p-2 bg-white/[0.02] hover:bg-white/[0.06] border border-white/[0.05] rounded-xl text-slate-400 hover:text-purple-400 cursor-pointer transition-all duration-150"
                              >
                                <Edit2 size={13} />
                              </button>
                              <button
                                onClick={() => setDeleteWork(w)}
                                className="p-2 bg-white/[0.02] hover:bg-white/[0.06] border border-white/[0.05] rounded-xl text-slate-400 hover:text-red-400 cursor-pointer transition-all duration-150"
                              >
                                <Trash2 size={13} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ───────────────── Tab 3: Add / Edit Work ───────────────── */}
          {activeTab === "add" && (
            <div className="flex flex-col gap-6 animate-fade-in">
              
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-400">
                  {editingWorkRoute ? "Make dynamic modifications to this existing project." : "Setup a completely new project layout dynamically."}
                </span>
                <button
                  onClick={() => { resetForm(); setActiveTab("works"); }}
                  className="py-1.5 px-4 bg-white/[0.03] hover:bg-white/[0.06] border border-white/[0.05] rounded-xl text-xs font-bold text-slate-400 hover:text-slate-200 cursor-pointer transition-all duration-200"
                >
                  ← Back to List
                </button>
              </div>

              {formError && (
                <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-2xl text-xs text-red-400 font-semibold flex items-center gap-2">
                  <AlertCircle size={15} />
                  {formError}
                </div>
              )}

              {formSuccess && (
                <div className="p-4 bg-emerald-500/10 border border-emerald-500/20 rounded-2xl text-xs text-emerald-400 font-semibold flex items-center gap-2">
                  <CheckCircle2 size={15} />
                  {formSuccess}
                </div>
              )}

              <form onSubmit={handleSubmitWork} className="flex flex-col gap-8">
                
                {/* ── Section A: Basic Info ── */}
                <div className="backdrop-blur-xl bg-white/[0.02] border border-white/[0.05] rounded-3xl p-7 flex flex-col gap-6">
                  <span className="text-xs font-bold text-purple-400 tracking-wider uppercase border-b border-white/[0.05] pb-3 block">
                    1. Basic Portfolio Information
                  </span>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    
                    {/* Title (EN) */}
                    <div className="flex flex-col gap-2">
                      <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                        Project Title (English) *
                      </label>
                      <input
                        type="text"
                        required
                        value={title}
                        onChange={(e) => {
                          setTitle(e.target.value);
                          if (!editingWorkRoute) {
                            setRoute(e.target.value.toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, ""));
                          }
                        }}
                        placeholder="e.g. Spotify Clone"
                        className="w-full py-2.5 px-4 bg-white/[0.03] border border-white/[0.08] focus:border-purple-500 focus:bg-purple-950/5 focus:ring-1 focus:ring-purple-500/10 rounded-xl text-sm placeholder:text-slate-600 outline-none transition-all duration-200"
                      />
                    </div>

                    {/* Title (AR) */}
                    <div className="flex flex-col gap-2">
                      <div className="flex justify-between items-center">
                        <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                          Project Title (Arabic)
                        </label>
                        <button
                          type="button"
                          disabled={translatingField === "title"}
                          onClick={() => handleAutoTranslate(title, "title", setTitleAr)}
                          className="text-[10px] text-purple-400 hover:text-purple-300 font-bold flex items-center gap-1 cursor-pointer disabled:opacity-50"
                        >
                          <Sparkles size={11} className={translatingField === "title" ? "animate-spin text-purple-500" : ""} />
                          {translatingField === "title" ? "Translating..." : "Auto Translate"}
                        </button>
                      </div>
                      <input
                        type="text"
                        value={titleAr}
                        onChange={(e) => setTitleAr(e.target.value)}
                        placeholder="العنوان بالعربية"
                        dir="rtl"
                        className="w-full py-2.5 px-4 bg-white/[0.03] border border-white/[0.08] focus:border-purple-500 focus:bg-purple-950/5 rounded-xl text-sm placeholder:text-slate-600 outline-none transition-all duration-200 text-right"
                      />
                    </div>

                    {/* Description (EN) */}
                    <div className="flex flex-col gap-2 md:col-span-2">
                      <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                        Brief Description (English) *
                      </label>
                      <textarea
                        required
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        placeholder="Provide a clean summary of what this project accomplished..."
                        rows={3}
                        className="w-full py-2.5 px-4 bg-white/[0.03] border border-white/[0.08] focus:border-purple-500 focus:bg-purple-950/5 rounded-xl text-sm placeholder:text-slate-600 outline-none transition-all duration-200"
                      />
                    </div>

                    {/* Description (AR) */}
                    <div className="flex flex-col gap-2 md:col-span-2">
                      <div className="flex justify-between items-center">
                        <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                          Brief Description (Arabic)
                        </label>
                        <button
                          type="button"
                          disabled={translatingField === "desc"}
                          onClick={() => handleAutoTranslate(description, "desc", setDescriptionAr)}
                          className="text-[10px] text-purple-400 hover:text-purple-300 font-bold flex items-center gap-1 cursor-pointer disabled:opacity-50"
                        >
                          <Sparkles size={11} className={translatingField === "desc" ? "animate-spin text-purple-500" : ""} />
                          {translatingField === "desc" ? "Translating..." : "Auto Translate"}
                        </button>
                      </div>
                      <textarea
                        value={descriptionAr}
                        onChange={(e) => setDescriptionAr(e.target.value)}
                        placeholder="وصف مختصر للمشروع باللغة العربية..."
                        rows={3}
                        dir="rtl"
                        className="w-full py-2.5 px-4 bg-white/[0.03] border border-white/[0.08] focus:border-purple-500 focus:bg-purple-950/5 rounded-xl text-sm placeholder:text-slate-600 outline-none transition-all duration-200 text-right"
                      />
                    </div>

                    {/* Category Selection */}
                    <div className="flex flex-col gap-2">
                      <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                        Category Type *
                      </label>
                      <select
                        value={category}
                        onChange={(e) => setCategory(e.target.value)}
                        className="w-full py-2.5 px-4 bg-slate-900 border border-white/[0.08] focus:border-purple-500 rounded-xl text-sm outline-none transition-all duration-200 cursor-pointer"
                      >
                        <option value="website">Website Project</option>
                        <option value="app">App Project</option>
                        <option value="branding">Branding Project</option>
                        <option value="social">Social Media Project</option>
                      </select>
                    </div>

                    {/* Route Slug */}
                    <div className="flex flex-col gap-2">
                      <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                        Route Slug * (URL path)
                      </label>
                      <input
                        type="text"
                        required
                        disabled={!!editingWorkRoute}
                        value={route}
                        onChange={(e) => setRoute(e.target.value.toLowerCase().replace(/\s+/g, "-"))}
                        placeholder="e.g. spotify-clone"
                        className="w-full py-2.5 px-4 bg-white/[0.03] border border-white/[0.08] focus:border-purple-500 focus:bg-purple-950/5 rounded-xl text-sm placeholder:text-slate-600 outline-none font-mono transition-all duration-200 disabled:opacity-50"
                      />
                    </div>

                    {/* Choose Image Uploder Widget */}
                    <div className="flex flex-col gap-2 md:col-span-2">
                      <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                        Project Primary Image * (Choose Photo or enter URL)
                      </label>
                      
                      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
                        
                        {/* Drag and Drop Upload Widget */}
                        <div 
                          onClick={() => fileInputRef.current?.click()}
                          className="lg:col-span-2 border-2 border-dashed border-white/10 hover:border-purple-500/50 bg-white/[0.01] hover:bg-purple-950/5 rounded-2xl p-6 flex flex-col items-center justify-center gap-3 cursor-pointer transition-all duration-200"
                        >
                          <input
                            type="file"
                            ref={fileInputRef}
                            onChange={handleFileChange}
                            accept="image/*"
                            className="hidden"
                          />
                          <div className="w-10 h-10 rounded-full bg-white/[0.03] flex items-center justify-center text-slate-400">
                            <Upload size={18} />
                          </div>
                          <div className="flex flex-col items-center">
                            <span className="text-xs font-bold text-white">Click to upload photo</span>
                            <span className="text-[10px] text-slate-500 font-medium mt-1">Supports PNG, JPG, WEBP up to 8MB</span>
                          </div>
                        </div>

                        {/* Image Preview thumbnail */}
                        <div className="border border-white/[0.05] rounded-2xl p-4 flex flex-col items-center justify-center bg-white/[0.01] relative min-h-[120px]">
                          {imagePreview ? (
                            <>
                              <img
                                src={imagePreview}
                                alt="Preview"
                                className="w-full h-24 rounded-lg object-cover border border-white/5"
                                onError={() => setImagePreview(null)}
                              />
                              <button
                                type="button"
                                onClick={() => { setImage(""); setImagePreview(null); }}
                                className="absolute top-2 right-2 w-6 h-6 rounded-full bg-red-500/10 border border-red-500/20 text-red-400 flex items-center justify-center hover:bg-red-500/20 transition-all cursor-pointer"
                              >
                                <X size={12} />
                              </button>
                            </>
                          ) : (
                            <span className="text-[10px] text-slate-600 font-bold uppercase tracking-wider">No Image Selected</span>
                          )}
                        </div>

                        {/* Back-up Raw URL support */}
                        <div className="lg:col-span-3 flex flex-col gap-2">
                          <div className="relative">
                            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500">
                              <LinkIcon size={14} />
                            </span>
                            <input
                              type="text"
                              value={image.startsWith("data:") ? "" : image}
                              onChange={(e) => {
                                setImage(e.target.value);
                                setImagePreview(e.target.value);
                              }}
                              placeholder="Or paste direct image URL (https://images.unsplash.com/...)"
                              className="w-full pl-11 pr-4 py-2.5 bg-white/[0.01] border border-white/[0.05] focus:border-purple-500 rounded-xl text-xs placeholder:text-slate-600 outline-none transition-all"
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* ── Section B: Premium Banner details ── */}
                <div className="backdrop-blur-xl bg-white/[0.02] border border-white/[0.05] rounded-3xl p-7 flex flex-col gap-6">
                  <span className="text-xs font-bold text-purple-400 tracking-wider uppercase border-b border-white/[0.05] pb-3 block">
                    2. Dynamic Hero Banner Details (Inner Page)
                  </span>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    
                    {/* Banner Title (EN) */}
                    <div className="flex flex-col gap-2">
                      <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                        Hero Banner Title (English)
                      </label>
                      <input
                        type="text"
                        value={bannerTitleEn}
                        onChange={(e) => setBannerTitleEn(e.target.value)}
                        placeholder="e.g. Redesigning Spotify Interface"
                        className="w-full py-2.5 px-4 bg-white/[0.03] border border-white/[0.08] focus:border-purple-500 rounded-xl text-sm placeholder:text-slate-600 outline-none transition-all duration-200"
                      />
                    </div>

                    {/* Banner Title (AR) */}
                    <div className="flex flex-col gap-2">
                      <div className="flex justify-between items-center">
                        <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                          Hero Banner Title (Arabic)
                        </label>
                        <button
                          type="button"
                          disabled={translatingField === "bTitle"}
                          onClick={() => handleAutoTranslate(bannerTitleEn, "bTitle", setBannerTitleAr)}
                          className="text-[10px] text-purple-400 hover:text-purple-300 font-bold flex items-center gap-1 cursor-pointer disabled:opacity-50"
                        >
                          <Sparkles size={11} className={translatingField === "bTitle" ? "animate-spin text-purple-500" : ""} />
                          {translatingField === "bTitle" ? "Translating..." : "Auto Translate"}
                        </button>
                      </div>
                      <input
                        type="text"
                        value={bannerTitleAr}
                        onChange={(e) => setBannerTitleAr(e.target.value)}
                        placeholder="عنوان البانر بالعربية"
                        dir="rtl"
                        className="w-full py-2.5 px-4 bg-white/[0.03] border border-white/[0.08] focus:border-purple-500 rounded-xl text-sm placeholder:text-slate-600 outline-none transition-all duration-200 text-right"
                      />
                    </div>

                    {/* Banner Description (EN) */}
                    <div className="flex flex-col gap-2">
                      <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                        Hero Banner Sub-Description (English)
                      </label>
                      <input
                        type="text"
                        value={bannerDescEn}
                        onChange={(e) => setBannerDescEn(e.target.value)}
                        placeholder="Short catchy tagline or banner description..."
                        className="w-full py-2.5 px-4 bg-white/[0.03] border border-white/[0.08] focus:border-purple-500 rounded-xl text-sm placeholder:text-slate-600 outline-none transition-all duration-200"
                      />
                    </div>

                    {/* Banner Description (AR) */}
                    <div className="flex flex-col gap-2">
                      <div className="flex justify-between items-center">
                        <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                          Hero Banner Sub-Description (Arabic)
                        </label>
                        <button
                          type="button"
                          disabled={translatingField === "bDesc"}
                          onClick={() => handleAutoTranslate(bannerDescEn, "bDesc", setBannerDescAr)}
                          className="text-[10px] text-purple-400 hover:text-purple-300 font-bold flex items-center gap-1 cursor-pointer disabled:opacity-50"
                        >
                          <Sparkles size={11} className={translatingField === "bDesc" ? "animate-spin text-purple-500" : ""} />
                          {translatingField === "bDesc" ? "Translating..." : "Auto Translate"}
                        </button>
                      </div>
                      <input
                        type="text"
                        value={bannerDescAr}
                        onChange={(e) => setBannerDescAr(e.target.value)}
                        placeholder="وصف البانر بالعربية"
                        dir="rtl"
                        className="w-full py-2.5 px-4 bg-white/[0.03] border border-white/[0.08] focus:border-purple-500 rounded-xl text-sm placeholder:text-slate-600 outline-none transition-all duration-200 text-right"
                      />
                    </div>

                  </div>
                </div>

                {/* ── Section C: Client & Requirement ── */}
                <div className="backdrop-blur-xl bg-white/[0.02] border border-white/[0.05] rounded-3xl p-7 flex flex-col gap-6">
                  <span className="text-xs font-bold text-purple-400 tracking-wider uppercase border-b border-white/[0.05] pb-3 block">
                    3. Client Portfolio & Requirements Specifications
                  </span>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    
                    {/* Client (EN) */}
                    <div className="flex flex-col gap-2">
                      <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                        Client Description (English)
                      </label>
                      <textarea
                        value={clientDescEn}
                        onChange={(e) => setClientDescEn(e.target.value)}
                        placeholder="Write details about the client, their domain, or background..."
                        rows={2}
                        className="w-full py-2.5 px-4 bg-white/[0.03] border border-white/[0.08] focus:border-purple-500 rounded-xl text-sm placeholder:text-slate-600 outline-none transition-all duration-200"
                      />
                    </div>

                    {/* Client (AR) */}
                    <div className="flex flex-col gap-2">
                      <div className="flex justify-between items-center">
                        <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                          Client Description (Arabic)
                        </label>
                        <button
                          type="button"
                          disabled={translatingField === "cDesc"}
                          onClick={() => handleAutoTranslate(clientDescEn, "cDesc", setClientDescAr)}
                          className="text-[10px] text-purple-400 hover:text-purple-300 font-bold flex items-center gap-1 cursor-pointer disabled:opacity-50"
                        >
                          <Sparkles size={11} className={translatingField === "cDesc" ? "animate-spin text-purple-500" : ""} />
                          {translatingField === "cDesc" ? "Translating..." : "Auto Translate"}
                        </button>
                      </div>
                      <textarea
                        value={clientDescAr}
                        onChange={(e) => setClientDescAr(e.target.value)}
                        placeholder="تفاصيل العميل بالعربية..."
                        rows={2}
                        dir="rtl"
                        className="w-full py-2.5 px-4 bg-white/[0.03] border border-white/[0.08] focus:border-purple-500 rounded-xl text-sm placeholder:text-slate-600 outline-none transition-all duration-200 text-right"
                      />
                    </div>

                    {/* Requirement (EN) */}
                    <div className="flex flex-col gap-2">
                      <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                        Requirements / Goals Description (English)
                      </label>
                      <textarea
                        value={reqDescEn}
                        onChange={(e) => setReqDescEn(e.target.value)}
                        placeholder="What did the client request? What were our targets or milestones?"
                        rows={2}
                        className="w-full py-2.5 px-4 bg-white/[0.03] border border-white/[0.08] focus:border-purple-500 rounded-xl text-sm placeholder:text-slate-600 outline-none transition-all duration-200"
                      />
                    </div>

                    {/* Requirement (AR) */}
                    <div className="flex flex-col gap-2">
                      <div className="flex justify-between items-center">
                        <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                          Requirements / Goals Description (Arabic)
                        </label>
                        <button
                          type="button"
                          disabled={translatingField === "rDesc"}
                          onClick={() => handleAutoTranslate(reqDescEn, "rDesc", setReqDescAr)}
                          className="text-[10px] text-purple-400 hover:text-purple-300 font-bold flex items-center gap-1 cursor-pointer disabled:opacity-50"
                        >
                          <Sparkles size={11} className={translatingField === "rDesc" ? "animate-spin text-purple-500" : ""} />
                          {translatingField === "rDesc" ? "Translating..." : "Auto Translate"}
                        </button>
                      </div>
                      <textarea
                        value={reqDescAr}
                        onChange={(e) => setReqDescAr(e.target.value)}
                        placeholder="أهداف ومتطلبات العميل باللغة العربية..."
                        rows={2}
                        dir="rtl"
                        className="w-full py-2.5 px-4 bg-white/[0.03] border border-white/[0.08] focus:border-purple-500 rounded-xl text-sm placeholder:text-slate-600 outline-none transition-all duration-200 text-right"
                      />
                    </div>

                  </div>
                </div>

                {/* ── Section D: Challenges ── */}
                <div className="backdrop-blur-xl bg-white/[0.02] border border-white/[0.05] rounded-3xl p-7 flex flex-col gap-6">
                  <div className="flex items-center justify-between border-b border-white/[0.05] pb-3">
                    <span className="text-xs font-bold text-purple-400 tracking-wider uppercase">
                      4. Strategic Project Challenges (Interactive List)
                    </span>
                    <button
                      type="button"
                      onClick={addChallenge}
                      className="py-1 px-3 bg-purple-500/10 hover:bg-purple-500/15 border border-purple-500/20 text-[10px] font-bold rounded-lg text-purple-400 flex items-center gap-1 cursor-pointer transition-all"
                    >
                      <Plus size={11} />
                      Add Challenge Card
                    </button>
                  </div>

                  <div className="flex flex-col gap-4">
                    {challenges.length === 0 ? (
                      <span className="text-[10px] text-slate-500 font-semibold py-4 text-center">
                        No challenge cards added. Click &quot;Add Challenge Card&quot; to represent roadblocks and milestones!
                      </span>
                    ) : (
                      challenges.map((ch, idx) => (
                        <div
                          key={idx}
                          className="bg-white/[0.01] border border-white/[0.04] rounded-2xl p-5 flex flex-col gap-4 relative"
                        >
                          <button
                            type="button"
                            onClick={() => removeChallenge(idx)}
                            className="absolute top-4 right-4 w-6 h-6 rounded-full bg-red-500/10 hover:bg-red-500/15 border border-red-500/20 text-red-400 text-xs flex items-center justify-center cursor-pointer transition-all duration-200"
                          >
                            ×
                          </button>
                          
                          <span className="text-[10px] font-bold text-purple-400 uppercase tracking-wider">
                            Roadblock Card #{idx + 1}
                          </span>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {/* Card Title (EN) */}
                            <div className="flex flex-col gap-2">
                              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                                Challenge Title (English)
                              </label>
                              <input
                                type="text"
                                value={ch.title.en}
                                onChange={(e) => handleChallengeChange(idx, "en", "title", e.target.value)}
                                placeholder="e.g. Scaling Audio Delivery"
                                className="w-full py-2 px-3 bg-white/[0.02] border border-white/[0.06] focus:border-purple-500 rounded-lg text-xs placeholder:text-slate-600 outline-none transition-all"
                              />
                            </div>

                            {/* Card Title (AR) */}
                            <div className="flex flex-col gap-2">
                              <div className="flex justify-between items-center">
                                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                                  Challenge Title (Arabic)
                                </label>
                                <button
                                  type="button"
                                  disabled={translatingField === `chTitle-${idx}`}
                                  onClick={() => handleAutoTranslate(ch.title.en, `chTitle-${idx}`, (val) => handleChallengeChange(idx, "ar", "title", val))}
                                  className="text-[9px] text-purple-400 hover:text-purple-300 font-bold flex items-center gap-1 cursor-pointer disabled:opacity-50"
                                >
                                  <Sparkles size={9} className={translatingField === `chTitle-${idx}` ? "animate-spin text-purple-500" : ""} />
                                  {translatingField === `chTitle-${idx}` ? "Translating..." : "Auto Translate"}
                                </button>
                              </div>
                              <input
                                type="text"
                                value={ch.title.ar}
                                onChange={(e) => handleChallengeChange(idx, "ar", "title", e.target.value)}
                                placeholder="العنوان بالعربية"
                                dir="rtl"
                                className="w-full py-2 px-3 bg-white/[0.02] border border-white/[0.06] focus:border-purple-500 rounded-lg text-xs placeholder:text-slate-600 outline-none transition-all text-right"
                              />
                            </div>

                            {/* Card Desc (EN) */}
                            <div className="flex flex-col gap-2">
                              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                                Challenge Details (English)
                              </label>
                              <textarea
                                value={ch.description.en}
                                onChange={(e) => handleChallengeChange(idx, "en", "description", e.target.value)}
                                placeholder="Describe the roadblock or milestone detail..."
                                rows={2}
                                className="w-full py-2 px-3 bg-white/[0.02] border border-white/[0.06] focus:border-purple-500 rounded-lg text-xs placeholder:text-slate-600 outline-none transition-all"
                              />
                            </div>

                            {/* Card Desc (AR) */}
                            <div className="flex flex-col gap-2">
                              <div className="flex justify-between items-center">
                                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                                  Challenge Details (Arabic)
                                </label>
                                <button
                                  type="button"
                                  disabled={translatingField === `chDesc-${idx}`}
                                  onClick={() => handleAutoTranslate(ch.description.en, `chDesc-${idx}`, (val) => handleChallengeChange(idx, "ar", "description", val))}
                                  className="text-[9px] text-purple-400 hover:text-purple-300 font-bold flex items-center gap-1 cursor-pointer disabled:opacity-50"
                                >
                                  <Sparkles size={9} className={translatingField === `chDesc-${idx}` ? "animate-spin text-purple-500" : ""} />
                                  {translatingField === `chDesc-${idx}` ? "Translating..." : "Auto Translate"}
                                </button>
                              </div>
                              <textarea
                                value={ch.description.ar}
                                onChange={(e) => handleChallengeChange(idx, "ar", "description", e.target.value)}
                                placeholder="تفاصيل التحدي باللغة العربية..."
                                rows={2}
                                dir="rtl"
                                className="w-full py-2 px-3 bg-white/[0.02] border border-white/[0.06] focus:border-purple-500 rounded-lg text-xs placeholder:text-slate-600 outline-none transition-all text-right"
                              />
                            </div>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>

                {/* Form Buttons */}
                <div className="flex justify-end gap-3 pb-8">
                  <button
                    type="button"
                    onClick={resetForm}
                    className="py-3 px-6 bg-white/[0.03] hover:bg-white/[0.06] border border-white/[0.05] rounded-xl text-xs font-bold text-slate-400 transition-all cursor-pointer"
                  >
                    Reset Form
                  </button>
                  <button
                    type="submit"
                    disabled={saving}
                    className="py-3 px-7 bg-gradient-to-r from-purple-800 to-purple-600 hover:from-purple-700 hover:to-purple-500 disabled:from-purple-900 disabled:opacity-50 text-xs font-bold rounded-xl text-white shadow-lg shadow-purple-900/20 flex items-center gap-2 cursor-pointer disabled:cursor-not-allowed transition-all duration-200"
                  >
                    {saving ? (
                      <>
                        <RefreshCw size={13} className="animate-spin" />
                        Saving Portfolio...
                      </>
                    ) : (
                      <>
                        <FileText size={13} />
                        {editingWorkRoute ? "Update Portfolio Project" : "Publish Dynamic Project"}
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          )}

        </div>
      </main>

      {/* Delete Confirmation Modal Overlay */}
      {deleteWork && (
        <div className="fixed inset-0 z-[990] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in">
          <div className="backdrop-blur-2xl bg-[#0c0c14] border border-white/[0.08] w-full max-w-md rounded-3xl p-8 flex flex-col gap-5 shadow-2xl shadow-black">
            <h3 className="text-base font-bold text-white">Confirm Removal</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Are you absolutely sure you want to permanently delete project <strong className="text-slate-200">{deleteWork.title}</strong>? All inner page assets and descriptions will be lost. This action is irreversible.
            </p>
            <div className="flex justify-end gap-3 mt-2">
              <button
                onClick={() => setDeleteWork(null)}
                disabled={deleting}
                className="py-2.5 px-4 bg-white/[0.03] hover:bg-white/[0.06] border border-white/[0.05] rounded-xl text-xs font-bold text-slate-400 cursor-pointer disabled:opacity-50 transition-all duration-200"
              >
                Cancel
              </button>
              <button
                onClick={handleDeleteConfirm}
                disabled={deleting}
                className="py-2.5 px-4 bg-red-600 hover:bg-red-500 disabled:bg-red-900/50 disabled:opacity-50 text-xs font-bold rounded-xl text-white shadow-lg shadow-red-900/20 cursor-pointer disabled:cursor-not-allowed transition-all duration-200"
              >
                {deleting ? "Deleting..." : "Permanently Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
