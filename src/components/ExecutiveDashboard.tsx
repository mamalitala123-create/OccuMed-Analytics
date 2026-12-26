import React from "react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  Legend,
} from "recharts";
import { AlertTriangle, ArrowUpRight, CheckCircle2, Info, ShieldAlert } from "lucide-react";
import type { AnalyticsSummary, Language, PriorityLevel } from "../types/occupationalHealth";
import type { TranslationDict } from "../i18n/translations";

interface ExecutiveDashboardProps {
  summary: AnalyticsSummary;
  t: TranslationDict;
  lang: Language;
  darkMode: boolean;
  onSelectDepartmentFilter: (department: string) => void;
  onNavigateTab: (tab: string) => void;
}

function priorityColorClass(priority: PriorityLevel): string {
  switch (priority) {
    case "Urgent Clinical Review":
      return "text-red-700 dark:text-red-400 font-semibold";
    case "High Priority":
      return "text-orange-700 dark:text-orange-400 font-semibold";
    case "Moderate Priority":
      return "text-amber-700 dark:text-amber-400 font-medium";
    default:
      return "text-slate-600 dark:text-slate-300";
  }
}

export const ExecutiveDashboard: React.FC<ExecutiveDashboardProps> = ({
  summary,
  t,
  lang,
  darkMode,
  onSelectDepartmentFilter,
  onNavigateTab,
}) => {
  const isFa = lang === "fa";
  const gridStroke = darkMode ? "#1E293B" : "#E2E8F0";
  const axisColor = darkMode ? "#94A3B8" : "#64748B";
  const tooltipStyle = {
    backgroundColor: darkMode ? "#0F172A" : "#FFFFFF",
    borderColor: darkMode ? "#334155" : "#E2E8F0",
    borderRadius: "8px",
    fontSize: "12px",
    color: darkMode ? "#F1F5F9" : "#0F172A",
  };

  const kpiCards = [
    {
      label: t.kpis.totalEmployees,
      value: summary.totalEmployees.toLocaleString(),
      sub: `${summary.departmentStats.length} ${t.common.department}`,
      tone: "text-slate-900 dark:text-white",
    },
    {
      label: t.kpis.totalExams,
      value: summary.totalExaminations.toLocaleString(),
      sub: `${summary.yearlyTrends.length} ${isFa ? "سال ثبت‌شده" : "years covered"}`,
      tone: "text-slate-900 dark:text-white",
    },
    {
      label: t.kpis.normalResults,
      value: summary.normalExams.toLocaleString(),
      sub: `${(100 - summary.abnormalRatePct).toFixed(1)}% ${t.common.rate}`,
      tone: "text-emerald-700 dark:text-emerald-400",
    },
    {
      label: t.kpis.abnormalFindings,
      value: summary.abnormalExams.toLocaleString(),
      sub: `${summary.abnormalRatePct}% ${t.common.rate}`,
      tone: "text-red-700 dark:text-red-400",
    },
    {
      label: t.kpis.followUpRequired,
      value: `${summary.followUpPct}%`,
      sub: `${summary.followUpCount} ${t.common.examinations}`,
      tone: "text-amber-700 dark:text-amber-400",
    },
    {
      label: t.kpis.fitForWork,
      value: `${summary.fitForWorkPct}%`,
      sub: `${summary.fitForWorkCount} ${t.common.examinations}`,
      tone: "text-emerald-700 dark:text-emerald-400",
    },
    {
      label: t.kpis.fitWithRestrictions,
      value: `${summary.fitWithRestrictionsPct}%`,
      sub: `${summary.fitWithRestrictionsCount} ${t.common.examinations}`,
      tone: "text-amber-700 dark:text-amber-400",
    },
    {
      label: t.kpis.specialistReferral,
      value: summary.specialistReferralCount.toLocaleString(),
      sub: `${summary.specialistReferralPct}% ${t.common.rate}`,
      tone: "text-sky-700 dark:text-sky-400",
    },
  ];

  const topAbnChartData = summary.top10Abnormalities.slice(0, 7).map((a) => ({
    name: isFa ? a.labelFa : a.labelEn,
    shortName: (isFa ? a.labelFa : a.labelEn).slice(0, 26),
    count: a.affectedCount,
    prevalence: a.prevalencePct,
  }));

  return (
    <div className="space-y-6">
      {/* Header Row */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            {t.dashboard.title}
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">{t.dashboard.subtitle}</p>
        </div>
        <div className="flex items-center gap-4 text-xs text-slate-500 dark:text-slate-400">
          <button
            type="button"
            onClick={() => onNavigateTab("analytics")}
            className="text-teal-700 dark:text-teal-400 hover:underline font-medium flex items-center gap-1 cursor-pointer"
          >
            <span>{t.nav.analytics}</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
          <span aria-hidden="true">·</span>
          <button
            type="button"
            onClick={() => onNavigateTab("aiAnalysis")}
            className="text-teal-700 dark:text-teal-400 hover:underline font-medium flex items-center gap-1 cursor-pointer"
          >
            <span>{t.nav.aiAnalysis}</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* 8-Metric Executive KPI Grid (Flat single-elevation with tabular figures) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {kpiCards.map((kpi) => (
          <div
            key={kpi.label}
            className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4"
          >
            <div className="text-xs font-medium text-slate-500 dark:text-slate-400 truncate">
              {kpi.label}
            </div>
            <div className={`mt-2 text-2xl font-bold font-mono-num tabular-nums ${kpi.tone}`}>
              {kpi.value}
            </div>
            <div className="mt-1 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
              {kpi.sub}
            </div>
          </div>
        ))}
      </div>

      {/* Main Executive Visuals Row 1: Trends + Fitness-for-Work */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Examination & Abnormality Trends */}
        <div className="lg:col-span-8 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
          <div className="flex items-center justify-between gap-2 mb-4">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
              {t.dashboard.examTrends}
            </h2>
            <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
              {summary.monthlyTrends.length} {isFa ? "دوره ماهانه" : "monthly periods"}
            </span>
          </div>
          <div className="h-64 w-full" dir="ltr">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={summary.monthlyTrends} margin={{ top: 8, right: 16, left: -12, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} />
                <XAxis dataKey="period" tick={{ fontSize: 11, fill: axisColor }} />
                <YAxis tick={{ fontSize: 11, fill: axisColor }} />
                <Tooltip contentStyle={tooltipStyle} />
                <Legend wrapperStyle={{ fontSize: "12px" }} />
                <Line
                  type="monotone"
                  dataKey="total"
                  name={t.common.examinations}
                  stroke="#0F2942"
                  strokeWidth={2}
                  dot={{ r: 3 }}
                />
                <Line
                  type="monotone"
                  dataKey="abnormal"
                  name={t.common.abnormal}
                  stroke="#DC2626"
                  strokeWidth={2}
                  dot={{ r: 3 }}
                />
                <Line
                  type="monotone"
                  dataKey="normal"
                  name={t.common.normal}
                  stroke="#0D9488"
                  strokeWidth={2}
                  dot={{ r: 3 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Fitness-for-Work Distribution */}
        <div className="lg:col-span-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 flex flex-col">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-white mb-2">
            {t.dashboard.fitnessOverview}
          </h2>
          <div className="h-48 w-full" dir="ltr">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={summary.fitnessDistribution}
                  dataKey="count"
                  nameKey={isFa ? "nameFa" : "name"}
                  innerRadius={48}
                  outerRadius={76}
                  paddingAngle={2}
                >
                  {summary.fitnessDistribution.map((entry) => (
                    <Cell key={entry.name} fill={entry.fill} />
                  ))}
                </Pie>
                <Tooltip contentStyle={tooltipStyle} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-2 space-y-1.5 text-xs">
            {summary.fitnessDistribution.map((item) => (
              <div key={item.name} className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    className="w-2.5 h-2.5 rounded-xs shrink-0"
                    style={{ backgroundColor: item.fill }}
                  />
                  <span className="text-slate-700 dark:text-slate-300 truncate">
                    {isFa ? item.nameFa : item.name}
                  </span>
                </div>
                <span className="font-mono-num tabular-nums text-slate-900 dark:text-slate-100 font-medium">
                  {item.count} ({item.pct}%)
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Main Executive Visuals Row 2: Top Abnormalities Chart + High-Risk Departments */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Top Screening Abnormalities Bar Chart */}
        <div className="lg:col-span-7 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
          <div className="flex items-center justify-between gap-2 mb-4">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
              {t.dashboard.topAbnormalities}
            </h2>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              {isFa ? "بر اساس درصد شیوع در افراد ارزیابی‌شده" : "Prevalence % among examined"}
            </span>
          </div>
          <div className="h-64 w-full" dir="ltr">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={topAbnChartData}
                layout="vertical"
                margin={{ top: 4, right: 20, left: 10, bottom: 4 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} horizontal={false} />
                <XAxis type="number" unit="%" tick={{ fontSize: 11, fill: axisColor }} />
                <YAxis
                  type="category"
                  dataKey="shortName"
                  width={150}
                  tick={{ fontSize: 11, fill: axisColor }}
                />
                <Tooltip
                  contentStyle={tooltipStyle}
                  formatter={(value: unknown, _name: unknown, props: { payload?: { count?: number } }) => [
                    `${value}% (${props?.payload?.count ?? 0} ${t.common.employees})`,
                    t.dashboard.prevalence,
                  ]}
                />
                <Bar dataKey="prevalence" fill="#0D9488" radius={[0, 4, 4, 0]} barSize={18} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* High-Risk Departments Table (Click to filter dashboard) */}
        <div className="lg:col-span-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
          <div className="flex items-center justify-between gap-2 mb-3">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
              {t.dashboard.highRiskDepartments}
            </h2>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              {t.dashboard.riskIndex}
            </span>
          </div>
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {summary.highRiskDepartments.map((dept) => (
              <button
                key={dept.department}
                type="button"
                onClick={() => onSelectDepartmentFilter(dept.department)}
                className="w-full py-3 flex items-center justify-between gap-3 text-start hover:bg-slate-50 dark:hover:bg-slate-800/50 -mx-2 px-2 rounded-lg transition-colors cursor-pointer"
              >
                <div className="min-w-0">
                  <div className="text-sm font-medium text-slate-900 dark:text-slate-100 truncate">
                    {dept.department}
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 truncate">
                    {dept.totalExams} {t.common.examinations} · {dept.abnormalRatePct}% {t.common.abnormal} ·{" "}
                    {dept.referralCount} {isFa ? "ارجاع" : "referrals"}
                  </div>
                </div>
                <div className="text-end shrink-0">
                  <div
                    className={`text-sm font-bold font-mono-num tabular-nums ${
                      dept.riskScore >= 55
                        ? "text-red-700 dark:text-red-400"
                        : dept.riskScore >= 35
                          ? "text-amber-700 dark:text-amber-400"
                          : "text-emerald-700 dark:text-emerald-400"
                    }`}
                  >
                    {dept.riskScore}/100
                  </div>
                  <div className="w-20 h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden mt-1">
                    <div
                      className="h-full rounded-full"
                      style={{
                        width: `${dept.riskScore}%`,
                        backgroundColor:
                          dept.riskScore >= 55 ? "#DC2626" : dept.riskScore >= 35 ? "#D97706" : "#16A34A",
                      }}
                    />
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Detailed Abnormal Findings Breakdown Table */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
              {t.dashboard.priorityAlerts}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {t.dashboard.screeningDisclaimer}
            </p>
          </div>
          <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            {summary.abnormalities.length} {isFa ? "شاخص شناسایی‌شده" : "flagged indicators"}
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 text-slate-500 dark:text-slate-400">
                <th className="py-2.5 px-4 text-start font-medium">{isFa ? "شاخص سلامت" : "Health Indicator"}</th>
                <th className="py-2.5 px-3 text-end font-medium">{t.dashboard.affectedEmployees}</th>
                <th className="py-2.5 px-3 text-end font-medium">{t.dashboard.prevalence}</th>
                <th className="py-2.5 px-3 text-start font-medium">{isFa ? "واحدهای درگیر" : "Top Departments"}</th>
                <th className="py-2.5 px-3 text-start font-medium">{t.records.priority}</th>
                <th className="py-2.5 px-4 text-start font-medium">{t.dashboard.suggestedFollowUp}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {summary.abnormalities.map((abn) => (
                <tr key={abn.code} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40">
                  <td className="py-3 px-4 align-top">
                    <div className="font-medium text-slate-900 dark:text-slate-100">
                      {isFa ? abn.labelFa : abn.labelEn}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                      {abn.category} · {abn.evidenceType}
                    </div>
                  </td>
                  <td className="py-3 px-3 text-end font-mono-num tabular-nums text-slate-900 dark:text-slate-100 align-top">
                    {abn.affectedCount} / {abn.examinedCount}
                  </td>
                  <td className="py-3 px-3 text-end font-mono-num tabular-nums font-semibold text-slate-900 dark:text-slate-100 align-top">
                    {abn.prevalencePct}%
                  </td>
                  <td className="py-3 px-3 text-slate-600 dark:text-slate-300 align-top">
                    {abn.departmentDistribution
                      .slice(0, 2)
                      .map((d) => `${d.department} (${d.count})`)
                      .join(" · ")}
                  </td>
                  <td className={`py-3 px-3 align-top whitespace-nowrap ${priorityColorClass(abn.priority)}`}>
                    {abn.priority}
                  </td>
                  <td className="py-3 px-4 text-slate-600 dark:text-slate-300 max-w-xs align-top leading-relaxed">
                    {isFa ? abn.suggestedFollowUpFa : abn.suggestedFollowUpEn}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Data Quality Integrity Footer Strip */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-5 py-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          {summary.dataQualityIssues.length > 0 ? (
            <AlertTriangle className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
          ) : (
            <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
          )}
          <div>
            <div className="text-sm font-semibold text-slate-900 dark:text-white">
              {t.dashboard.dataQualityTitle}
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {summary.dataQualityIssues.length > 0
                ? `${summary.dataQualityIssues.length} ${t.records.qualityIssuesFound} · ${summary.duplicateRecordIds.length} ${t.importer.duplicateRows}`
                : t.records.noQualityIssues}
            </div>
          </div>
        </div>
        <div className="flex items-center gap-4 text-xs">
          <div className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
            <Info className="w-3.5 h-3.5" />
            <span>
              {isFa
                ? "مقادیر مفقود هرگز تولید مصنوعی نمی‌شوند"
                : "Missing clinical values are never imputed or fabricated"}
            </span>
          </div>
          {summary.dataQualityIssues.length > 0 && (
            <button
              type="button"
              onClick={() => onNavigateTab("records")}
              className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 font-medium text-slate-800 dark:text-slate-200 flex items-center gap-1.5 cursor-pointer"
            >
              <ShieldAlert className="w-3.5 h-3.5 text-amber-600" />
              <span>{t.records.tabQuality}</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
