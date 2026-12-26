import React, { useMemo, useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  Eye,
  Pencil,
  Shield,
  Trash2,
  X,
} from "lucide-react";
import type {
  AnalyticsSummary,
  ExamRecord,
  Language,
  UserRole,
} from "../types/occupationalHealth";
import type { TranslationDict } from "../i18n/translations";
import { anonymizeEmployeeId } from "../engine/medicalAnalytics";

interface RecordsManagerViewProps {
  records: ExamRecord[];
  summary: AnalyticsSummary;
  userRole: UserRole;
  t: TranslationDict;
  lang: Language;
  onEditRecord: (record: ExamRecord) => void;
  onDeleteRecord: (id: string) => void;
}

export const RecordsManagerView: React.FC<RecordsManagerViewProps> = ({
  records,
  summary,
  userRole,
  t,
  lang,
  onEditRecord,
  onDeleteRecord,
}) => {
  const isFa = lang === "fa";
  const [tab, setTab] = useState<"registry" | "quality">("registry");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const maskPhi = userRole !== "physician";
  const idMap = useMemo(() => new Map<string, string>(), [records]);

  const selectedRecord = useMemo(
    () => records.find((r) => r.id === selectedId) ?? null,
    [records, selectedId]
  );

  const displayId = (empId: string) => (maskPhi ? anonymizeEmployeeId(empId, idMap) : empId);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            {t.records.title}
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">{t.records.subtitle}</p>
        </div>

        <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
          <button
            type="button"
            onClick={() => setTab("registry")}
            className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap cursor-pointer transition-colors ${
              tab === "registry"
                ? "bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs"
                : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200"
            }`}
          >
            {t.records.tabRegistry} ({records.length})
          </button>
          <button
            type="button"
            onClick={() => setTab("quality")}
            className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap cursor-pointer transition-colors ${
              tab === "quality"
                ? "bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs"
                : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200"
            }`}
          >
            {t.records.tabQuality} ({summary.dataQualityIssues.length})
          </button>
        </div>
      </div>

      {/* RBAC Privacy Notice */}
      {maskPhi && (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100/70 dark:bg-slate-900 px-4 py-3 text-xs text-slate-700 dark:text-slate-300 flex items-center gap-2.5">
          <Shield className="w-4 h-4 text-teal-700 dark:text-teal-400 shrink-0" />
          <span>{t.records.rbacNotice}</span>
        </div>
      )}

      {/* TAB 1: EXAMINATION REGISTRY TABLE */}
      {tab === "registry" && (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 text-slate-500 dark:text-slate-400">
                  <th className="py-2.5 px-4 text-start font-medium">{t.records.employeeId}</th>
                  <th className="py-2.5 px-3 text-start font-medium">{t.records.fullName}</th>
                  <th className="py-2.5 px-3 text-start font-medium">{t.common.department}</th>
                  <th className="py-2.5 px-3 text-start font-medium">{t.records.examDate}</th>
                  <th className="py-2.5 px-3 text-end font-medium">{t.records.bmi}</th>
                  <th className="py-2.5 px-3 text-end font-medium">{t.records.bp}</th>
                  <th className="py-2.5 px-3 text-end font-medium">{t.records.fbs}</th>
                  <th className="py-2.5 px-3 text-start font-medium">{t.common.fitnessStatus}</th>
                  <th className="py-2.5 px-3 text-start font-medium">{t.records.priority}</th>
                  <th className="py-2.5 px-4 text-end font-medium">{t.records.actions}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {records.map((rec) => {
                  const ev = summary.evaluationsMap[rec.id];
                  const isDeleting = confirmDeleteId === rec.id;
                  return (
                    <tr key={rec.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40">
                      <td className="py-2.5 px-4 font-mono-num font-medium text-slate-900 dark:text-slate-100 whitespace-nowrap">
                        {displayId(rec.employeeId)}
                      </td>
                      <td className="py-2.5 px-3 text-slate-700 dark:text-slate-300 whitespace-nowrap">
                        {maskPhi ? (
                          <span className="text-slate-400 italic">{t.common.privacyMasked}</span>
                        ) : (
                          rec.fullName || "—"
                        )}
                      </td>
                      <td className="py-2.5 px-3 text-slate-700 dark:text-slate-300">
                        <div>{rec.department || "—"}</div>
                        <div className="text-[11px] text-slate-400 truncate max-w-[160px]">
                          {rec.jobTitle || ""}
                        </div>
                      </td>
                      <td className="py-2.5 px-3 font-mono-num text-slate-600 dark:text-slate-400 whitespace-nowrap">
                        {rec.examDate}
                      </td>
                      <td className="py-2.5 px-3 text-end font-mono-num tabular-nums text-slate-800 dark:text-slate-200">
                        {ev?.computedBmi ?? "—"}
                      </td>
                      <td className="py-2.5 px-3 text-end font-mono-num tabular-nums text-slate-800 dark:text-slate-200 whitespace-nowrap">
                        {rec.systolicBP && rec.diastolicBP ? `${rec.systolicBP}/${rec.diastolicBP}` : "—"}
                      </td>
                      <td className="py-2.5 px-3 text-end font-mono-num tabular-nums text-slate-800 dark:text-slate-200">
                        {rec.fbs ?? "—"}
                      </td>
                      <td className="py-2.5 px-3 text-slate-700 dark:text-slate-300 whitespace-nowrap">
                        {rec.fitnessStatus || "—"}
                      </td>
                      <td className="py-2.5 px-3 whitespace-nowrap">
                        {ev?.highestPriority ? (
                          <span
                            className={
                              ev.highestPriority === "Urgent Clinical Review"
                                ? "text-red-700 dark:text-red-400 font-semibold"
                                : ev.highestPriority === "High Priority"
                                  ? "text-orange-700 dark:text-orange-400 font-medium"
                                  : "text-amber-700 dark:text-amber-400"
                            }
                          >
                            {ev.highestPriority} ({ev.findings.length})
                          </span>
                        ) : (
                          <span className="text-emerald-700 dark:text-emerald-400">{t.common.normal}</span>
                        )}
                      </td>
                      <td className="py-2.5 px-4 text-end whitespace-nowrap">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => setSelectedId(rec.id)}
                            title={t.common.view}
                            className="p-1.5 rounded-md hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 cursor-pointer"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </button>
                          {!maskPhi && (
                            <>
                              <button
                                type="button"
                                onClick={() => onEditRecord(rec)}
                                title={t.common.edit}
                                className="p-1.5 rounded-md hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 cursor-pointer"
                              >
                                <Pencil className="w-3.5 h-3.5" />
                              </button>
                              {isDeleting ? (
                                <button
                                  type="button"
                                  onClick={() => {
                                    onDeleteRecord(rec.id);
                                    setConfirmDeleteId(null);
                                  }}
                                  className="px-2 py-1 rounded bg-red-600 text-white text-[11px] font-medium cursor-pointer"
                                >
                                  {t.common.delete}
                                </button>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteId(rec.id)}
                                  title={t.common.delete}
                                  className="p-1.5 rounded-md hover:bg-red-50 dark:hover:bg-red-950/40 text-slate-500 hover:text-red-600 cursor-pointer"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              )}
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 2: DATA QUALITY AUDIT */}
      {tab === "quality" && (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
          {summary.dataQualityIssues.length === 0 ? (
            <div className="p-10 text-center">
              <CheckCircle2 className="w-8 h-8 text-emerald-600 dark:text-emerald-400 mx-auto mb-2" />
              <div className="text-sm font-medium text-slate-900 dark:text-white">
                {t.records.noQualityIssues}
              </div>
            </div>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {summary.dataQualityIssues.map((issue, idx) => {
                const targetRec = records.find((r) => r.id === issue.recordId);
                return (
                  <div
                    key={`${issue.recordId}-${issue.field}-${idx}`}
                    className="px-5 py-3.5 flex flex-wrap items-center justify-between gap-3"
                  >
                    <div className="flex items-start gap-3">
                      <AlertTriangle
                        className={`w-4 h-4 shrink-0 mt-0.5 ${
                          issue.severity === "error" ? "text-red-600" : "text-amber-600"
                        }`}
                      />
                      <div>
                        <div className="text-xs font-medium text-slate-900 dark:text-slate-100">
                          {isFa ? issue.messageFa : issue.messageEn}
                        </div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 font-mono-num">
                          {displayId(issue.employeeId)} · {issue.department} · {issue.examDate} · Field:{" "}
                          {issue.field}
                        </div>
                      </div>
                    </div>
                    {targetRec && !maskPhi && (
                      <button
                        type="button"
                        onClick={() => onEditRecord(targetRec)}
                        className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-medium text-slate-700 dark:text-slate-200 cursor-pointer"
                      >
                        {t.common.edit}
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Clinical Dossier Side Drawer Modal */}
      {selectedRecord && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-[1px] flex justify-end"
          onClick={() => setSelectedId(null)}
        >
          <div
            className="w-full max-w-xl bg-white dark:bg-slate-900 h-full overflow-y-auto border-s border-slate-200 dark:border-slate-800 p-6 space-y-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 pb-4 border-b border-slate-200 dark:border-slate-800">
              <div>
                <h2 className="text-base font-bold text-slate-900 dark:text-white">
                  {t.records.dossierTitle}
                </h2>
                <div className="text-xs text-slate-500 dark:text-slate-400 mt-1 font-mono-num">
                  {displayId(selectedRecord.employeeId)} ·{" "}
                  {maskPhi ? t.common.privacyMasked : selectedRecord.fullName || "—"} ·{" "}
                  {selectedRecord.examDate}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedId(null)}
                className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Demographic & Exposure Summary */}
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div>
                <span className="text-slate-400 block">{t.common.department}</span>
                <span className="font-medium text-slate-900 dark:text-slate-100">
                  {selectedRecord.department || "—"} ({selectedRecord.workUnit || "—"})
                </span>
              </div>
              <div>
                <span className="text-slate-400 block">{t.common.jobTitle}</span>
                <span className="font-medium text-slate-900 dark:text-slate-100">
                  {selectedRecord.jobTitle || "—"}
                </span>
              </div>
              <div>
                <span className="text-slate-400 block">{isFa ? "سن / جنسیت / سابقه" : "Age / Gender / Tenure"}</span>
                <span className="font-mono-num text-slate-900 dark:text-slate-100">
                  {selectedRecord.age ?? "—"} yrs · {selectedRecord.gender || "—"} ·{" "}
                  {selectedRecord.yearsOfEmployment ?? "—"} yrs
                </span>
              </div>
              <div>
                <span className="text-slate-400 block">{t.common.fitnessStatus}</span>
                <span className="font-semibold text-teal-700 dark:text-teal-400">
                  {selectedRecord.fitnessStatus || "—"}
                </span>
              </div>
              <div className="col-span-2">
                <span className="text-slate-400 block">{isFa ? "مواجهه شغلی" : "Occupational Exposure"}</span>
                <span className="text-slate-800 dark:text-slate-200">
                  {selectedRecord.occupationalExposure || "—"}
                </span>
              </div>
            </div>

            {/* Automated Clinical Screening Findings */}
            <div className="pt-4 border-t border-slate-200 dark:border-slate-800">
              <h3 className="text-xs font-semibold text-slate-900 dark:text-white mb-2.5">
                {t.records.findingsCount} ({summary.evaluationsMap[selectedRecord.id]?.findings.length ?? 0})
              </h3>
              {(summary.evaluationsMap[selectedRecord.id]?.findings.length ?? 0) === 0 ? (
                <div className="text-xs text-emerald-700 dark:text-emerald-400">
                  {isFa
                    ? "تمامی شاخص‌های اندازه‌گیری‌شده در محدوده مرجع قرار دارند."
                    : "All measured clinical indicators are within configured screening reference intervals."}
                </div>
              ) : (
                <div className="divide-y divide-slate-100 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-lg">
                  {summary.evaluationsMap[selectedRecord.id]?.findings.map((f, idx) => (
                    <div key={`${f.code}-${idx}`} className="p-3 flex items-center justify-between gap-2 text-xs">
                      <div>
                        <div className="font-medium text-slate-900 dark:text-slate-100">
                          {isFa ? f.labelFa : f.labelEn}
                        </div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400">
                          {f.valueDisplay} · {f.evidenceType}
                        </div>
                      </div>
                      <span className="font-semibold text-amber-700 dark:text-amber-400 shrink-0">
                        {f.severity}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Lab & Exam Measurements */}
            <div className="pt-4 border-t border-slate-200 dark:border-slate-800">
              <h3 className="text-xs font-semibold text-slate-900 dark:text-white mb-2.5">
                {isFa ? "مقادیر بالینی و آزمایشگاهی" : "Measured Vitals, Labs & Screenings"}
              </h3>
              <div className="grid grid-cols-3 gap-2.5 text-xs font-mono-num">
                {[
                  ["BMI", summary.evaluationsMap[selectedRecord.id]?.computedBmi ?? "—"],
                  ["BP", selectedRecord.systolicBP ? `${selectedRecord.systolicBP}/${selectedRecord.diastolicBP}` : "—"],
                  ["FBS", selectedRecord.fbs ?? "—"],
                  ["Hb / Hct", selectedRecord.hemoglobin ? `${selectedRecord.hemoglobin} / ${selectedRecord.hematocrit ?? "—"}` : "—"],
                  ["WBC / Plt", selectedRecord.wbc ? `${selectedRecord.wbc} / ${selectedRecord.platelets ?? "—"}` : "—"],
                  ["AST / ALT", selectedRecord.ast ? `${selectedRecord.ast} / ${selectedRecord.alt ?? "—"}` : "—"],
                  ["Cr / BUN", selectedRecord.creatinine ? `${selectedRecord.creatinine} / ${selectedRecord.bun ?? "—"}` : "—"],
                  ["TC / LDL", selectedRecord.cholesterol ? `${selectedRecord.cholesterol} / ${selectedRecord.ldl ?? "—"}` : "—"],
                  ["HDL / TG", selectedRecord.hdl ? `${selectedRecord.hdl} / ${selectedRecord.triglycerides ?? "—"}` : "—"],
                  ["Audiometry", selectedRecord.audiometryStatus ?? "—"],
                  ["Spirometry", selectedRecord.spirometryPattern ?? selectedRecord.spirometryStatus ?? "—"],
                  ["FEV1/FVC", selectedRecord.fev1FvcRatio ? `${selectedRecord.fev1FvcRatio}%` : "—"],
                  ["Vision", selectedRecord.visionStatus ?? "—"],
                  ["MSK", selectedRecord.musculoskeletalStatus ?? "—"],
                  ["ECG / CXR", `${selectedRecord.ecgStatus ?? "—"} / ${selectedRecord.chestXrayStatus ?? "—"}`],
                ].map(([k, v]) => (
                  <div key={String(k)} className="rounded-lg border border-slate-100 dark:border-slate-800 p-2">
                    <div className="text-[10px] font-sans text-slate-400">{k}</div>
                    <div className="font-medium text-slate-900 dark:text-slate-100 mt-0.5">{String(v)}</div>
                  </div>
                ))}
              </div>
            </div>

            {selectedRecord.finalAssessment && (
              <div className="pt-4 border-t border-slate-200 dark:border-slate-800 text-xs">
                <span className="text-slate-400 block mb-1">{isFa ? "نظریه پزشک" : "Final Assessment"}</span>
                <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
                  {selectedRecord.finalAssessment}
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
