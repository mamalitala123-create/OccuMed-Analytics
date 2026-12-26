import React, { useMemo, useState } from "react";
import { Filter, RotateCcw, Search, SlidersHorizontal, ChevronDown, ChevronUp } from "lucide-react";
import type {
  AbnormalityCategory,
  ExamRecord,
  FilterState,
  Language,
} from "../types/occupationalHealth";
import type { TranslationDict } from "../i18n/translations";

interface FilterBarProps {
  records: ExamRecord[];
  filteredCount: number;
  filters: FilterState;
  onChange: (next: FilterState) => void;
  onReset: () => void;
  t: TranslationDict;
  lang: Language;
}

const ABNORMALITY_CATEGORIES: AbnormalityCategory[] = [
  "Anthropometric (BMI)",
  "Cardiovascular (BP / ECG)",
  "Metabolic (FBS / Lipids)",
  "Hematology (CBC)",
  "Hepatic (AST / ALT)",
  "Renal (Creatinine / BUN)",
  "Audiometry",
  "Spirometry / Respiratory",
  "Vision",
  "Musculoskeletal",
];

const AGE_GROUPS = ["<25", "25–34", "35–44", "45–54", "55+"];

export const EMPTY_FILTERS: FilterState = {
  search: "",
  company: "",
  department: "",
  jobTitle: "",
  gender: "",
  ageGroup: "",
  examType: "",
  fitnessStatus: "",
  abnormalityCategory: "",
  healthIndicator: "",
  dateFrom: "",
  dateTo: "",
};

export const FilterBar: React.FC<FilterBarProps> = ({
  records,
  filteredCount,
  filters,
  onChange,
  onReset,
  t,
}) => {
  const [expanded, setExpanded] = useState(false);

  const options = useMemo(() => {
    const uniq = (arr: (string | undefined)[]) =>
      Array.from(new Set(arr.filter((v): v is string => Boolean(v && v.trim())))).sort();

    return {
      companies: uniq(records.map((r) => r.company)),
      departments: uniq(records.map((r) => r.department)),
      jobTitles: uniq(records.map((r) => r.jobTitle)),
      examTypes: uniq(records.map((r) => r.examType)),
      fitnessStatuses: uniq(records.map((r) => r.fitnessStatus)),
    };
  }, [records]);

  const activeCount = useMemo(() => {
    return Object.entries(filters).filter(([, v]) => Boolean(v && v.trim())).length;
  }, [filters]);

  const setField = (key: keyof FilterState, value: string) => {
    onChange({ ...filters, [key]: value });
  };

  const selectCls =
    "h-9 w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 text-xs text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-teal-600/30 focus:border-teal-600 transition-colors";

  return (
    <section className="no-print rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-4 py-3">
      <div className="flex flex-wrap items-center gap-3">
        {/* Search Input */}
        <div className="relative flex-1 min-w-[220px]">
          <Search className="w-4 h-4 text-slate-400 absolute top-1/2 -translate-y-1/2 start-3 pointer-events-none" />
          <input
            type="text"
            value={filters.search}
            onChange={(e) => setField("search", e.target.value)}
            placeholder={t.common.searchPlaceholder}
            className="h-9 w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 ps-9 pe-3 text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-600/30 focus:border-teal-600"
          />
        </div>

        {/* Primary Quick Filters */}
        <div className="w-44">
          <select
            aria-label={t.common.department}
            value={filters.department}
            onChange={(e) => setField("department", e.target.value)}
            className={selectCls}
          >
            <option value="">
              {t.common.department}: {t.common.all}
            </option>
            {options.departments.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>
        </div>

        <div className="w-44">
          <select
            aria-label={t.common.fitnessStatus}
            value={filters.fitnessStatus}
            onChange={(e) => setField("fitnessStatus", e.target.value)}
            className={selectCls}
          >
            <option value="">
              {t.common.fitnessStatus}: {t.common.all}
            </option>
            {options.fitnessStatuses.map((f) => (
              <option key={f} value={f}>
                {f}
              </option>
            ))}
          </select>
        </div>

        <div className="w-48">
          <select
            aria-label={t.common.abnormalityCategory}
            value={filters.abnormalityCategory}
            onChange={(e) => setField("abnormalityCategory", e.target.value)}
            className={selectCls}
          >
            <option value="">
              {t.common.abnormalityCategory}: {t.common.all}
            </option>
            {ABNORMALITY_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          className="h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-medium text-slate-700 dark:text-slate-200 flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors cursor-pointer"
        >
          <SlidersHorizontal className="w-3.5 h-3.5" />
          <span>
            {t.common.activeFilters}
            {activeCount > 0 ? ` (${activeCount})` : ""}
          </span>
          {expanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
        </button>

        {activeCount > 0 && (
          <button
            type="button"
            onClick={onReset}
            className="h-9 px-3 rounded-lg text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>{t.common.resetFilters}</span>
          </button>
        )}

        <div className="ms-auto text-xs text-slate-500 dark:text-slate-400 tabular-nums whitespace-nowrap flex items-center gap-1.5">
          <Filter className="w-3.5 h-3.5 text-slate-400" />
          <span>
            {t.common.showingRecords}{" "}
            <strong className="font-semibold text-slate-900 dark:text-slate-100">{filteredCount}</strong>{" "}
            {t.common.of} {records.length}
          </span>
        </div>
      </div>

      {/* Expanded Advanced Filter Grid */}
      {expanded && (
        <div className="mt-3 pt-3 border-t border-slate-100 dark:border-slate-800 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
          <div>
            <label className="block text-[11px] text-slate-500 dark:text-slate-400 mb-1">
              {t.common.company}
            </label>
            <select
              value={filters.company}
              onChange={(e) => setField("company", e.target.value)}
              className={selectCls}
            >
              <option value="">{t.common.all}</option>
              {options.companies.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[11px] text-slate-500 dark:text-slate-400 mb-1">
              {t.common.jobTitle}
            </label>
            <select
              value={filters.jobTitle}
              onChange={(e) => setField("jobTitle", e.target.value)}
              className={selectCls}
            >
              <option value="">{t.common.all}</option>
              {options.jobTitles.map((j) => (
                <option key={j} value={j}>
                  {j}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[11px] text-slate-500 dark:text-slate-400 mb-1">
              {t.common.gender}
            </label>
            <select
              value={filters.gender}
              onChange={(e) => setField("gender", e.target.value)}
              className={selectCls}
            >
              <option value="">{t.common.all}</option>
              <option value="Male">Male / مرد</option>
              <option value="Female">Female / زن</option>
              <option value="Other">Other / سایر</option>
            </select>
          </div>

          <div>
            <label className="block text-[11px] text-slate-500 dark:text-slate-400 mb-1">
              {t.common.ageGroup}
            </label>
            <select
              value={filters.ageGroup}
              onChange={(e) => setField("ageGroup", e.target.value)}
              className={selectCls}
            >
              <option value="">{t.common.all}</option>
              {AGE_GROUPS.map((a) => (
                <option key={a} value={a}>
                  {a}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[11px] text-slate-500 dark:text-slate-400 mb-1">
              {t.common.dateFrom}
            </label>
            <input
              type="date"
              value={filters.dateFrom}
              onChange={(e) => setField("dateFrom", e.target.value)}
              className={selectCls}
            />
          </div>

          <div>
            <label className="block text-[11px] text-slate-500 dark:text-slate-400 mb-1">
              {t.common.dateTo}
            </label>
            <input
              type="date"
              value={filters.dateTo}
              onChange={(e) => setField("dateTo", e.target.value)}
              className={selectCls}
            />
          </div>
        </div>
      )}
    </section>
  );
};
