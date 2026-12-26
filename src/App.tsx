import React, { useEffect, useMemo, useState } from "react";
import {
  Activity,
  BarChart3,
  ClipboardList,
  Database,
  Download,
  FileBarChart2,
  GitCompare,
  Globe,
  LayoutDashboard,
  Loader2,
  Menu,
  Moon,
  Plus,
  Settings,
  Sparkles,
  Sun,
  Upload,
  X,
} from "lucide-react";
import type {
  ClinicalReferenceRanges,
  ExamRecord,
  FilterState,
  GeneratedReportResult,
  Language,
  ThemeMode,
  UserRole,
} from "./types/occupationalHealth";
import { translations } from "./i18n/translations";
import { DEFAULT_REFERENCE_RANGES } from "./engine/referenceRanges";
import { generateDemoDataset } from "./engine/demoDataset";
import { computeAnalytics, filterRecords } from "./engine/medicalAnalytics";
import { downloadProjectSourceZip } from "./engine/reportExporter";
import { EMPTY_FILTERS, FilterBar } from "./components/FilterBar";
import { ExecutiveDashboard } from "./components/ExecutiveDashboard";
import { ClinicalChartsView } from "./components/ClinicalChartsView";
import { ComparisonView } from "./components/ComparisonView";
import { DataImportEntryView } from "./components/DataImportEntryView";
import { RecordsManagerView } from "./components/RecordsManagerView";
import { AIAnalysisView } from "./components/AIAnalysisView";
import { ReportsExportView } from "./components/ReportsExportView";
import { ClinicalSettingsView } from "./components/ClinicalSettingsView";

type NavSection =
  | "dashboard"
  | "analytics"
  | "comparison"
  | "importEntry"
  | "records"
  | "aiAnalysis"
  | "reports"
  | "settings";

const STORAGE_KEYS = {
  records: "occumed_records_v1",
  initialized: "occumed_initialized_v1",
  ranges: "occumed_ranges_v1",
  lang: "occumed_lang_v1",
  theme: "occumed_theme_v1",
  role: "occumed_role_v1",
};

function loadInitialRecords(): ExamRecord[] {
  try {
    const initialized = localStorage.getItem(STORAGE_KEYS.initialized);
    const raw = localStorage.getItem(STORAGE_KEYS.records);
    if (initialized && raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
    const demo = generateDemoDataset();
    localStorage.setItem(STORAGE_KEYS.records, JSON.stringify(demo));
    localStorage.setItem(STORAGE_KEYS.initialized, "1");
    return demo;
  } catch {
    return generateDemoDataset();
  }
}

function loadInitialRanges(): ClinicalReferenceRanges {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.ranges);
    if (raw) {
      const parsed = JSON.parse(raw);
      return { ...DEFAULT_REFERENCE_RANGES, ...parsed };
    }
  } catch {
    // ignore storage errors
  }
  return DEFAULT_REFERENCE_RANGES;
}

export function App() {
  const [records, setRecords] = useState<ExamRecord[]>(loadInitialRecords);
  const [ranges, setRanges] = useState<ClinicalReferenceRanges>(loadInitialRanges);
  const [lang, setLang] = useState<Language>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.lang);
    return saved === "fa" ? "fa" : "en";
  });
  const [theme, setTheme] = useState<ThemeMode>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.theme);
    return saved === "dark" ? "dark" : "light";
  });
  const [userRole, setUserRole] = useState<UserRole>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.role);
    if (saved === "hse_manager" || saved === "analyst" || saved === "physician") return saved;
    return "physician";
  });

  const [activeNav, setActiveNav] = useState<NavSection>("dashboard");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [filters, setFilters] = useState<FilterState>(EMPTY_FILTERS);
  const [editingRecord, setEditingRecord] = useState<ExamRecord | null>(null);
  const [aiReport, setAiReport] = useState<GeneratedReportResult | null>(null);
  const [zipLoading, setZipLoading] = useState(false);

  const handleDownloadZip = async () => {
    setZipLoading(true);
    try {
      await downloadProjectSourceZip();
    } finally {
      setZipLoading(false);
    }
  };

  const t = translations[lang];
  const darkMode = theme === "dark";

  // Sync HTML direction, language, and dark class
  useEffect(() => {
    const html = document.documentElement;
    html.dir = lang === "fa" ? "rtl" : "ltr";
    html.lang = lang;
    localStorage.setItem(STORAGE_KEYS.lang, lang);
  }, [lang]);

  useEffect(() => {
    const html = document.documentElement;
    if (theme === "dark") html.classList.add("dark");
    else html.classList.remove("dark");
    localStorage.setItem(STORAGE_KEYS.theme, theme);
  }, [theme]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.records, JSON.stringify(records));
      localStorage.setItem(STORAGE_KEYS.initialized, "1");
    } catch {
      // ignore quota errors
    }
  }, [records]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.ranges, JSON.stringify(ranges));
    } catch {
      // ignore
    }
  }, [ranges]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.role, userRole);
  }, [userRole]);

  const hasDemoData = useMemo(() => records.some((r) => r.isDemo), [records]);

  const filteredRecords = useMemo(
    () => filterRecords(records, filters, ranges),
    [records, filters, ranges]
  );

  const summary = useMemo(
    () => computeAnalytics(filteredRecords, ranges),
    [filteredRecords, ranges]
  );

  // Handlers
  const handleSaveSingleRecord = (record: ExamRecord, isEdit: boolean) => {
    setRecords((prev) => {
      if (isEdit) {
        return prev.map((r) => (r.id === record.id ? record : r));
      }
      return [record, ...prev];
    });
    setEditingRecord(null);
    setAiReport(null);
  };

  const handleBulkImport = (imported: ExamRecord[], mode: "append" | "replace") => {
    setRecords((prev) => {
      if (mode === "replace") return imported;
      // Remove demo records automatically when user imports real data if all existing were demo
      const nonDemo = prev.filter((r) => !r.isDemo);
      return [...imported, ...(nonDemo.length > 0 ? prev : [])];
    });
    setFilters(EMPTY_FILTERS);
    setAiReport(null);
    setActiveNav("dashboard");
  };

  const handleDeleteRecord = (id: string) => {
    setRecords((prev) => prev.filter((r) => r.id !== id));
    setAiReport(null);
  };

  const handleClearDemo = () => {
    setRecords((prev) => prev.filter((r) => !r.isDemo));
    setFilters(EMPTY_FILTERS);
    setAiReport(null);
  };

  const handleLoadDemo = () => {
    setRecords(generateDemoDataset());
    setFilters(EMPTY_FILTERS);
    setAiReport(null);
    setActiveNav("dashboard");
  };

  const handleClearAllData = () => {
    setRecords([]);
    setFilters(EMPTY_FILTERS);
    setAiReport(null);
  };

  const handleEditFromRegistry = (record: ExamRecord) => {
    setEditingRecord(record);
    setActiveNav("importEntry");
  };

  const navItems: Array<{ id: NavSection; label: string; icon: React.ComponentType<{ className?: string }> }> = [
    { id: "dashboard", label: t.nav.dashboard, icon: LayoutDashboard },
    { id: "analytics", label: t.nav.analytics, icon: BarChart3 },
    { id: "comparison", label: t.nav.comparison, icon: GitCompare },
    { id: "importEntry", label: t.nav.importEntry, icon: Upload },
    { id: "records", label: t.nav.records, icon: ClipboardList },
    { id: "aiAnalysis", label: t.nav.aiAnalysis, icon: Sparkles },
    { id: "reports", label: t.nav.reports, icon: FileBarChart2 },
    { id: "settings", label: t.nav.settings, icon: Settings },
  ];

  const showFilterBar =
    records.length > 0 &&
    activeNav !== "importEntry" &&
    activeNav !== "settings";

  const activeNavLabel = navItems.find((n) => n.id === activeNav)?.label || t.nav.dashboard;

  return (
    <div className="min-h-screen flex bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      {/* Desktop Sidebar Navigation */}
      <aside className="no-print hidden lg:flex lg:flex-col w-64 shrink-0 border-e border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 sticky top-0 h-screen">
        {/* Brand Wordmark */}
        <div className="h-16 px-5 flex items-center gap-2.5 border-b border-slate-200 dark:border-slate-800">
          <div className="w-8 h-8 rounded-lg bg-[#0F2942] dark:bg-teal-600 text-white flex items-center justify-center shrink-0">
            <Activity className="w-4 h-4" />
          </div>
          <span className="text-base font-bold tracking-tight text-slate-900 dark:text-white whitespace-nowrap truncate">
            {t.appName}
          </span>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeNav === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setActiveNav(item.id);
                  if (item.id !== "importEntry") setEditingRecord(null);
                }}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  active
                    ? "bg-[#0F2942] dark:bg-teal-600/20 text-white dark:text-teal-300"
                    : "text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/70 hover:text-slate-900 dark:hover:text-slate-100"
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Sidebar Utilities: Language, Theme, RBAC Role */}
        <div className="p-3 border-t border-slate-200 dark:border-slate-800 space-y-2.5">
          <div className="px-1">
            <label className="block text-[11px] text-slate-400 mb-1">{t.common.role}</label>
            <select
              value={userRole}
              onChange={(e) => setUserRole(e.target.value as UserRole)}
              className="h-8 w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-2 text-[11px] text-slate-800 dark:text-slate-200 focus:outline-none"
            >
              <option value="physician">{t.common.roles.physician}</option>
              <option value="hse_manager">{t.common.roles.hse_manager}</option>
              <option value="analyst">{t.common.roles.analyst}</option>
            </select>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setLang(lang === "en" ? "fa" : "en")}
              className="h-8 px-2.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-medium text-slate-700 dark:text-slate-200 flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
            >
              <Globe className="w-3.5 h-3.5" />
              <span>{lang === "en" ? "فارسی" : "English"}</span>
            </button>
            <button
              type="button"
              onClick={() => setTheme(darkMode ? "light" : "dark")}
              className="h-8 px-2.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-medium text-slate-700 dark:text-slate-200 flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
            >
              {darkMode ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
              <span>{darkMode ? (lang === "fa" ? "روشن" : "Light") : lang === "fa" ? "تیره" : "Dark"}</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div
          className="no-print fixed inset-0 z-50 bg-slate-950/50 lg:hidden flex"
          onClick={() => setMobileMenuOpen(false)}
        >
          <div
            className="w-72 bg-white dark:bg-slate-900 h-full flex flex-col border-e border-slate-200 dark:border-slate-800"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="h-14 px-4 flex items-center justify-between border-b border-slate-200 dark:border-slate-800">
              <span className="text-sm font-bold text-slate-900 dark:text-white">{t.appName}</span>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = activeNav === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setActiveNav(item.id);
                      setMobileMenuOpen(false);
                    }}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs font-medium ${
                      active
                        ? "bg-[#0F2942] dark:bg-teal-600/20 text-white dark:text-teal-300"
                        : "text-slate-600 dark:text-slate-400"
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
            <div className="p-3 border-t border-slate-200 dark:border-slate-800 grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setLang(lang === "en" ? "fa" : "en")}
                className="h-9 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium"
              >
                {lang === "en" ? "فارسی (RTL)" : "English (LTR)"}
              </button>
              <button
                type="button"
                onClick={() => setTheme(darkMode ? "light" : "dark")}
                className="h-9 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium"
              >
                {darkMode ? t.common.lightMode : t.common.darkMode}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Content Shell */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Clean 3-Zone Workspace Top Bar */}
        <header className="no-print h-16 px-4 lg:px-8 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex items-center justify-between gap-6 sticky top-0 z-30">
          {/* Zone 1: Mobile toggle + Breadcrumb */}
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open menu"
              className="lg:hidden p-2 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200"
            >
              <Menu className="w-4 h-4" />
            </button>
            <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 truncate">
              <span className="hidden sm:inline font-medium text-slate-400">{t.appName}</span>
              <span className="hidden sm:inline" aria-hidden="true">/</span>
              <span className="font-semibold text-slate-900 dark:text-white truncate">
                {activeNavLabel}
              </span>
            </div>
          </div>

          {/* Zone 2: Quiet unboxed cohort & role metadata */}
          <div className="hidden md:flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap tabular-nums">
            <span>
              {records.length} {t.common.examinations}
            </span>
            <span aria-hidden="true">·</span>
            <span>{t.common.roles[userRole]}</span>
          </div>

          {/* Zone 3: Direct Actions */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              disabled={zipLoading}
              onClick={handleDownloadZip}
              className="h-9 px-3.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 disabled:opacity-60 text-slate-800 dark:text-slate-100 text-xs font-medium flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer transition-colors"
            >
              {zipLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Download className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400" />}
              <span>{lang === "fa" ? "دانلود ZIP" : "Download ZIP"}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setEditingRecord(null);
                setActiveNav("importEntry");
              }}
              className="h-9 px-4 rounded-lg bg-[#0F2942] dark:bg-teal-600 hover:bg-slate-800 dark:hover:bg-teal-500 text-white text-xs font-medium flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{t.common.importData}</span>
            </button>
          </div>
        </header>

        {/* Main Viewport */}
        <main className="flex-1 p-4 lg:p-8 max-w-[1440px] w-full mx-auto space-y-6">
          {/* Explicit DEMO DATA Notice Banner whenever sample records are active */}
          {hasDemoData && (
            <div className="no-print rounded-xl border border-amber-200 dark:border-amber-900/60 bg-amber-50/80 dark:bg-amber-950/30 px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs text-amber-900 dark:text-amber-200">
              <div className="flex items-center gap-2.5 min-w-0">
                <Database className="w-4 h-4 text-amber-700 dark:text-amber-400 shrink-0" />
                <span className="font-medium leading-relaxed">{t.common.demoDataBanner}</span>
              </div>
              <button
                type="button"
                onClick={handleClearDemo}
                className="px-3 py-1.5 rounded-lg border border-amber-300 dark:border-amber-800 bg-white dark:bg-slate-900 hover:bg-amber-100/60 dark:hover:bg-slate-800 text-xs font-medium text-amber-900 dark:text-amber-200 whitespace-nowrap shrink-0 cursor-pointer transition-colors"
              >
                {t.common.clearDemo}
              </button>
            </div>
          )}

          {/* Global Interactive Filter Bar */}
          {showFilterBar && (
            <FilterBar
              records={records}
              filteredCount={filteredRecords.length}
              filters={filters}
              onChange={setFilters}
              onReset={() => setFilters(EMPTY_FILTERS)}
              t={t}
              lang={lang}
            />
          )}

          {/* Empty State if dataset is empty on analytical tabs */}
          {records.length === 0 && activeNav !== "importEntry" && activeNav !== "settings" ? (
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-12 text-center space-y-4">
              <Database className="w-10 h-10 text-slate-300 dark:text-slate-700 mx-auto" />
              <div className="space-y-1 max-w-md mx-auto">
                <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                  {t.common.noDataTitle}
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                  {t.common.noDataDesc}
                </p>
              </div>
              <div className="flex flex-wrap items-center justify-center gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setActiveNav("importEntry")}
                  className="px-4 py-2 rounded-lg bg-[#0F2942] dark:bg-teal-600 text-white text-xs font-medium cursor-pointer"
                >
                  {t.importer.tabUpload}
                </button>
                <button
                  type="button"
                  onClick={handleLoadDemo}
                  className="px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
                >
                  {t.common.loadDemo}
                </button>
              </div>
            </div>
          ) : (
            <>
              {activeNav === "dashboard" && (
                <ExecutiveDashboard
                  summary={summary}
                  t={t}
                  lang={lang}
                  darkMode={darkMode}
                  onSelectDepartmentFilter={(dept) => setFilters((f) => ({ ...f, department: dept }))}
                  onNavigateTab={(tab) => setActiveNav(tab as NavSection)}
                />
              )}

              {activeNav === "analytics" && (
                <ClinicalChartsView summary={summary} t={t} lang={lang} darkMode={darkMode} />
              )}

              {activeNav === "comparison" && (
                <ComparisonView
                  records={filteredRecords}
                  ranges={ranges}
                  t={t}
                  lang={lang}
                  darkMode={darkMode}
                />
              )}

              {activeNav === "importEntry" && (
                <DataImportEntryView
                  existingRecords={records}
                  editingRecord={editingRecord}
                  onCancelEdit={() => setEditingRecord(null)}
                  onSaveSingleRecord={handleSaveSingleRecord}
                  onBulkImport={handleBulkImport}
                  t={t}
                  lang={lang}
                />
              )}

              {activeNav === "records" && (
                <RecordsManagerView
                  records={filteredRecords}
                  summary={summary}
                  userRole={userRole}
                  t={t}
                  lang={lang}
                  onEditRecord={handleEditFromRegistry}
                  onDeleteRecord={handleDeleteRecord}
                />
              )}

              {activeNav === "aiAnalysis" && (
                <AIAnalysisView
                  summary={summary}
                  reportResult={aiReport}
                  onReportGenerated={setAiReport}
                  t={t}
                  lang={lang}
                />
              )}

              {activeNav === "reports" && (
                <ReportsExportView
                  records={filteredRecords}
                  summary={summary}
                  aiReport={aiReport}
                  userRole={userRole}
                  t={t}
                  lang={lang}
                />
              )}

              {activeNav === "settings" && (
                <ClinicalSettingsView
                  ranges={ranges}
                  onSaveRanges={setRanges}
                  userRole={userRole}
                  onChangeRole={setUserRole}
                  records={records}
                  onClearAllData={handleClearAllData}
                  onLoadDemo={handleLoadDemo}
                  t={t}
                  lang={lang}
                />
              )}
            </>
          )}
        </main>
      </div>
    </div>
  );
}

export default App;
