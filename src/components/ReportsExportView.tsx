import React, { useMemo, useState } from "react";
import { Archive, Download, FileCode, FileSpreadsheet, FileText, Loader2, Printer, Shield } from "lucide-react";
import type {
  AnalyticsSummary,
  ExamRecord,
  GeneratedReportResult,
  Language,
  UserRole,
} from "../types/occupationalHealth";
import type { TranslationDict } from "../i18n/translations";
import {
  downloadProjectSourceZip,
  exportRecordsToCsv,
  exportStandaloneHtmlReport,
  exportStructuredPdf,
  exportWorkbookToExcel,
  type ReportFormat,
} from "../engine/reportExporter";
import { anonymizeEmployeeId, generateLocalClinicalReport } from "../engine/medicalAnalytics";

interface ReportsExportViewProps {
  records: ExamRecord[];
  summary: AnalyticsSummary;
  aiReport: GeneratedReportResult | null;
  userRole: UserRole;
  t: TranslationDict;
  lang: Language;
}

export const ReportsExportView: React.FC<ReportsExportViewProps> = ({
  records,
  summary,
  aiReport,
  userRole,
  t,
  lang,
}) => {
  const [format, setFormat] = useState<ReportFormat>("executive");
  const [reportLang, setReportLang] = useState<Language>(lang);
  const mustAnonymize = userRole !== "physician";
  const [anonymizeIds, setAnonymizeIds] = useState<boolean>(true);
  const [zipLoading, setZipLoading] = useState<boolean>(false);
  const [zipError, setZipError] = useState<string | null>(null);

  const handleDownloadSource = async () => {
    setZipLoading(true);
    setZipError(null);
    try {
      await downloadProjectSourceZip();
    } catch (err) {
      setZipError(
        err instanceof Error
          ? err.message
          : lang === "fa"
            ? "خطا در آماده‌سازی فایل ZIP پروژه."
            : "Failed to download project ZIP."
      );
    } finally {
      setZipLoading(false);
    }
  };

  const effectiveAnonymize = mustAnonymize || anonymizeIds;
  const isFaDoc = reportLang === "fa";

  const activeSynthesis = useMemo(() => {
    if (aiReport && aiReport.language === reportLang) return aiReport.report;
    return generateLocalClinicalReport(summary, reportLang);
  }, [aiReport, reportLang, summary]);

  const idMap = useMemo(() => new Map<string, string>(), [records]);

  const handlePrintPdf = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      <div className="no-print">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          {t.reports.title}
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">{t.reports.subtitle}</p>
      </div>

      {/* Report Configuration & Export Controls */}
      <div className="no-print rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Report Format */}
          <div>
            <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1.5">
              {t.reports.formatLabel}
            </label>
            <div className="grid grid-cols-1 gap-1.5">
              <button
                type="button"
                onClick={() => {
                  setFormat("executive");
                  setAnonymizeIds(true);
                }}
                className={`px-3 py-2 rounded-lg border text-xs font-medium text-start cursor-pointer transition-colors ${
                  format === "executive"
                    ? "bg-slate-900 dark:bg-teal-600 text-white border-slate-900 dark:border-teal-600"
                    : "bg-slate-50 dark:bg-slate-950 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800"
                }`}
              >
                {t.reports.executiveFormat}
              </button>
              <button
                type="button"
                onClick={() => setFormat("detailed")}
                className={`px-3 py-2 rounded-lg border text-xs font-medium text-start cursor-pointer transition-colors ${
                  format === "detailed"
                    ? "bg-slate-900 dark:bg-teal-600 text-white border-slate-900 dark:border-teal-600"
                    : "bg-slate-50 dark:bg-slate-950 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800"
                }`}
              >
                {t.reports.detailedFormat}
              </button>
            </div>
          </div>

          {/* Report Language */}
          <div>
            <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1.5">
              {t.reports.reportLang}
            </label>
            <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 w-full">
              <button
                type="button"
                onClick={() => setReportLang("en")}
                className={`flex-1 py-1.5 text-xs font-medium rounded-md cursor-pointer transition-colors ${
                  reportLang === "en"
                    ? "bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs"
                    : "text-slate-600 dark:text-slate-400"
                }`}
              >
                English (LTR)
              </button>
              <button
                type="button"
                onClick={() => setReportLang("fa")}
                className={`flex-1 py-1.5 text-xs font-medium rounded-md cursor-pointer transition-colors ${
                  reportLang === "fa"
                    ? "bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs"
                    : "text-slate-600 dark:text-slate-400"
                }`}
              >
                فارسی (RTL)
              </button>
            </div>
          </div>

          {/* Anonymization Toggle */}
          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-slate-500 dark:text-slate-400">
              {isFaDoc ? "محرمانگی شناسه کارکنان" : "Employee Privacy Protection"}
            </label>
            <label className="flex items-start gap-2.5 text-xs text-slate-800 dark:text-slate-200 cursor-pointer">
              <input
                type="checkbox"
                checked={effectiveAnonymize}
                disabled={mustAnonymize}
                onChange={(e) => setAnonymizeIds(e.target.checked)}
                className="mt-0.5 rounded border-slate-300 text-teal-600"
              />
              <div>
                <div className="font-medium flex items-center gap-1.5">
                  <Shield className="w-3.5 h-3.5 text-teal-600" />
                  <span>{t.reports.anonymizeIds}</span>
                </div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                  {t.reports.anonymizeDesc}
                </p>
              </div>
            </label>
          </div>
        </div>

        {/* Export Action Buttons */}
        <div className="flex flex-wrap items-center gap-2.5 pt-4 border-t border-slate-100 dark:border-slate-800">
          <button
            type="button"
            onClick={handlePrintPdf}
            className="px-4 py-2 rounded-lg bg-slate-900 dark:bg-teal-600 hover:bg-slate-800 dark:hover:bg-teal-500 text-white text-xs font-medium flex items-center gap-2 cursor-pointer transition-colors"
          >
            <Printer className="w-4 h-4" />
            <span>{t.common.printPdf}</span>
          </button>

          <button
            type="button"
            onClick={() => exportStructuredPdf(records, summary, aiReport, format, effectiveAnonymize)}
            className="px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-medium text-slate-800 dark:text-slate-200 flex items-center gap-2 cursor-pointer transition-colors"
          >
            <FileText className="w-4 h-4 text-red-600" />
            <span>{t.common.exportPdf} (EN)</span>
          </button>

          <button
            type="button"
            onClick={() =>
              exportWorkbookToExcel(records, summary, aiReport, format, reportLang, effectiveAnonymize)
            }
            className="px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-medium text-slate-800 dark:text-slate-200 flex items-center gap-2 cursor-pointer transition-colors"
          >
            <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
            <span>{t.common.exportExcel}</span>
          </button>

          <button
            type="button"
            onClick={() => exportRecordsToCsv(records, summary, effectiveAnonymize)}
            className="px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-medium text-slate-800 dark:text-slate-200 flex items-center gap-2 cursor-pointer transition-colors"
          >
            <Download className="w-4 h-4 text-sky-600" />
            <span>{t.common.exportCsv}</span>
          </button>

          <button
            type="button"
            onClick={() =>
              exportStandaloneHtmlReport(
                records,
                summary,
                activeSynthesis,
                format,
                reportLang,
                effectiveAnonymize
              )
            }
            className="px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-medium text-slate-800 dark:text-slate-200 flex items-center gap-2 cursor-pointer transition-colors"
          >
            <FileCode className="w-4 h-4 text-teal-600" />
            <span>{lang === "fa" ? "دانلود گزارش HTML آفلاین" : "Download HTML Report"}</span>
          </button>

          <button
            type="button"
            disabled={zipLoading}
            onClick={handleDownloadSource}
            className="ms-auto px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 disabled:opacity-60 text-xs font-medium text-slate-900 dark:text-slate-100 flex items-center gap-2 cursor-pointer transition-colors"
          >
            {zipLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Archive className="w-4 h-4 text-slate-700 dark:text-slate-300" />}
            <span>{lang === "fa" ? "دانلود سورس پروژه (.zip)" : "Download Project (.zip)"}</span>
          </button>
        </div>
        {zipError && (
          <div className="text-xs text-red-600 dark:text-red-400">{zipError}</div>
        )}
      </div>

      {/* Live Printable Bilingual Report Preview Document */}
      <article
        dir={isFaDoc ? "rtl" : "ltr"}
        style={{ fontFamily: isFaDoc ? "var(--font-sans-fa)" : "var(--font-sans-en)" }}
        className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-8 space-y-6"
      >
        {/* Report Masthead */}
        <header className="pb-5 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="text-xs font-semibold text-teal-700 dark:text-teal-400">
              {isFaDoc ? "سامانه تحلیلی طب کار آکیومد" : "OccuMed Analytics"}
            </div>
            <h2 className="text-xl font-bold text-slate-900 dark:text-white mt-1">
              {format === "executive"
                ? isFaDoc
                  ? "گزارش خلاصه مدیریتی معاینات سلامت شغلی"
                  : "Executive Management Occupational Health Report"
                : isFaDoc
                  ? "گزارش تفصیلی و تخصصی معاینات طب کار"
                  : "Detailed Occupational Health Examination Report"}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              {isFaDoc ? "تاریخ تولید" : t.reports.generatedOn}: {new Date().toISOString().slice(0, 10)} ·{" "}
              {effectiveAnonymize
                ? isFaDoc
                  ? "شناسه‌های کارکنان ناشناس‌سازی شده"
                  : "Anonymized Employee IDs"
                : isFaDoc
                  ? "گزارش بالینی با شناسه کامل"
                  : "Identified Clinical Record"}
            </p>
          </div>
          <div className="text-xs text-slate-500 dark:text-slate-400 font-mono-num text-end">
            <div>
              {summary.totalEmployees} {isFaDoc ? "کارمند یکتا" : "Unique Employees"}
            </div>
            <div>
              {summary.totalExaminations} {isFaDoc ? "کل معاینات" : "Total Examinations"}
            </div>
          </div>
        </header>

        {/* Executive Summary Prose */}
        <section className="space-y-2 print-break-inside-avoid">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">
            {isFaDoc ? "۱. خلاصه مدیریتی و ارزیابی کلی" : "1. Executive Summary & Overall Assessment"}
          </h3>
          <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
            {activeSynthesis.managementSummary}
          </p>
          {format === "detailed" && (
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              {activeSynthesis.overallAssessment}
            </p>
          )}
        </section>

        {/* Key Statistics Grid */}
        <section className="grid grid-cols-2 sm:grid-cols-4 gap-3 print-break-inside-avoid">
          {[
            [isFaDoc ? "کل معاینات" : "Total Exams", String(summary.totalExaminations)],
            [isFaDoc ? "یافته‌های غیرطبیعی" : "Abnormal Rate", `${summary.abnormalRatePct}% (${summary.abnormalExams})`],
            [isFaDoc ? "بلامانع (مناسب کار)" : "Fit for Work", `${summary.fitForWorkPct}% (${summary.fitForWorkCount})`],
            [isFaDoc ? "نیازمند ارجاع تخصصی" : "Specialist Referrals", `${summary.specialistReferralCount} (${summary.specialistReferralPct}%)`],
          ].map(([k, v]) => (
            <div key={k} className="rounded-lg border border-slate-200 dark:border-slate-800 p-3">
              <div className="text-[11px] text-slate-500 dark:text-slate-400">{k}</div>
              <div className="text-sm font-bold font-mono-num text-slate-900 dark:text-white mt-1">{v}</div>
            </div>
          ))}
        </section>

        {/* Department Comparison Table */}
        <section className="space-y-2 print-break-inside-avoid">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">
            {isFaDoc ? "۲. مقایسه آماری و ریسک به تفکیک واحدها" : "2. Departmental Comparison & Risk Profile"}
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-400">
                  <th className="py-2 px-2 text-start">{isFaDoc ? "واحد" : "Department"}</th>
                  <th className="py-2 px-2 text-end">{isFaDoc ? "تعداد" : "Exams"}</th>
                  <th className="py-2 px-2 text-end">{isFaDoc ? "اختلال %" : "Abnormal %"}</th>
                  <th className="py-2 px-2 text-end">{isFaDoc ? "پرفشاری %" : "HTN %"}</th>
                  <th className="py-2 px-2 text-end">{isFaDoc ? "شنوایی %" : "Audio %"}</th>
                  <th className="py-2 px-2 text-end">{isFaDoc ? "اسپیرومتری %" : "Spiro %"}</th>
                  <th className="py-2 px-2 text-end">{isFaDoc ? "شاخص ریسک" : "Risk Index"}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-mono-num">
                {summary.departmentStats.map((d) => (
                  <tr key={d.department}>
                    <td className="py-2 px-2 font-sans font-medium text-slate-900 dark:text-slate-100">
                      {d.department}
                    </td>
                    <td className="py-2 px-2 text-end">{d.totalExams}</td>
                    <td className="py-2 px-2 text-end font-semibold">{d.abnormalRatePct}%</td>
                    <td className="py-2 px-2 text-end">{d.hypertensionRatePct}%</td>
                    <td className="py-2 px-2 text-end">{d.audiometryAbnormalPct}%</td>
                    <td className="py-2 px-2 text-end">{d.spirometryAbnormalPct}%</td>
                    <td className="py-2 px-2 text-end font-semibold">{d.riskScore}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Top Findings */}
        <section className="space-y-2 print-break-inside-avoid">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">
            {isFaDoc ? "۳. یافته‌های غیرطبیعی کلیدی و پیگیری" : "3. Key Abnormal Screening Findings & Follow-up"}
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-400">
                  <th className="py-2 px-2 text-start">{isFaDoc ? "شاخص پزشکی" : "Indicator"}</th>
                  <th className="py-2 px-2 text-end">{isFaDoc ? "فراوانی" : "Affected"}</th>
                  <th className="py-2 px-2 text-end">{isFaDoc ? "شیوع" : "Prevalence"}</th>
                  <th className="py-2 px-2 text-start">{isFaDoc ? "اولویت" : "Priority"}</th>
                  <th className="py-2 px-2 text-start">{isFaDoc ? "اقدام پیشنهادی" : "Follow-up Action"}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {summary.top10Abnormalities.slice(0, format === "executive" ? 6 : 10).map((a) => (
                  <tr key={a.code}>
                    <td className="py-2 px-2 font-medium text-slate-900 dark:text-slate-100">
                      {isFaDoc ? a.labelFa : a.labelEn}
                    </td>
                    <td className="py-2 px-2 text-end font-mono-num">
                      {a.affectedCount}/{a.examinedCount}
                    </td>
                    <td className="py-2 px-2 text-end font-mono-num font-semibold">{a.prevalencePct}%</td>
                    <td className="py-2 px-2 whitespace-nowrap">{a.priority}</td>
                    <td className="py-2 px-2 text-slate-600 dark:text-slate-400">
                      {isFaDoc ? a.suggestedFollowUpFa : a.suggestedFollowUpEn}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Risk Analysis & Recommendations */}
        <section className="space-y-2 print-break-inside-avoid">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">
            {isFaDoc ? "۴. ارزیابی ریسک و توصیه‌های پیشگیرانه" : "4. Occupational Risk Assessment & Recommendations"}
          </h3>
          <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
            {activeSynthesis.occupationalRiskAssessment}
          </p>
          <ul className="list-disc ps-5 space-y-1 text-xs text-slate-700 dark:text-slate-300 leading-relaxed pt-1">
            {[
              ...activeSynthesis.recommendations.employeeFollowUp.slice(0, 1),
              ...activeSynthesis.recommendations.noiseMonitoring.slice(0, 1),
              ...activeSynthesis.recommendations.respiratoryProtection.slice(0, 1),
              ...activeSynthesis.recommendations.ergonomicImprovements.slice(0, 1),
              ...activeSynthesis.recommendations.healthPromotion.slice(0, 1),
            ].map((rec, i) => (
              <li key={i}>{rec}</li>
            ))}
          </ul>
        </section>

        {/* Detailed Cohort Appendix (Detailed Format Only) */}
        {format === "detailed" && (
          <section className="space-y-2 print-page-break">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              {isFaDoc
                ? "۵. پیوست فهرست معاینات (۳۰ رکورد نخست)"
                : "5. Examination Register Appendix (First 30 Records)"}
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full text-[11px] border-collapse">
                <thead>
                  <tr className="border-b border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-400">
                    <th className="py-1.5 px-2 text-start">{isFaDoc ? "شناسه" : "ID"}</th>
                    <th className="py-1.5 px-2 text-start">{isFaDoc ? "واحد" : "Department"}</th>
                    <th className="py-1.5 px-2 text-start">{isFaDoc ? "تاریخ" : "Date"}</th>
                    <th className="py-1.5 px-2 text-end">BMI</th>
                    <th className="py-1.5 px-2 text-end">BP</th>
                    <th className="py-1.5 px-2 text-end">FBS</th>
                    <th className="py-1.5 px-2 text-start">{isFaDoc ? "تناسب شغلی" : "Fitness"}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-mono-num">
                  {records.slice(0, 30).map((r) => {
                    const ev = summary.evaluationsMap[r.id];
                    return (
                      <tr key={r.id}>
                        <td className="py-1.5 px-2">
                          {effectiveAnonymize ? anonymizeEmployeeId(r.employeeId, idMap) : r.employeeId}
                        </td>
                        <td className="py-1.5 px-2 font-sans">{r.department || "—"}</td>
                        <td className="py-1.5 px-2">{r.examDate}</td>
                        <td className="py-1.5 px-2 text-end">{ev?.computedBmi ?? "—"}</td>
                        <td className="py-1.5 px-2 text-end">
                          {r.systolicBP ? `${r.systolicBP}/${r.diastolicBP}` : "—"}
                        </td>
                        <td className="py-1.5 px-2 text-end">{r.fbs ?? "—"}</td>
                        <td className="py-1.5 px-2 font-sans">{r.fitnessStatus || "—"}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>
        )}

        <footer className="pt-4 border-t border-slate-200 dark:border-slate-800 text-[11px] text-slate-500 dark:text-slate-400">
          {isFaDoc
            ? "محرمانه — گزارش تحلیلی طب کار. یافته‌های غربالگری و ارتباطات آماری جایگزین تشخیص قطعی پزشک متخصص نیستند."
            : t.reports.confidentialNotice}
        </footer>
      </article>
    </div>
  );
};
