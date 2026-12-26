import React, { useMemo, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Cpu,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import type {
  AnalyticsSummary,
  GeneratedReportResult,
  Language,
  PriorityLevel,
} from "../types/occupationalHealth";
import type { TranslationDict } from "../i18n/translations";
import {
  buildAnonymizedPayload,
  generateLocalClinicalReport,
} from "../engine/medicalAnalytics";

interface AIAnalysisViewProps {
  summary: AnalyticsSummary;
  reportResult: GeneratedReportResult | null;
  onReportGenerated: (result: GeneratedReportResult) => void;
  t: TranslationDict;
  lang: Language;
}

function priorityStyle(p: PriorityLevel): string {
  switch (p) {
    case "Urgent Clinical Review":
      return "text-red-700 dark:text-red-400 font-semibold";
    case "High Priority":
      return "text-orange-700 dark:text-orange-400 font-semibold";
    case "Moderate Priority":
      return "text-amber-700 dark:text-amber-400 font-medium";
    default:
      return "text-slate-600 dark:text-slate-400";
  }
}

export const AIAnalysisView: React.FC<AIAnalysisViewProps> = ({
  summary,
  reportResult,
  onReportGenerated,
  t,
  lang,
}) => {
  const [authorized, setAuthorized] = useState(false);
  const [showPayload, setShowPayload] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const anonymizedPayload = useMemo(() => buildAnonymizedPayload(summary), [summary]);

  const handleGenerateAI = async () => {
    if (!authorized) return;
    setLoading(true);
    setErrorMsg(null);
    try {
      const response = await fetch("/api/ai/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          anonymizedSummary: anonymizedPayload,
          language: lang,
          authorized: true,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data?.error || `Request failed (${response.status})`);
      }
      onReportGenerated(data as GeneratedReportResult);
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : "Unable to contact AI analysis service. Check server configuration or use Offline Clinical Rule Synthesis."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateLocal = () => {
    setErrorMsg(null);
    const local = generateLocalClinicalReport(summary, lang);
    onReportGenerated({
      source: "local_clinical_engine",
      generatedAt: new Date().toISOString(),
      language: lang,
      report: local,
    });
  };

  const report = reportResult?.report;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          {t.ai.title}
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">{t.ai.subtitle}</p>
      </div>

      {/* Explicit Privacy & Authorization Control Panel */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
        <div className="flex items-start gap-3">
          <Lock className="w-5 h-5 text-teal-700 dark:text-teal-400 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
              {t.ai.privacyGateTitle}
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              {t.ai.privacyGateDesc}
            </p>
          </div>
        </div>

        <label className="flex items-start gap-2.5 text-xs text-slate-800 dark:text-slate-200 cursor-pointer select-none">
          <input
            type="checkbox"
            checked={authorized}
            onChange={(e) => setAuthorized(e.target.checked)}
            className="mt-0.5 rounded border-slate-300 dark:border-slate-700 text-teal-600"
          />
          <span className="font-medium">{t.ai.authorizeCheckbox}</span>
        </label>

        <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-slate-100 dark:border-slate-800">
          <button
            type="button"
            disabled={!authorized || loading || summary.totalExaminations === 0}
            onClick={handleGenerateAI}
            className="px-4 py-2 rounded-lg bg-slate-900 dark:bg-teal-600 hover:bg-slate-800 dark:hover:bg-teal-500 disabled:opacity-45 disabled:cursor-not-allowed text-white text-xs font-medium flex items-center gap-2 cursor-pointer transition-colors"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
            <span>{loading ? t.ai.generating : t.ai.generateAiReport}</span>
          </button>

          <button
            type="button"
            disabled={loading || summary.totalExaminations === 0}
            onClick={handleGenerateLocal}
            className="px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-medium text-slate-800 dark:text-slate-200 flex items-center gap-2 cursor-pointer transition-colors"
          >
            <Cpu className="w-4 h-4 text-teal-700 dark:text-teal-400" />
            <span>{t.ai.generateLocalReport}</span>
          </button>

          <button
            type="button"
            onClick={() => setShowPayload((v) => !v)}
            className="ms-auto px-3 py-1.5 rounded-lg text-xs text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white flex items-center gap-1.5 cursor-pointer"
          >
            {showPayload ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
            <span>{showPayload ? t.ai.hidePayload : t.ai.inspectPayload}</span>
          </button>
        </div>

        {showPayload && (
          <pre
            dir="ltr"
            className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-3 text-[11px] font-mono-num text-slate-700 dark:text-slate-300 overflow-x-auto max-h-64"
          >
            {JSON.stringify(anonymizedPayload, null, 2)}
          </pre>
        )}

        {errorMsg && (
          <div className="rounded-lg border border-red-200 dark:border-red-900 bg-red-50 dark:bg-red-950/30 px-3.5 py-2.5 text-xs text-red-700 dark:text-red-300 flex items-start gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{errorMsg}</span>
          </div>
        )}
      </div>

      {/* Rendered 7-Section Occupational Health Report */}
      {report && reportResult && (
        <div className="space-y-5">
          {/* Source Attribution Banner */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-5 py-3.5 flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2 font-medium text-slate-900 dark:text-white">
              {reportResult.source === "ai" ? (
                <ShieldCheck className="w-4 h-4 text-teal-600" />
              ) : (
                <CheckCircle2 className="w-4 h-4 text-sky-600" />
              )}
              <span>
                {reportResult.source === "ai" ? t.ai.sourceAi : t.ai.sourceLocal}
              </span>
            </div>
            <span className="text-slate-500 dark:text-slate-400 font-mono-num">
              {new Date(reportResult.generatedAt).toLocaleString()}
            </span>
          </div>

          {/* G. Management Summary (Top Executive Placement) */}
          <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-2">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
              {t.ai.sections.g}
            </h2>
            <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
              {report.managementSummary}
            </p>
          </section>

          {/* A. Overall Health Assessment */}
          <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-2">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
              {t.ai.sections.a}
            </h2>
            <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
              {report.overallAssessment}
            </p>
          </section>

          {/* B. Key Medical Findings */}
          <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800">
              <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                {t.ai.sections.b}
              </h2>
            </div>
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {report.keyMedicalFindings.map((item, idx) => (
                <div key={idx} className="px-5 py-3.5 text-xs space-y-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-semibold text-slate-900 dark:text-slate-100 text-sm">
                      {item.indicator}
                    </span>
                    <span className="text-slate-500 dark:text-slate-400 font-mono-num">
                      {item.prevalenceSummary} · {item.classificationType}
                    </span>
                  </div>
                  <p className="text-slate-600 dark:text-slate-400 leading-relaxed">{item.clinicalNote}</p>
                </div>
              ))}
            </div>
          </section>

          {/* C. Departmental Risk Analysis & D. Occupational Health Risk Assessment */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3">
              <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                {t.ai.sections.c}
              </h2>
              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {report.departmentalRiskAnalysis.map((dept, idx) => (
                  <div key={idx} className="py-3 first:pt-0 last:pb-0 text-xs space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-slate-900 dark:text-slate-100">
                        {dept.department}
                      </span>
                      <span className="text-slate-500 dark:text-slate-400 font-medium">
                        {dept.riskLevel}
                      </span>
                    </div>
                    <p className="text-slate-600 dark:text-slate-400 leading-relaxed">{dept.summary}</p>
                    {dept.notableIndicators.length > 0 && (
                      <div className="text-[11px] text-teal-700 dark:text-teal-400">
                        {dept.notableIndicators.join(" · ")}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </section>

            <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3">
              <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                {t.ai.sections.d}
              </h2>
              <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                {report.occupationalRiskAssessment}
              </p>
              <div className="pt-3 border-t border-slate-100 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                {report.methodologicalDisclaimer}
              </div>
            </section>
          </div>

          {/* E. Priority Findings */}
          <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800">
              <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                {t.ai.sections.e}
              </h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 text-slate-500 dark:text-slate-400">
                    <th className="py-2.5 px-4 text-start font-medium">{t.records.priority}</th>
                    <th className="py-2.5 px-3 text-start font-medium">{lang === "fa" ? "عنوان یافته" : "Finding"}</th>
                    <th className="py-2.5 px-3 text-start font-medium">{t.dashboard.affectedEmployees}</th>
                    <th className="py-2.5 px-4 text-start font-medium">{t.dashboard.suggestedFollowUp}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {report.priorityFindings.map((pf, idx) => (
                    <tr key={idx}>
                      <td className={`py-3 px-4 align-top whitespace-nowrap ${priorityStyle(pf.priority)}`}>
                        {pf.priority}
                      </td>
                      <td className="py-3 px-3 align-top">
                        <div className="font-medium text-slate-900 dark:text-slate-100">{pf.title}</div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                          {pf.rationale}
                        </div>
                      </td>
                      <td className="py-3 px-3 align-top font-mono-num text-slate-700 dark:text-slate-300 whitespace-nowrap">
                        {pf.affectedSummary}
                      </td>
                      <td className="py-3 px-4 align-top text-slate-600 dark:text-slate-300 leading-relaxed">
                        {pf.recommendedAction}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* F. Recommendations across all 8 Occupational Health domains */}
          <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
              {t.ai.sections.f}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {(
                Object.keys(t.ai.recLabels) as Array<keyof typeof t.ai.recLabels>
              ).map((recKey) => {
                const items = report.recommendations[recKey] || [];
                return (
                  <div key={recKey} className="space-y-1.5">
                    <h3 className="text-xs font-semibold text-teal-800 dark:text-teal-400">
                      {t.ai.recLabels[recKey]}
                    </h3>
                    <ul className="space-y-1 text-xs text-slate-700 dark:text-slate-300 list-disc ps-4 leading-relaxed">
                      {items.map((line, i) => (
                        <li key={i}>{line}</li>
                      ))}
                    </ul>
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      )}
    </div>
  );
};
