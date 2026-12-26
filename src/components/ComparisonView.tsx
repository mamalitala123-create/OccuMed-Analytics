import React, { useMemo, useState } from "react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from "recharts";
import type {
  ClinicalReferenceRanges,
  ExamRecord,
  Language,
} from "../types/occupationalHealth";
import type { TranslationDict } from "../i18n/translations";
import { evaluateRecord } from "../engine/medicalAnalytics";

interface ComparisonViewProps {
  records: ExamRecord[];
  ranges: ClinicalReferenceRanges;
  t: TranslationDict;
  lang: Language;
  darkMode: boolean;
}

type CompareDimension = "department" | "year" | "exposure";

interface CohortMetricRow {
  group: string;
  totalExams: number;
  abnormalRatePct: number;
  hypertensionRatePct: number;
  audiometryRatePct: number;
  spirometryRatePct: number;
  metabolicRatePct: number;
  fitForWorkPct: number;
  avgBmi: number | null;
  avgSystolic: number | null;
}

export const ComparisonView: React.FC<ComparisonViewProps> = ({
  records,
  ranges,
  t,
  darkMode,
}) => {
  const [dimension, setDimension] = useState<CompareDimension>("department");
  const [selectedGroups, setSelectedGroups] = useState<string[]>([]);

  const groupedMetrics = useMemo<CohortMetricRow[]>(() => {
    const buckets = new Map<string, ExamRecord[]>();

    for (const r of records) {
      if (dimension === "department") {
        const k = r.department?.trim() || "Unassigned";
        if (!buckets.has(k)) buckets.set(k, []);
        buckets.get(k)!.push(r);
      } else if (dimension === "year") {
        const k = r.examDate?.slice(0, 4) || "Unknown";
        if (!buckets.has(k)) buckets.set(k, []);
        buckets.get(k)!.push(r);
      } else {
        const exps = (r.occupationalExposure || "Unspecified")
          .split(/[,;،]+/)
          .map((s) => s.trim())
          .filter(Boolean);
        for (const e of exps) {
          if (!buckets.has(e)) buckets.set(e, []);
          buckets.get(e)!.push(r);
        }
      }
    }

    const pct = (a: number, b: number) => (b ? Number(((a / b) * 100).toFixed(1)) : 0);

    return Array.from(buckets.entries())
      .map(([group, list]) => {
        let abn = 0;
        let htn = 0;
        let htnDenom = 0;
        let audio = 0;
        let audioDenom = 0;
        let spiro = 0;
        let spiroDenom = 0;
        let metab = 0;
        let metabDenom = 0;
        let fit = 0;
        const bmis: number[] = [];
        const sysList: number[] = [];

        for (const r of list) {
          const ev = evaluateRecord(r, ranges);
          if (ev.hasAbnormality) abn++;
          if (r.fitnessStatus === "Fit for Work") fit++;
          if (ev.computedBmi !== undefined) bmis.push(ev.computedBmi);
          if (typeof r.systolicBP === "number") sysList.push(r.systolicBP);
          if (ev.bpCategory) {
            htnDenom++;
            if (ev.findings.some((f) => f.code === "BP_HYPERTENSION")) htn++;
          }
          if (
            (r.audiometryStatus && r.audiometryStatus !== "Not Tested") ||
            r.audiometryLeftDb !== undefined ||
            r.audiometryRightDb !== undefined
          ) {
            audioDenom++;
            if (ev.findings.some((f) => f.code === "AUDIOMETRY_ABNORMAL")) audio++;
          }
          if (
            (r.spirometryStatus && r.spirometryStatus !== "Not Tested") ||
            r.fvcPercent !== undefined ||
            r.fev1FvcRatio !== undefined
          ) {
            spiroDenom++;
            if (ev.findings.some((f) => f.code === "SPIROMETRY_ABNORMAL")) spiro++;
          }
          if (ev.fbsCategory || r.cholesterol !== undefined || r.triglycerides !== undefined) {
            metabDenom++;
            if (ev.findings.some((f) => f.category === "Metabolic (FBS / Lipids)")) metab++;
          }
        }

        return {
          group,
          totalExams: list.length,
          abnormalRatePct: pct(abn, list.length),
          hypertensionRatePct: pct(htn, htnDenom),
          audiometryRatePct: pct(audio, audioDenom),
          spirometryRatePct: pct(spiro, spiroDenom),
          metabolicRatePct: pct(metab, metabDenom),
          fitForWorkPct: pct(fit, list.length),
          avgBmi: bmis.length ? Number((bmis.reduce((a, b) => a + b, 0) / bmis.length).toFixed(1)) : null,
          avgSystolic: sysList.length
            ? Math.round(sysList.reduce((a, b) => a + b, 0) / sysList.length)
            : null,
        };
      })
      .sort((a, b) =>
        dimension === "year" ? a.group.localeCompare(b.group) : b.totalExams - a.totalExams
      );
  }, [records, ranges, dimension]);

  const activeRows = useMemo(() => {
    const validSel = selectedGroups.filter((g) => groupedMetrics.some((m) => m.group === g));
    if (validSel.length > 0) {
      return groupedMetrics.filter((m) => validSel.includes(m.group));
    }
    return groupedMetrics.slice(0, 6);
  }, [groupedMetrics, selectedGroups]);

  const toggleGroup = (group: string) => {
    setSelectedGroups((prev) => {
      const current = prev.filter((g) => groupedMetrics.some((m) => m.group === g));
      if (current.includes(group)) return current.filter((g) => g !== group);
      if (current.length >= 6) return [...current.slice(1), group];
      return [...current, group];
    });
  };

  const gridStroke = darkMode ? "#1E293B" : "#E2E8F0";
  const axisColor = darkMode ? "#94A3B8" : "#64748B";
  const tooltipStyle = {
    backgroundColor: darkMode ? "#0F172A" : "#FFFFFF",
    borderColor: darkMode ? "#334155" : "#E2E8F0",
    borderRadius: "8px",
    fontSize: "12px",
    color: darkMode ? "#F1F5F9" : "#0F172A",
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            {t.comparison.title}
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">{t.comparison.subtitle}</p>
        </div>

        {/* Dimension Switcher */}
        <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
          {(
            [
              { id: "department", label: t.comparison.departments },
              { id: "year", label: t.comparison.years },
              { id: "exposure", label: t.comparison.exposures },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setDimension(item.id);
                setSelectedGroups([]);
              }}
              className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap transition-colors cursor-pointer ${
                dimension === item.id
                  ? "bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs"
                  : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* Cohort Selector Buttons */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
        <div className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-2.5">
          {t.comparison.selectGroups}
        </div>
        <div className="flex flex-wrap gap-2">
          {groupedMetrics.map((m) => {
            const isSelected = activeRows.some((a) => a.group === m.group);
            return (
              <button
                key={m.group}
                type="button"
                onClick={() => toggleGroup(m.group)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                  isSelected
                    ? "bg-slate-900 dark:bg-teal-600 text-white border-slate-900 dark:border-teal-600"
                    : "bg-slate-50 dark:bg-slate-950 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700"
                }`}
              >
                {m.group} ({m.totalExams})
              </button>
            );
          })}
        </div>
      </div>

      {/* Multi-Indicator Grouped Bar Comparison Chart */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
        <h2 className="text-sm font-semibold text-slate-900 dark:text-white mb-4">
          {t.comparison.indicatorComparison}
        </h2>
        <div className="h-80 w-full" dir="ltr">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={activeRows} margin={{ top: 8, right: 20, left: -10, bottom: 20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} />
              <XAxis dataKey="group" tick={{ fontSize: 11, fill: axisColor }} interval={0} angle={-10} textAnchor="end" />
              <YAxis unit="%" tick={{ fontSize: 11, fill: axisColor }} />
              <Tooltip contentStyle={tooltipStyle} />
              <Legend wrapperStyle={{ fontSize: "12px" }} />
              <Bar dataKey="abnormalRatePct" name={t.comparison.abnormalRate} fill="#0F2942" radius={[3, 3, 0, 0]} />
              <Bar dataKey="hypertensionRatePct" name={t.comparison.hypertensionRate} fill="#DC2626" radius={[3, 3, 0, 0]} />
              <Bar dataKey="audiometryRatePct" name={t.comparison.audiometryRate} fill="#D97706" radius={[3, 3, 0, 0]} />
              <Bar dataKey="spirometryRatePct" name={t.comparison.spirometryRate} fill="#0D9488" radius={[3, 3, 0, 0]} />
              <Bar dataKey="metabolicRatePct" name={t.comparison.metabolicRate} fill="#0284C7" radius={[3, 3, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Detailed Comparison Matrix */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
            {t.comparison.comparisonMatrix}
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 text-slate-500 dark:text-slate-400">
                <th className="py-2.5 px-4 text-start font-medium">{t.comparison.compareBy}</th>
                <th className="py-2.5 px-3 text-end font-medium">{t.common.examinations}</th>
                <th className="py-2.5 px-3 text-end font-medium">{t.comparison.abnormalRate}</th>
                <th className="py-2.5 px-3 text-end font-medium">{t.comparison.hypertensionRate}</th>
                <th className="py-2.5 px-3 text-end font-medium">{t.comparison.audiometryRate}</th>
                <th className="py-2.5 px-3 text-end font-medium">{t.comparison.spirometryRate}</th>
                <th className="py-2.5 px-3 text-end font-medium">{t.comparison.metabolicRate}</th>
                <th className="py-2.5 px-3 text-end font-medium">{t.comparison.avgBmi}</th>
                <th className="py-2.5 px-4 text-end font-medium">{t.comparison.avgSystolic}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-mono-num tabular-nums">
              {activeRows.map((row) => (
                <tr key={row.group} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                  <td className="py-3 px-4 font-sans font-medium text-slate-900 dark:text-slate-100">
                    {row.group}
                  </td>
                  <td className="py-3 px-3 text-end text-slate-700 dark:text-slate-300">{row.totalExams}</td>
                  <td className="py-3 px-3 text-end font-semibold text-slate-900 dark:text-white">
                    {row.abnormalRatePct}%
                  </td>
                  <td className="py-3 px-3 text-end text-slate-700 dark:text-slate-300">
                    {row.hypertensionRatePct}%
                  </td>
                  <td className="py-3 px-3 text-end text-slate-700 dark:text-slate-300">
                    {row.audiometryRatePct}%
                  </td>
                  <td className="py-3 px-3 text-end text-slate-700 dark:text-slate-300">
                    {row.spirometryRatePct}%
                  </td>
                  <td className="py-3 px-3 text-end text-slate-700 dark:text-slate-300">
                    {row.metabolicRatePct}%
                  </td>
                  <td className="py-3 px-3 text-end text-slate-700 dark:text-slate-300">
                    {row.avgBmi ?? "—"}
                  </td>
                  <td className="py-3 px-4 text-end text-slate-700 dark:text-slate-300">
                    {row.avgSystolic ? `${row.avgSystolic} mmHg` : "—"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
