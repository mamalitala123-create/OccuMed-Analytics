import React, { useState } from "react";
import { Archive, CheckCircle2, Download, Loader2, RotateCcw, Shield, Trash2 } from "lucide-react";
import type {
  ClinicalReferenceRanges,
  ExamRecord,
  Language,
  UserRole,
} from "../types/occupationalHealth";
import type { TranslationDict } from "../i18n/translations";
import { DEFAULT_REFERENCE_RANGES } from "../engine/referenceRanges";
import { downloadProjectSourceZip } from "../engine/reportExporter";

interface ClinicalSettingsViewProps {
  ranges: ClinicalReferenceRanges;
  onSaveRanges: (next: ClinicalReferenceRanges) => void;
  userRole: UserRole;
  onChangeRole: (role: UserRole) => void;
  records: ExamRecord[];
  onClearAllData: () => void;
  onLoadDemo: () => void;
  t: TranslationDict;
  lang: Language;
}

export const ClinicalSettingsView: React.FC<ClinicalSettingsViewProps> = ({
  ranges,
  onSaveRanges,
  userRole,
  onChangeRole,
  records,
  onClearAllData,
  onLoadDemo,
  t,
  lang,
}) => {
  const isFa = lang === "fa";
  const [draft, setDraft] = useState<ClinicalReferenceRanges>(ranges);
  const [savedToast, setSavedToast] = useState(false);
  const [confirmErase, setConfirmErase] = useState(false);
  const [zipLoading, setZipLoading] = useState(false);

  const handleDownloadZip = async () => {
    setZipLoading(true);
    try {
      await downloadProjectSourceZip();
    } finally {
      setZipLoading(false);
    }
  };

  const updateGroup = <K extends keyof ClinicalReferenceRanges>(
    group: K,
    field: keyof ClinicalReferenceRanges[K],
    value: string
  ) => {
    const num = Number(value);
    if (!Number.isFinite(num)) return;
    setDraft((prev) => ({
      ...prev,
      [group]: {
        ...prev[group],
        [field]: num,
      },
    }));
  };

  const handleApply = () => {
    onSaveRanges(draft);
    setSavedToast(true);
    setTimeout(() => setSavedToast(false), 3000);
  };

  const handleReset = () => {
    setDraft(DEFAULT_REFERENCE_RANGES);
    onSaveRanges(DEFAULT_REFERENCE_RANGES);
    setSavedToast(true);
    setTimeout(() => setSavedToast(false), 3000);
  };

  const handleBackupJson = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      recordCount: records.length,
      referenceRanges: ranges,
      records,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `OccuMed_Backup_${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const inputCls =
    "h-8 w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 text-xs font-mono-num text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-teal-600/30";
  const labelCls = "block text-[11px] text-slate-500 dark:text-slate-400 mb-1";

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          {t.settings.title}
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">{t.settings.subtitle}</p>
      </div>

      {/* RBAC & Data Governance Card */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
        <div className="flex items-start gap-3">
          <Shield className="w-5 h-5 text-teal-700 dark:text-teal-400 shrink-0 mt-0.5" />
          <div>
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
              {t.settings.privacyTitle}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {t.settings.privacyDesc}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-2">
          {(
            [
              {
                id: "physician",
                label: t.common.roles.physician,
                desc: isFa
                  ? "دسترسی کامل به نام، کد پرسنلی، ویرایش و حذف پرونده‌های پزشکی"
                  : "Full clinical access to names, employee IDs, editing, and clinical notes.",
              },
              {
                id: "hse_manager",
                label: t.common.roles.hse_manager,
                desc: isFa
                  ? "نمایش شناسه‌های ناشناس‌سازی‌شده؛ مخفی‌سازی نام کارکنان در جداول و گزارش‌ها"
                  : "Names masked, anonymized cohort IDs enforced across registry and exports.",
              },
              {
                id: "analyst",
                label: t.common.roles.analyst,
                desc: isFa
                  ? "دسترسی صرفاً آماری و ناشناس جهت تحلیل اپیدمیولوژیک و روندها"
                  : "Read-only anonymized statistical access for epidemiological analysis.",
              },
            ] as const
          ).map((r) => (
            <button
              key={r.id}
              type="button"
              onClick={() => onChangeRole(r.id)}
              className={`p-3.5 rounded-xl border text-start cursor-pointer transition-colors ${
                userRole === r.id
                  ? "border-teal-600 bg-teal-50/50 dark:bg-teal-950/30"
                  : "border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/40"
              }`}
            >
              <div className="text-xs font-semibold text-slate-900 dark:text-white">{r.label}</div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                {r.desc}
              </div>
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleBackupJson}
              className="px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-medium text-slate-700 dark:text-slate-200 flex items-center gap-1.5 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>{t.settings.backupJson}</span>
            </button>
            <button
              type="button"
              disabled={zipLoading}
              onClick={handleDownloadZip}
              className="px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-60 text-xs font-medium text-slate-700 dark:text-slate-200 flex items-center gap-1.5 cursor-pointer"
            >
              {zipLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Archive className="w-3.5 h-3.5" />}
              <span>{isFa ? "دانلود سورس کامل پروژه (.zip)" : "Download Project Source (.zip)"}</span>
            </button>
            <button
              type="button"
              onClick={onLoadDemo}
              className="px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-medium text-slate-700 dark:text-slate-200 cursor-pointer"
            >
              {t.common.loadDemo}
            </button>
          </div>

          <div>
            {confirmErase ? (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setConfirmErase(false)}
                  className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs text-slate-600 dark:text-slate-300 cursor-pointer"
                >
                  {t.common.cancel}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onClearAllData();
                    setConfirmErase(false);
                  }}
                  className="px-3.5 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-medium cursor-pointer"
                >
                  {t.settings.deleteAllConfirm}
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmErase(true)}
                className="px-3.5 py-2 rounded-lg border border-red-200 dark:border-red-900/60 hover:bg-red-50 dark:hover:bg-red-950/30 text-xs font-medium text-red-700 dark:text-red-400 flex items-center gap-1.5 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>{t.settings.deleteAllData}</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Configurable Clinical Reference Intervals */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
              {t.settings.referenceRangesTitle}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {t.settings.referenceRangesDesc}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleReset}
              className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-medium text-slate-600 dark:text-slate-300 flex items-center gap-1.5 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>{t.settings.resetDefaults}</span>
            </button>
            <button
              type="button"
              onClick={handleApply}
              className="px-4 py-1.5 rounded-lg bg-slate-900 dark:bg-teal-600 hover:bg-slate-800 dark:hover:bg-teal-500 text-white text-xs font-medium cursor-pointer transition-colors"
            >
              {t.settings.saveRanges}
            </button>
          </div>
        </div>

        {savedToast && (
          <div className="rounded-lg border border-emerald-200 dark:border-emerald-900 bg-emerald-50 dark:bg-emerald-950/30 px-3 py-2 text-xs text-emerald-800 dark:text-emerald-300 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4" />
            <span>{t.settings.savedNotice}</span>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 pt-2">
          {/* BMI */}
          <div className="space-y-2.5 p-3.5 rounded-lg border border-slate-100 dark:border-slate-800">
            <h3 className="text-xs font-semibold text-slate-900 dark:text-white">BMI (kg/m²)</h3>
            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className={labelCls}>Underweight &lt;</label>
                <input type="number" step="0.1" value={draft.bmi.underweightMax} onChange={(e) => updateGroup("bmi", "underweightMax", e.target.value)} className={inputCls} />
              </div>
              <div>
                <label className={labelCls}>Normal Max</label>
                <input type="number" step="0.1" value={draft.bmi.normalMax} onChange={(e) => updateGroup("bmi", "normalMax", e.target.value)} className={inputCls} />
              </div>
              <div>
                <label className={labelCls}>Overweight Max</label>
                <input type="number" step="0.1" value={draft.bmi.overweightMax} onChange={(e) => updateGroup("bmi", "overweightMax", e.target.value)} className={inputCls} />
              </div>
              <div>
                <label className={labelCls}>Obese I Max</label>
                <input type="number" step="0.1" value={draft.bmi.obese1Max} onChange={(e) => updateGroup("bmi", "obese1Max", e.target.value)} className={inputCls} />
              </div>
            </div>
          </div>

          {/* Blood Pressure */}
          <div className="space-y-2.5 p-3.5 rounded-lg border border-slate-100 dark:border-slate-800">
            <h3 className="text-xs font-semibold text-slate-900 dark:text-white">Blood Pressure (mmHg)</h3>
            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className={labelCls}>Normal Sys Max</label>
                <input type="number" value={draft.bp.normalSysMax} onChange={(e) => updateGroup("bp", "normalSysMax", e.target.value)} className={inputCls} />
              </div>
              <div>
                <label className={labelCls}>Normal Dia Max</label>
                <input type="number" value={draft.bp.normalDiaMax} onChange={(e) => updateGroup("bp", "normalDiaMax", e.target.value)} className={inputCls} />
              </div>
              <div>
                <label className={labelCls}>Stage 1 Sys Max</label>
                <input type="number" value={draft.bp.stage1SysMax} onChange={(e) => updateGroup("bp", "stage1SysMax", e.target.value)} className={inputCls} />
              </div>
              <div>
                <label className={labelCls}>Urgent Sys Min</label>
                <input type="number" value={draft.bp.urgentSysMin} onChange={(e) => updateGroup("bp", "urgentSysMin", e.target.value)} className={inputCls} />
              </div>
            </div>
          </div>

          {/* FBS & Lipids */}
          <div className="space-y-2.5 p-3.5 rounded-lg border border-slate-100 dark:border-slate-800">
            <h3 className="text-xs font-semibold text-slate-900 dark:text-white">FBS & Lipids (mg/dL)</h3>
            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className={labelCls}>FBS Normal Max</label>
                <input type="number" value={draft.fbs.normalMax} onChange={(e) => updateGroup("fbs", "normalMax", e.target.value)} className={inputCls} />
              </div>
              <div>
                <label className={labelCls}>FBS Prediab. Max</label>
                <input type="number" value={draft.fbs.prediabetesMax} onChange={(e) => updateGroup("fbs", "prediabetesMax", e.target.value)} className={inputCls} />
              </div>
              <div>
                <label className={labelCls}>Cholesterol Max</label>
                <input type="number" value={draft.lipids.cholesterolMax} onChange={(e) => updateGroup("lipids", "cholesterolMax", e.target.value)} className={inputCls} />
              </div>
              <div>
                <label className={labelCls}>LDL / TG Max</label>
                <div className="grid grid-cols-2 gap-1.5">
                  <input type="number" value={draft.lipids.ldlMax} onChange={(e) => updateGroup("lipids", "ldlMax", e.target.value)} className={inputCls} />
                  <input type="number" value={draft.lipids.triglyceridesMax} onChange={(e) => updateGroup("lipids", "triglyceridesMax", e.target.value)} className={inputCls} />
                </div>
              </div>
            </div>
          </div>

          {/* Liver & Kidney */}
          <div className="space-y-2.5 p-3.5 rounded-lg border border-slate-100 dark:border-slate-800">
            <h3 className="text-xs font-semibold text-slate-900 dark:text-white">Liver & Kidney Upper Limits</h3>
            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className={labelCls}>AST Max (U/L)</label>
                <input type="number" value={draft.liver.astMax} onChange={(e) => updateGroup("liver", "astMax", e.target.value)} className={inputCls} />
              </div>
              <div>
                <label className={labelCls}>ALT Max (U/L)</label>
                <input type="number" value={draft.liver.altMax} onChange={(e) => updateGroup("liver", "altMax", e.target.value)} className={inputCls} />
              </div>
              <div>
                <label className={labelCls}>Cr Male / Female</label>
                <div className="grid grid-cols-2 gap-1.5">
                  <input type="number" step="0.1" value={draft.kidney.creatinineMaleMax} onChange={(e) => updateGroup("kidney", "creatinineMaleMax", e.target.value)} className={inputCls} />
                  <input type="number" step="0.1" value={draft.kidney.creatinineFemaleMax} onChange={(e) => updateGroup("kidney", "creatinineFemaleMax", e.target.value)} className={inputCls} />
                </div>
              </div>
              <div>
                <label className={labelCls}>BUN Max (mg/dL)</label>
                <input type="number" value={draft.kidney.bunMax} onChange={(e) => updateGroup("kidney", "bunMax", e.target.value)} className={inputCls} />
              </div>
            </div>
          </div>

          {/* CBC */}
          <div className="space-y-2.5 p-3.5 rounded-lg border border-slate-100 dark:border-slate-800">
            <h3 className="text-xs font-semibold text-slate-900 dark:text-white">CBC Intervals</h3>
            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className={labelCls}>Hb Male Min/Max</label>
                <div className="grid grid-cols-2 gap-1.5">
                  <input type="number" step="0.1" value={draft.cbc.hbMaleMin} onChange={(e) => updateGroup("cbc", "hbMaleMin", e.target.value)} className={inputCls} />
                  <input type="number" step="0.1" value={draft.cbc.hbMaleMax} onChange={(e) => updateGroup("cbc", "hbMaleMax", e.target.value)} className={inputCls} />
                </div>
              </div>
              <div>
                <label className={labelCls}>Hb Female Min/Max</label>
                <div className="grid grid-cols-2 gap-1.5">
                  <input type="number" step="0.1" value={draft.cbc.hbFemaleMin} onChange={(e) => updateGroup("cbc", "hbFemaleMin", e.target.value)} className={inputCls} />
                  <input type="number" step="0.1" value={draft.cbc.hbFemaleMax} onChange={(e) => updateGroup("cbc", "hbFemaleMax", e.target.value)} className={inputCls} />
                </div>
              </div>
              <div>
                <label className={labelCls}>WBC Min/Max</label>
                <div className="grid grid-cols-2 gap-1.5">
                  <input type="number" step="0.1" value={draft.cbc.wbcMin} onChange={(e) => updateGroup("cbc", "wbcMin", e.target.value)} className={inputCls} />
                  <input type="number" step="0.1" value={draft.cbc.wbcMax} onChange={(e) => updateGroup("cbc", "wbcMax", e.target.value)} className={inputCls} />
                </div>
              </div>
              <div>
                <label className={labelCls}>Plt Min/Max</label>
                <div className="grid grid-cols-2 gap-1.5">
                  <input type="number" value={draft.cbc.plateletsMin} onChange={(e) => updateGroup("cbc", "plateletsMin", e.target.value)} className={inputCls} />
                  <input type="number" value={draft.cbc.plateletsMax} onChange={(e) => updateGroup("cbc", "plateletsMax", e.target.value)} className={inputCls} />
                </div>
              </div>
            </div>
          </div>

          {/* Audiometry & Spirometry */}
          <div className="space-y-2.5 p-3.5 rounded-lg border border-slate-100 dark:border-slate-800">
            <h3 className="text-xs font-semibold text-slate-900 dark:text-white">Audiometry & Spirometry</h3>
            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className={labelCls}>Audio Normal Max (dB)</label>
                <input type="number" value={draft.audiometry.normalMaxDb} onChange={(e) => updateGroup("audiometry", "normalMaxDb", e.target.value)} className={inputCls} />
              </div>
              <div>
                <label className={labelCls}>FEV1/FVC Min (%)</label>
                <input type="number" value={draft.spirometry.fev1FvcMinRatio} onChange={(e) => updateGroup("spirometry", "fev1FvcMinRatio", e.target.value)} className={inputCls} />
              </div>
              <div>
                <label className={labelCls}>FVC Min (% pred)</label>
                <input type="number" value={draft.spirometry.fvcMinPercent} onChange={(e) => updateGroup("spirometry", "fvcMinPercent", e.target.value)} className={inputCls} />
              </div>
              <div>
                <label className={labelCls}>FEV1 Min (% pred)</label>
                <input type="number" value={draft.spirometry.fev1MinPercent} onChange={(e) => updateGroup("spirometry", "fev1MinPercent", e.target.value)} className={inputCls} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
