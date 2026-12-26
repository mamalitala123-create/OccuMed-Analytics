import React, { useState } from "react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  PieChart,
  Pie,
  Cell,
  AreaChart,
  Area,
  ComposedChart,
  Line,
} from "recharts";
import { Download } from "lucide-react";
import type { AnalyticsSummary, Language } from "../types/occupationalHealth";
import type { TranslationDict } from "../i18n/translations";

interface ClinicalChartsViewProps {
  summary: AnalyticsSummary;
  t: TranslationDict;
  lang: Language;
  darkMode: boolean;
}

type ChartDomain = "cardiometabolic" | "laboratory" | "sensoryRespiratory" | "epidemiology";

function exportChartDataCsv(filename: string, rows: Record<string, unknown>[]) {
  if (!rows.length) return;
  const headers = Object.keys(rows[0]);
  const lines = [
    headers.join(","),
    ...rows.map((r) => headers.map((h) => JSON.stringify(r[h] ?? "")).join(",")),
  ];
  const blob = new Blob(["\uFEFF" + lines.join("\r\n")], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${filename}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

const ChartCard: React.FC<{
  title: string;
  subtitle?: string;
  onExport?: () => void;
  exportLabel: string;
  children: React.ReactNode;
}> = ({ title, subtitle, onExport, exportLabel, children }) => (
  <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
    <div className="flex items-start justify-between gap-3 mb-4">
      <div>
        <h3 className="text-sm font-semibold text-slate-900 dark:text-white">{title}</h3>
        {subtitle && <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{subtitle}</p>}
      </div>
      {onExport && (
        <button
          type="button"
          onClick={onExport}
          title={exportLabel}
          className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-[11px] font-medium text-slate-600 dark:text-slate-300 flex items-center gap-1.5 shrink-0 cursor-pointer transition-colors"
        >
          <Download className="w-3.5 h-3.5" />
          <span>CSV</span>
        </button>
      )}
    </div>
    <div className="h-72 w-full" dir="ltr">
      {children}
    </div>
  </div>
);

export const ClinicalChartsView: React.FC<ClinicalChartsViewProps> = ({
  summary,
  t,
  lang,
  darkMode,
}) => {
  const [domain, setDomain] = useState<ChartDomain>("cardiometabolic");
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

  const tabs: Array<{ id: ChartDomain; label: string }> = [
    { id: "cardiometabolic", label: t.charts.tabs.cardiometabolic },
    { id: "laboratory", label: t.charts.tabs.laboratory },
    { id: "sensoryRespiratory", label: t.charts.tabs.sensoryRespiratory },
    { id: "epidemiology", label: t.charts.tabs.epidemiology },
  ];

  const top10Data = summary.top10Abnormalities.map((a) => ({
    name: (isFa ? a.labelFa : a.labelEn).slice(0, 28),
    fullName: isFa ? a.labelFa : a.labelEn,
    count: a.affectedCount,
    prevalencePct: a.prevalencePct,
  }));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            {t.charts.title}
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">{t.charts.subtitle}</p>
        </div>

        {/* Clean segmented control for clinical domains */}
        <div className="inline-flex flex-wrap items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setDomain(tab.id)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                domain === tab.id
                  ? "bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs"
                  : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* TAB 1: CARDIOMETABOLIC */}
      {domain === "cardiometabolic" && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <ChartCard
            title={t.charts.bmiDist}
            subtitle={isFa ? "طبقه‌بندی استاندارد WHO (kg/m²)" : "WHO Anthropometric Classification (kg/m²)"}
            exportLabel={t.common.exportCsv}
            onExport={() => exportChartDataCsv("bmi_distribution", summary.bmiDistribution)}
          >
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={summary.bmiDistribution} margin={{ top: 8, right: 16, left: -12, bottom: 4 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} />
                <XAxis dataKey={isFa ? "nameFa" : "name"} tick={{ fontSize: 11, fill: axisColor }} />
                <YAxis tick={{ fontSize: 11, fill: axisColor }} />
                <Tooltip contentStyle={tooltipStyle} />
                <Bar dataKey="count" name={t.common.employees} radius={[4, 4, 0, 0]} barSize={36}>
                  {summary.bmiDistribution.map((e) => (
                    <Cell key={e.name} fill={e.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>

          <ChartCard
            title={t.charts.bpDist}
            subtitle={isFa ? "دسته‌بندی فشار خون سیستولیک/دیاستولیک (mmHg)" : "ACC/AHA Blood Pressure Screening Categories (mmHg)"}
            exportLabel={t.common.exportCsv}
            onExport={() => exportChartDataCsv("blood_pressure_distribution", summary.bpDistribution)}
          >
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={summary.bpDistribution} margin={{ top: 8, right: 16, left: -12, bottom: 4 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} />
                <XAxis dataKey={isFa ? "nameFa" : "name"} tick={{ fontSize: 11, fill: axisColor }} />
                <YAxis tick={{ fontSize: 11, fill: axisColor }} />
                <Tooltip contentStyle={tooltipStyle} />
                <Bar dataKey="count" name={t.common.employees} radius={[4, 4, 0, 0]} barSize={34}>
                  {summary.bpDistribution.map((e) => (
                    <Cell key={e.name} fill={e.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>

          <ChartCard
            title={t.charts.fbsDist}
            subtitle={isFa ? "غربالگری قند خون ناشتا (mg/dL)" : "Fasting Blood Glucose Screening Intervals (mg/dL)"}
            exportLabel={t.common.exportCsv}
            onExport={() => exportChartDataCsv("fbs_distribution", summary.fbsDistribution)}
          >
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={summary.fbsDistribution}
                  dataKey="count"
                  nameKey={isFa ? "nameFa" : "name"}
                  innerRadius={56}
                  outerRadius={92}
                  paddingAngle={2}
                  label={({ name, percent }) => `${name} (${((percent ?? 0) * 100).toFixed(0)}%)`}
                >
                  {summary.fbsDistribution.map((e) => (
                    <Cell key={e.name} fill={e.fill} />
                  ))}
                </Pie>
                <Tooltip contentStyle={tooltipStyle} />
                <Legend wrapperStyle={{ fontSize: "12px" }} />
              </PieChart>
            </ResponsiveContainer>
          </ChartCard>

          <ChartCard
            title={t.charts.lipidAnalysis}
            subtitle={isFa ? "کلسترول کل، LDL، HDL و تری‌گلیسرید" : "Total Cholesterol, LDL, HDL & Triglycerides"}
            exportLabel={t.common.exportCsv}
            onExport={() => exportChartDataCsv("lipid_profile_analysis", summary.lipidAnalysis)}
          >
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={summary.lipidAnalysis} margin={{ top: 8, right: 16, left: -12, bottom: 4 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} />
                <XAxis dataKey={isFa ? "indicatorFa" : "indicator"} tick={{ fontSize: 11, fill: axisColor }} />
                <YAxis tick={{ fontSize: 11, fill: axisColor }} />
                <Tooltip contentStyle={tooltipStyle} />
                <Legend wrapperStyle={{ fontSize: "12px" }} />
                <Bar dataKey="normal" name={t.common.normal} stackId="a" fill="#0D9488" />
                <Bar dataKey="abnormal" name={t.common.abnormal} stackId="a" fill="#DC2626" />
                <Bar dataKey="notTested" name={t.common.notTested} stackId="a" fill="#CBD5E1" />
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>
        </div>
      )}

      {/* TAB 2: LABORATORY & ORGAN FUNCTION */}
      {domain === "laboratory" && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <ChartCard
            title={t.charts.cbcAnalysis}
            subtitle={isFa ? "هموگلوبین، هماتوکریت، گلبول سفید و پلاکت (با تفکیک جنسیت)" : "Sex-specific Hb/Hct, WBC, and Platelets"}
            exportLabel={t.common.exportCsv}
            onExport={() => exportChartDataCsv("cbc_analysis", summary.cbcAnalysis)}
          >
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={summary.cbcAnalysis} margin={{ top: 8, right: 16, left: -12, bottom: 4 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} />
                <XAxis dataKey={isFa ? "indicatorFa" : "indicator"} tick={{ fontSize: 11, fill: axisColor }} />
                <YAxis tick={{ fontSize: 11, fill: axisColor }} />
                <Tooltip contentStyle={tooltipStyle} />
                <Legend wrapperStyle={{ fontSize: "12px" }} />
                <Bar dataKey="normal" name={t.common.normal} fill="#16A34A" radius={[4, 4, 0, 0]} />
                <Bar dataKey="abnormal" name={t.common.abnormal} fill="#DC2626" radius={[4, 4, 0, 0]} />
                <Bar dataKey="notTested" name={t.common.notTested} fill="#94A3B8" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>

          <ChartCard
            title={t.charts.liverKidney}
            subtitle={isFa ? "آنزیم‌های کبدی (AST, ALT) و شاخص‌های کلیوی (Cr, BUN)" : "Hepatic Transaminases (AST/ALT) & Renal Markers (Cr/BUN)"}
            exportLabel={t.common.exportCsv}
            onExport={() => exportChartDataCsv("liver_kidney_analysis", summary.liverKidneyAnalysis)}
          >
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={summary.liverKidneyAnalysis} margin={{ top: 8, right: 16, left: -12, bottom: 4 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} />
                <XAxis dataKey={isFa ? "indicatorFa" : "indicator"} tick={{ fontSize: 11, fill: axisColor }} />
                <YAxis tick={{ fontSize: 11, fill: axisColor }} />
                <Tooltip contentStyle={tooltipStyle} />
                <Legend wrapperStyle={{ fontSize: "12px" }} />
                <Bar dataKey="normal" name={t.common.normal} fill="#0F2942" radius={[4, 4, 0, 0]} />
                <Bar dataKey="abnormal" name={t.common.abnormal} fill="#D97706" radius={[4, 4, 0, 0]} />
                <Bar dataKey="notTested" name={t.common.notTested} fill="#94A3B8" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>

          <div className="lg:col-span-2">
            <ChartCard
              title={t.charts.top10Abnormalities}
              subtitle={isFa ? "مقایسه تعداد مبتلایان در ۱۰ یافته غیرطبیعی اول" : "Affected workforce count across top 10 flagged clinical indicators"}
              exportLabel={t.common.exportCsv}
              onExport={() => exportChartDataCsv("top10_abnormalities", top10Data)}
            >
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={top10Data} layout="vertical" margin={{ top: 4, right: 24, left: 20, bottom: 4 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} horizontal={false} />
                  <XAxis type="number" tick={{ fontSize: 11, fill: axisColor }} />
                  <YAxis type="category" dataKey="name" width={185} tick={{ fontSize: 11, fill: axisColor }} />
                  <Tooltip contentStyle={tooltipStyle} />
                  <Bar dataKey="count" name={t.common.employees} fill="#0F2942" radius={[0, 4, 4, 0]} barSize={16} />
                </BarChart>
              </ResponsiveContainer>
            </ChartCard>
          </div>
        </div>
      )}

      {/* TAB 3: SENSORY & RESPIRATORY */}
      {domain === "sensoryRespiratory" && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <ChartCard
            title={t.charts.audiometry}
            subtitle={isFa ? "ارزیابی آستانه شنوایی بر اساس استاندارد NIOSH/OSHA" : "Hearing Threshold Screening (NIOSH/OSHA Criteria)"}
            exportLabel={t.common.exportCsv}
            onExport={() => exportChartDataCsv("audiometry_analysis", summary.audiometryDistribution)}
          >
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={summary.audiometryDistribution}
                  dataKey="count"
                  nameKey={isFa ? "nameFa" : "name"}
                  innerRadius={56}
                  outerRadius={92}
                  paddingAngle={2}
                >
                  {summary.audiometryDistribution.map((e) => (
                    <Cell key={e.name} fill={e.fill} />
                  ))}
                </Pie>
                <Tooltip contentStyle={tooltipStyle} />
                <Legend wrapperStyle={{ fontSize: "12px" }} />
              </PieChart>
            </ResponsiveContainer>
          </ChartCard>

          <ChartCard
            title={t.charts.spirometry}
            subtitle={isFa ? "الگوهای طبیعی، انسدادی، تحدیدی و مختلط (ATS/ERS)" : "Ventilatory Patterns: Normal, Obstructive, Restrictive & Mixed (ATS/ERS)"}
            exportLabel={t.common.exportCsv}
            onExport={() => exportChartDataCsv("spirometry_analysis", summary.spirometryDistribution)}
          >
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={summary.spirometryDistribution} margin={{ top: 8, right: 16, left: -12, bottom: 4 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} />
                <XAxis dataKey={isFa ? "nameFa" : "name"} tick={{ fontSize: 11, fill: axisColor }} />
                <YAxis tick={{ fontSize: 11, fill: axisColor }} />
                <Tooltip contentStyle={tooltipStyle} />
                <Bar dataKey="count" name={t.common.employees} radius={[4, 4, 0, 0]} barSize={42}>
                  {summary.spirometryDistribution.map((e) => (
                    <Cell key={e.name} fill={e.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>

          <div className="lg:col-span-2">
            <ChartCard
              title={t.charts.exposureCorrelation}
              subtitle={
                isFa
                  ? "ارتباط آماری بین مواجهه گزارش‌شده و درصد یافته غیرطبیعی (بدون ادعای علیت)"
                  : "Statistical association between reported occupational exposure and abnormality rate (non-causal)"
              }
              exportLabel={t.common.exportCsv}
              onExport={() => exportChartDataCsv("exposure_patterns", summary.exposurePatterns)}
            >
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={summary.exposurePatterns.slice(0, 8)} margin={{ top: 8, right: 20, left: -8, bottom: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} />
                  <XAxis dataKey="exposure" tick={{ fontSize: 10, fill: axisColor }} interval={0} angle={-12} textAnchor="end" />
                  <YAxis unit="%" tick={{ fontSize: 11, fill: axisColor }} />
                  <Tooltip contentStyle={tooltipStyle} />
                  <Bar dataKey="abnormalPct" name={`${t.common.abnormal} %`} fill="#0D9488" radius={[4, 4, 0, 0]} barSize={32} />
                </BarChart>
              </ResponsiveContainer>
            </ChartCard>
          </div>
        </div>
      )}

      {/* TAB 4: EPIDEMIOLOGY & TRENDS */}
      {domain === "epidemiology" && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <ChartCard
            title={t.charts.deptAbnormality}
            subtitle={isFa ? "مقایسه شیوع اختلال کل، شنوایی و اسپیرومتری بین بخش‌ها" : "Departmental abnormality, audiometry, and spirometry prevalence (%)"}
            exportLabel={t.common.exportCsv}
            onExport={() => exportChartDataCsv("department_abnormality", summary.departmentStats as unknown as Record<string, unknown>[])}
          >
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={summary.departmentStats} margin={{ top: 8, right: 16, left: -12, bottom: 24 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} />
                <XAxis dataKey="department" tick={{ fontSize: 10, fill: axisColor }} interval={0} angle={-15} textAnchor="end" />
                <YAxis unit="%" tick={{ fontSize: 11, fill: axisColor }} />
                <Tooltip contentStyle={tooltipStyle} />
                <Legend wrapperStyle={{ fontSize: "11px" }} />
                <Bar dataKey="abnormalRatePct" name={t.comparison.abnormalRate} fill="#0F2942" radius={[3, 3, 0, 0]} />
                <Bar dataKey="audiometryAbnormalPct" name={t.comparison.audiometryRate} fill="#D97706" radius={[3, 3, 0, 0]} />
                <Bar dataKey="spirometryAbnormalPct" name={t.comparison.spirometryRate} fill="#0D9488" radius={[3, 3, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>

          <ChartCard
            title={t.charts.ageGroupFindings}
            subtitle={isFa ? "توزیع نتایج طبیعی در برابر غیرطبیعی به تفکیک سن" : "Normal vs. abnormal examination count and rate across age brackets"}
            exportLabel={t.common.exportCsv}
            onExport={() => exportChartDataCsv("age_group_findings", summary.ageGroupAnalysis)}
          >
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={summary.ageGroupAnalysis} margin={{ top: 8, right: 16, left: -12, bottom: 4 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} />
                <XAxis dataKey="ageGroup" tick={{ fontSize: 11, fill: axisColor }} />
                <YAxis yAxisId="left" tick={{ fontSize: 11, fill: axisColor }} />
                <YAxis yAxisId="right" orientation="right" unit="%" tick={{ fontSize: 11, fill: axisColor }} />
                <Tooltip contentStyle={tooltipStyle} />
                <Legend wrapperStyle={{ fontSize: "12px" }} />
                <Bar yAxisId="left" dataKey="normal" name={t.common.normal} stackId="age" fill="#0D9488" />
                <Bar yAxisId="left" dataKey="abnormal" name={t.common.abnormal} stackId="age" fill="#DC2626" />
                <Line yAxisId="right" type="monotone" dataKey="abnormalPct" name={`${t.common.abnormal} %`} stroke="#0F2942" strokeWidth={2} />
              </ComposedChart>
            </ResponsiveContainer>
          </ChartCard>

          <ChartCard
            title={t.charts.genderFindings}
            subtitle={isFa ? "مقایسه یافته‌های غربالگری به تفکیک جنسیت" : "Screening prevalence stratified by gender"}
            exportLabel={t.common.exportCsv}
            onExport={() => exportChartDataCsv("gender_findings", summary.genderAnalysis)}
          >
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={summary.genderAnalysis} margin={{ top: 8, right: 16, left: -12, bottom: 4 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} />
                <XAxis dataKey={isFa ? "genderFa" : "gender"} tick={{ fontSize: 11, fill: axisColor }} />
                <YAxis tick={{ fontSize: 11, fill: axisColor }} />
                <Tooltip contentStyle={tooltipStyle} />
                <Legend wrapperStyle={{ fontSize: "12px" }} />
                <Bar dataKey="normal" name={t.common.normal} fill="#16A34A" radius={[4, 4, 0, 0]} barSize={36} />
                <Bar dataKey="abnormal" name={t.common.abnormal} fill="#DC2626" radius={[4, 4, 0, 0]} barSize={36} />
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>

          <ChartCard
            title={t.charts.yearlyTrends}
            subtitle={isFa ? "روند سالانه تعداد معاینات و درصد اختلالات" : "Annual examination volume and abnormal prevalence trajectory"}
            exportLabel={t.common.exportCsv}
            onExport={() => exportChartDataCsv("yearly_trends", summary.yearlyTrends)}
          >
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={summary.yearlyTrends} margin={{ top: 8, right: 16, left: -12, bottom: 4 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} />
                <XAxis dataKey="year" tick={{ fontSize: 11, fill: axisColor }} />
                <YAxis tick={{ fontSize: 11, fill: axisColor }} />
                <Tooltip contentStyle={tooltipStyle} />
                <Legend wrapperStyle={{ fontSize: "12px" }} />
                <Area type="monotone" dataKey="total" name={t.common.examinations} stroke="#0F2942" fill="#0F2942" fillOpacity={0.14} />
                <Area type="monotone" dataKey="abnormal" name={t.common.abnormal} stroke="#DC2626" fill="#DC2626" fillOpacity={0.18} />
              </AreaChart>
            </ResponsiveContainer>
          </ChartCard>
        </div>
      )}
    </div>
  );
};
