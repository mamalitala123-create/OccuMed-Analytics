import React, { useMemo, useRef, useState } from "react";
import {
  CheckCircle2,
  Download,
  FileSpreadsheet,
  Upload,
  AlertCircle,
  Plus,
} from "lucide-react";
import type {
  ExamRecord,
  ExamType,
  FitnessStatus,
  Gender,
  Language,
  ScreeningStatus,
} from "../types/occupationalHealth";
import type { TranslationDict } from "../i18n/translations";
import {
  CLINICAL_FIELDS,
  downloadImportTemplate,
  parseUploadedFile,
  transformRowsWithMapping,
  type ParsedSpreadsheet,
} from "../engine/dataImporter";
import { computeBmi } from "../engine/medicalAnalytics";

interface DataImportEntryViewProps {
  existingRecords: ExamRecord[];
  editingRecord: ExamRecord | null;
  onCancelEdit: () => void;
  onSaveSingleRecord: (record: ExamRecord, isEdit: boolean) => void;
  onBulkImport: (records: ExamRecord[], mode: "append" | "replace") => void;
  t: TranslationDict;
  lang: Language;
}

function emptyDraft(): ExamRecord {
  return {
    id: `man_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    isDemo: false,
    employeeId: "",
    fullName: "",
    examDate: new Date().toISOString().slice(0, 10),
    examType: "Periodic",
    gender: "",
    department: "",
    workUnit: "",
    company: "",
    jobTitle: "",
    occupationalExposure: "",
    fitnessStatus: "Fit for Work",
    audiometryStatus: "Not Tested",
    spirometryStatus: "Not Tested",
    spirometryPattern: "Not Tested",
    visionStatus: "Not Tested",
    musculoskeletalStatus: "Not Tested",
    ecgStatus: "Not Tested",
    chestXrayStatus: "Not Tested",
  };
}

export const DataImportEntryView: React.FC<DataImportEntryViewProps> = ({
  existingRecords,
  editingRecord,
  onCancelEdit,
  onSaveSingleRecord,
  onBulkImport,
  t,
  lang,
}) => {
  const isFa = lang === "fa";
  const [activeTab, setActiveTab] = useState<"upload" | "manual">(editingRecord ? "manual" : "upload");
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Bulk Upload state
  const [parsed, setParsed] = useState<ParsedSpreadsheet | null>(null);
  const [mapping, setMapping] = useState<Record<string, keyof ExamRecord | "">>({});
  const [rowOverrides, setRowOverrides] = useState<Record<number, Partial<ExamRecord>>>({});
  const [skipDuplicates, setSkipDuplicates] = useState(true);
  const [importMode, setImportMode] = useState<"append" | "replace">("append");
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [feedbackMsg, setFeedbackMsg] = useState<string | null>(null);

  // Manual Entry state
  const [draft, setDraft] = useState<ExamRecord>(() => editingRecord ?? emptyDraft());
  const [manualError, setManualError] = useState<string | null>(null);

  // Sync if editingRecord prop changes
  React.useEffect(() => {
    if (editingRecord) {
      setDraft({ ...editingRecord });
      setActiveTab("manual");
      setManualError(null);
    }
  }, [editingRecord]);

  const mappedResults = useMemo(() => {
    if (!parsed) return [];
    const base = transformRowsWithMapping(parsed.rawRows, mapping, importMode === "replace" ? [] : existingRecords);
    return base.map((item) => {
      const ov = rowOverrides[item.rowIndex];
      if (!ov) return item;
      const merged = { ...item.record, ...ov };
      merged.bmi = computeBmi(merged.heightCm, merged.weightKg, merged.bmi);
      const isValidNow = Boolean(merged.employeeId && merged.employeeId.trim());
      return {
        ...item,
        record: merged,
        status: isValidNow ? (item.messages.length > 1 ? "warning" : "valid") : "invalid",
      };
    });
  }, [parsed, mapping, rowOverrides, existingRecords, importMode]);

  const validationCounts = useMemo(() => {
    let valid = 0;
    let warning = 0;
    let invalid = 0;
    let duplicates = 0;
    for (const r of mappedResults) {
      if (r.isDuplicate) duplicates++;
      if (r.status === "invalid") invalid++;
      else if (r.status === "warning") warning++;
      else valid++;
    }
    return { valid, warning, invalid, duplicates };
  }, [mappedResults]);

  const handleFileSelected = async (file: File | undefined) => {
    if (!file) return;
    setUploadError(null);
    setFeedbackMsg(null);
    try {
      const res = await parseUploadedFile(file);
      setParsed(res);
      setMapping(res.suggestedMapping);
      setRowOverrides({});
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : "Unable to read spreadsheet.");
    }
  };

  const handleCommitImport = () => {
    const ready = mappedResults
      .filter((r) => r.status !== "invalid" && (!skipDuplicates || !r.isDuplicate))
      .map((r) => r.record);

    if (ready.length === 0) {
      setUploadError(isFa ? "هیچ رکورد معتبری برای ورود وجود ندارد." : "No valid records available to import.");
      return;
    }

    onBulkImport(ready, importMode);
    setFeedbackMsg(`${ready.length} — ${t.importer.importSuccess}`);
    setParsed(null);
    setMapping({});
    setRowOverrides({});
  };

  const liveBmi = computeBmi(draft.heightCm, draft.weightKg, draft.bmi);

  const handleNum = (key: keyof ExamRecord, value: string) => {
    const trimmed = value.trim();
    const num = trimmed === "" ? undefined : Number(trimmed);
    setDraft((prev) => ({ ...prev, [key]: num !== undefined && Number.isFinite(num) ? num : undefined }));
  };

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setManualError(null);
    if (!draft.employeeId.trim()) {
      setManualError(isFa ? "وارد کردن کد پرسنلی الزامی است." : "Employee ID is required.");
      return;
    }
    if (!draft.examDate) {
      setManualError(isFa ? "وارد کردن تاریخ معاینه الزامی است." : "Examination date is required.");
      return;
    }
    if (draft.systolicBP && draft.diastolicBP && draft.systolicBP <= draft.diastolicBP) {
      setManualError(
        isFa
          ? "فشار خون سیستولیک باید بزرگتر از دیاستولیک باشد."
          : "Systolic BP must be greater than Diastolic BP."
      );
      return;
    }
    const finalRec: ExamRecord = {
      ...draft,
      bmi: computeBmi(draft.heightCm, draft.weightKg, draft.bmi),
    };
    onSaveSingleRecord(finalRec, Boolean(editingRecord));
    setFeedbackMsg(
      editingRecord
        ? isFa
          ? "پرونده معاینه با موفقیت ویرایش شد."
          : "Examination record updated successfully."
        : isFa
          ? "پرونده معاینه جدید با موفقیت ثبت شد."
          : "New examination record saved and analyzed."
    );
    if (!editingRecord) {
      setDraft(emptyDraft());
    }
  };

  const inputCls =
    "h-9 w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-teal-600/30 focus:border-teal-600";
  const labelCls = "block text-[11px] font-medium text-slate-600 dark:text-slate-400 mb-1";

  return (
    <div className="space-y-6">
      {/* Header + Mode Switch */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            {t.importer.title}
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">{t.importer.subtitle}</p>
        </div>

        <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
          <button
            type="button"
            onClick={() => setActiveTab("upload")}
            className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap transition-colors cursor-pointer ${
              activeTab === "upload"
                ? "bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs"
                : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200"
            }`}
          >
            {t.importer.tabUpload}
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("manual")}
            className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap transition-colors cursor-pointer ${
              activeTab === "manual"
                ? "bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs"
                : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200"
            }`}
          >
            {t.importer.tabManual}
          </button>
        </div>
      </div>

      {feedbackMsg && (
        <div className="rounded-xl border border-emerald-200 dark:border-emerald-900/60 bg-emerald-50 dark:bg-emerald-950/30 px-4 py-3 text-xs text-emerald-800 dark:text-emerald-300 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{feedbackMsg}</span>
        </div>
      )}

      {/* TAB 1: BULK EXCEL / CSV UPLOAD */}
      {activeTab === "upload" && (
        <div className="space-y-5">
          {/* Upload Dropzone & Templates */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6">
            <div
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                handleFileSelected(e.dataTransfer.files?.[0]);
              }}
              onClick={() => fileInputRef.current?.click()}
              className="rounded-xl border-2 border-dashed border-slate-300 dark:border-slate-700 hover:border-teal-600 dark:hover:border-teal-500 bg-slate-50/70 dark:bg-slate-950/50 p-8 text-center cursor-pointer transition-colors"
            >
              <input
                ref={fileInputRef}
                type="file"
                accept=".xlsx,.xls,.csv"
                className="hidden"
                onChange={(e) => handleFileSelected(e.target.files?.[0])}
              />
              <Upload className="w-8 h-8 text-teal-700 dark:text-teal-400 mx-auto mb-3" />
              <div className="text-sm font-semibold text-slate-900 dark:text-white">
                {t.importer.dropzoneTitle}
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-xl mx-auto">
                {t.importer.dropzoneDesc}
              </p>
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
              <div className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-2">
                <FileSpreadsheet className="w-4 h-4 text-slate-400" />
                <span>.xlsx · .xls · .csv (UTF-8 / Persian & English headers)</span>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => downloadImportTemplate("en")}
                  className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-medium text-slate-700 dark:text-slate-200 flex items-center gap-1.5 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>{t.importer.downloadTemplateEn}</span>
                </button>
                <button
                  type="button"
                  onClick={() => downloadImportTemplate("fa")}
                  className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-medium text-slate-700 dark:text-slate-200 flex items-center gap-1.5 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>{t.importer.downloadTemplateFa}</span>
                </button>
              </div>
            </div>

            {uploadError && (
              <div className="mt-4 rounded-lg border border-red-200 dark:border-red-900 bg-red-50 dark:bg-red-950/30 px-3 py-2 text-xs text-red-700 dark:text-red-300 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{uploadError}</span>
              </div>
            )}
          </div>

          {/* Step 2: Interactive Column Auto-Mapping + Validation Review */}
          {parsed && (
            <>
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
                <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                      {t.importer.mappingTitle} — {parsed.fileName}
                    </h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      {t.importer.mappingDesc}
                    </p>
                  </div>
                  <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                    {parsed.headers.length} columns · {parsed.rawRows.length} rows
                  </span>
                </div>

                <div className="max-h-72 overflow-y-auto">
                  <table className="w-full text-xs">
                    <thead>
                      <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 text-slate-500 dark:text-slate-400">
                        <th className="py-2 px-4 text-start font-medium">{t.importer.sourceColumn}</th>
                        <th className="py-2 px-4 text-start font-medium">{t.importer.sampleValues}</th>
                        <th className="py-2 px-4 text-start font-medium">{t.importer.mappedField}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                      {parsed.headers.map((header) => {
                        const samples = parsed.rawRows
                          .slice(0, 2)
                          .map((r) => String(r[header] ?? "").trim())
                          .filter(Boolean)
                          .join(" · ");
                        return (
                          <tr key={header}>
                            <td className="py-2.5 px-4 font-medium text-slate-900 dark:text-slate-100">
                              {header}
                            </td>
                            <td className="py-2.5 px-4 text-slate-500 dark:text-slate-400 truncate max-w-xs">
                              {samples || "—"}
                            </td>
                            <td className="py-2 px-4">
                              <select
                                value={mapping[header] || ""}
                                onChange={(e) =>
                                  setMapping((prev) => ({
                                    ...prev,
                                    [header]: e.target.value as keyof ExamRecord | "",
                                  }))
                                }
                                className={inputCls}
                              >
                                <option value="">— {t.importer.ignoreColumn} —</option>
                                {CLINICAL_FIELDS.map((f) => (
                                  <option key={f.key} value={f.key}>
                                    {isFa ? f.labelFa : f.labelEn}
                                  </option>
                                ))}
                              </select>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Validation Summary + Import Controls */}
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                    {t.importer.validationSummary}
                  </h2>
                  <div className="flex flex-wrap items-center gap-4 text-xs tabular-nums">
                    <span className="text-emerald-700 dark:text-emerald-400 font-semibold">
                      {t.importer.validRows}: {validationCounts.valid}
                    </span>
                    <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">·</span>
                    <span className="text-amber-700 dark:text-amber-400 font-semibold">
                      {t.importer.warningRows}: {validationCounts.warning}
                    </span>
                    <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">·</span>
                    <span className="text-red-700 dark:text-red-400 font-semibold">
                      {t.importer.invalidRows}: {validationCounts.invalid}
                    </span>
                    <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">·</span>
                    <span className="text-slate-600 dark:text-slate-300">
                      {t.importer.duplicateRows}: {validationCounts.duplicates}
                    </span>
                  </div>
                </div>

                {/* Inline Pre-Import Review Table */}
                <div>
                  <div className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-2">
                    {t.importer.reviewTableTitle} (first 25 rows editable inline)
                  </div>
                  <div className="overflow-x-auto max-h-64 border border-slate-200 dark:border-slate-800 rounded-lg">
                    <table className="w-full text-xs">
                      <thead>
                        <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 text-slate-500 dark:text-slate-400">
                          <th className="py-2 px-3 text-start">#</th>
                          <th className="py-2 px-3 text-start">{t.records.employeeId}</th>
                          <th className="py-2 px-3 text-start">{t.common.department}</th>
                          <th className="py-2 px-3 text-start">{t.records.examDate}</th>
                          <th className="py-2 px-3 text-end">BMI</th>
                          <th className="py-2 px-3 text-end">BP</th>
                          <th className="py-2 px-3 text-start">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                        {mappedResults.slice(0, 25).map((item) => (
                          <tr key={item.rowIndex}>
                            <td className="py-1.5 px-3 font-mono-num text-slate-400">{item.rowIndex}</td>
                            <td className="py-1.5 px-3">
                              <input
                                type="text"
                                value={item.record.employeeId}
                                onChange={(e) =>
                                  setRowOverrides((prev) => ({
                                    ...prev,
                                    [item.rowIndex]: { ...prev[item.rowIndex], employeeId: e.target.value },
                                  }))
                                }
                                className="h-7 w-28 rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-2 text-xs"
                              />
                            </td>
                            <td className="py-1.5 px-3">
                              <input
                                type="text"
                                value={item.record.department || ""}
                                onChange={(e) =>
                                  setRowOverrides((prev) => ({
                                    ...prev,
                                    [item.rowIndex]: { ...prev[item.rowIndex], department: e.target.value },
                                  }))
                                }
                                className="h-7 w-36 rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-2 text-xs"
                              />
                            </td>
                            <td className="py-1.5 px-3 font-mono-num">{item.record.examDate}</td>
                            <td className="py-1.5 px-3 text-end font-mono-num">{item.record.bmi ?? "—"}</td>
                            <td className="py-1.5 px-3 text-end font-mono-num">
                              {item.record.systolicBP && item.record.diastolicBP
                                ? `${item.record.systolicBP}/${item.record.diastolicBP}`
                                : "—"}
                            </td>
                            <td className="py-1.5 px-3">
                              <span
                                className={
                                  item.status === "invalid"
                                    ? "text-red-600 dark:text-red-400 font-medium"
                                    : item.isDuplicate || item.status === "warning"
                                      ? "text-amber-600 dark:text-amber-400"
                                      : "text-emerald-600 dark:text-emerald-400"
                                }
                              >
                                {item.messages.length ? item.messages.join(", ") : "Valid"}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Commit Options */}
                <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-slate-100 dark:border-slate-800">
                  <div className="flex flex-wrap items-center gap-4 text-xs text-slate-700 dark:text-slate-300">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={skipDuplicates}
                        onChange={(e) => setSkipDuplicates(e.target.checked)}
                        className="rounded border-slate-300 text-teal-600"
                      />
                      <span>{t.importer.skipDuplicates}</span>
                    </label>
                    <label className="flex items-center gap-1.5 cursor-pointer">
                      <input
                        type="radio"
                        name="importMode"
                        checked={importMode === "append"}
                        onChange={() => setImportMode("append")}
                      />
                      <span>{t.importer.appendRecords}</span>
                    </label>
                    <label className="flex items-center gap-1.5 cursor-pointer">
                      <input
                        type="radio"
                        name="importMode"
                        checked={importMode === "replace"}
                        onChange={() => setImportMode("replace")}
                      />
                      <span>{t.importer.replaceExisting}</span>
                    </label>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setParsed(null)}
                      className="px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
                    >
                      {t.common.cancel}
                    </button>
                    <button
                      type="button"
                      onClick={handleCommitImport}
                      className="px-4 py-2 rounded-lg bg-slate-900 dark:bg-teal-600 hover:bg-slate-800 dark:hover:bg-teal-500 text-white text-xs font-medium cursor-pointer transition-colors"
                    >
                      {t.importer.commitImport}
                    </button>
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      )}

      {/* TAB 2: MANUAL CLINICAL EXAMINATION ENTRY */}
      {activeTab === "manual" && (
        <form
          onSubmit={handleManualSubmit}
          className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-slate-100 dark:border-slate-800">
            <div>
              <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                {editingRecord ? `${t.common.edit}: ${editingRecord.employeeId}` : t.importer.manualEntryTitle}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                {t.importer.manualEntryDesc}
              </p>
            </div>
            {editingRecord && (
              <button
                type="button"
                onClick={() => {
                  onCancelEdit();
                  setDraft(emptyDraft());
                }}
                className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs text-slate-600 dark:text-slate-300 cursor-pointer"
              >
                {t.common.cancel}
              </button>
            )}
          </div>

          {manualError && (
            <div className="rounded-lg border border-red-200 dark:border-red-900 bg-red-50 dark:bg-red-950/30 px-3 py-2 text-xs text-red-700 dark:text-red-300">
              {manualError}
            </div>
          )}

          {/* Section 1: Employee Info */}
          <div className="space-y-3">
            <h3 className="text-xs font-semibold text-slate-900 dark:text-white">
              {t.importer.sectionEmployee}
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
              <div>
                <label className={labelCls}>{t.records.employeeId} *</label>
                <input
                  required
                  type="text"
                  value={draft.employeeId}
                  onChange={(e) => setDraft({ ...draft, employeeId: e.target.value })}
                  placeholder="EMP-2045"
                  className={inputCls}
                />
              </div>
              <div>
                <label className={labelCls}>{t.records.fullName}</label>
                <input
                  type="text"
                  value={draft.fullName || ""}
                  onChange={(e) => setDraft({ ...draft, fullName: e.target.value })}
                  className={inputCls}
                />
              </div>
              <div>
                <label className={labelCls}>{isFa ? "سن" : "Age"}</label>
                <input
                  type="number"
                  min={16}
                  max={85}
                  value={draft.age ?? ""}
                  onChange={(e) => handleNum("age", e.target.value)}
                  className={inputCls}
                />
              </div>
              <div>
                <label className={labelCls}>{t.common.gender}</label>
                <select
                  value={draft.gender || ""}
                  onChange={(e) => setDraft({ ...draft, gender: e.target.value as Gender })}
                  className={inputCls}
                >
                  <option value="">—</option>
                  <option value="Male">Male / مرد</option>
                  <option value="Female">Female / زن</option>
                  <option value="Other">Other / سایر</option>
                </select>
              </div>
              <div>
                <label className={labelCls}>{t.common.company}</label>
                <input
                  type="text"
                  value={draft.company || ""}
                  onChange={(e) => setDraft({ ...draft, company: e.target.value })}
                  className={inputCls}
                />
              </div>
              <div>
                <label className={labelCls}>{t.common.department}</label>
                <input
                  type="text"
                  value={draft.department || ""}
                  onChange={(e) => setDraft({ ...draft, department: e.target.value })}
                  className={inputCls}
                />
              </div>
              <div>
                <label className={labelCls}>{t.common.jobTitle}</label>
                <input
                  type="text"
                  value={draft.jobTitle || ""}
                  onChange={(e) => setDraft({ ...draft, jobTitle: e.target.value })}
                  className={inputCls}
                />
              </div>
              <div>
                <label className={labelCls}>{isFa ? "واحد کاری" : "Work Unit"}</label>
                <input
                  type="text"
                  value={draft.workUnit || ""}
                  onChange={(e) => setDraft({ ...draft, workUnit: e.target.value })}
                  className={inputCls}
                />
              </div>
              <div>
                <label className={labelCls}>{isFa ? "سابقه کار (سال)" : "Years of Employment"}</label>
                <input
                  type="number"
                  min={0}
                  max={60}
                  value={draft.yearsOfEmployment ?? ""}
                  onChange={(e) => handleNum("yearsOfEmployment", e.target.value)}
                  className={inputCls}
                />
              </div>
              <div>
                <label className={labelCls}>{t.records.examDate} *</label>
                <input
                  required
                  type="date"
                  value={draft.examDate}
                  onChange={(e) => setDraft({ ...draft, examDate: e.target.value })}
                  className={inputCls}
                />
              </div>
              <div>
                <label className={labelCls}>{t.common.examType}</label>
                <select
                  value={draft.examType || "Periodic"}
                  onChange={(e) => setDraft({ ...draft, examType: e.target.value as ExamType })}
                  className={inputCls}
                >
                  <option value="Periodic">Periodic / ادواری</option>
                  <option value="Pre-employment">Pre-employment / بدو استخدام</option>
                  <option value="Return-to-work">Return-to-work / بازگشت به کار</option>
                  <option value="Special Surveillance">Special Surveillance / پایش ویژه</option>
                  <option value="Exit">Exit / خروج</option>
                </select>
              </div>
              <div>
                <label className={labelCls}>{isFa ? "مواجهه شغلی" : "Occupational Exposure"}</label>
                <input
                  type="text"
                  value={draft.occupationalExposure || ""}
                  onChange={(e) => setDraft({ ...draft, occupationalExposure: e.target.value })}
                  placeholder="Noise, Welding Fumes, Solvents..."
                  className={inputCls}
                />
              </div>
            </div>
          </div>

          {/* Section 2: Vitals */}
          <div className="space-y-3 pt-4 border-t border-slate-100 dark:border-slate-800">
            <h3 className="text-xs font-semibold text-slate-900 dark:text-white">
              {t.importer.sectionVitals}
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5">
              <div>
                <label className={labelCls}>{isFa ? "قد (cm)" : "Height (cm)"}</label>
                <input
                  type="number"
                  step="0.5"
                  value={draft.heightCm ?? ""}
                  onChange={(e) => handleNum("heightCm", e.target.value)}
                  className={inputCls}
                />
              </div>
              <div>
                <label className={labelCls}>{isFa ? "وزن (kg)" : "Weight (kg)"}</label>
                <input
                  type="number"
                  step="0.1"
                  value={draft.weightKg ?? ""}
                  onChange={(e) => handleNum("weightKg", e.target.value)}
                  className={inputCls}
                />
              </div>
              <div>
                <label className={labelCls}>BMI ({t.importer.autoCalculated})</label>
                <div className="h-9 flex items-center px-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 font-mono-num text-xs font-semibold text-teal-700 dark:text-teal-400">
                  {liveBmi ? `${liveBmi} kg/m²` : "—"}
                </div>
              </div>
              <div>
                <label className={labelCls}>{isFa ? "فشار سیستولیک" : "Systolic BP"}</label>
                <input
                  type="number"
                  value={draft.systolicBP ?? ""}
                  onChange={(e) => handleNum("systolicBP", e.target.value)}
                  className={inputCls}
                />
              </div>
              <div>
                <label className={labelCls}>{isFa ? "فشار دیاستولیک" : "Diastolic BP"}</label>
                <input
                  type="number"
                  value={draft.diastolicBP ?? ""}
                  onChange={(e) => handleNum("diastolicBP", e.target.value)}
                  className={inputCls}
                />
              </div>
              <div>
                <label className={labelCls}>FBS (mg/dL)</label>
                <input
                  type="number"
                  value={draft.fbs ?? ""}
                  onChange={(e) => handleNum("fbs", e.target.value)}
                  className={inputCls}
                />
              </div>
            </div>
          </div>

          {/* Section 3: Labs */}
          <div className="space-y-3 pt-4 border-t border-slate-100 dark:border-slate-800">
            <h3 className="text-xs font-semibold text-slate-900 dark:text-white">
              {t.importer.sectionLabs}
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-3.5">
              {(
                [
                  ["hemoglobin", "Hb (g/dL)"],
                  ["hematocrit", "Hct (%)"],
                  ["wbc", "WBC (x10³)"],
                  ["platelets", "Platelets (x10³)"],
                  ["ast", "AST (U/L)"],
                  ["alt", "ALT (U/L)"],
                  ["creatinine", "Creatinine"],
                  ["bun", "BUN"],
                  ["cholesterol", "Cholesterol"],
                  ["ldl", "LDL"],
                  ["hdl", "HDL"],
                  ["triglycerides", "Triglycerides"],
                ] as Array<[keyof ExamRecord, string]>
              ).map(([key, label]) => (
                <div key={key}>
                  <label className={labelCls}>{label}</label>
                  <input
                    type="number"
                    step="0.1"
                    value={(draft[key] as number | undefined) ?? ""}
                    onChange={(e) => handleNum(key, e.target.value)}
                    className={inputCls}
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Section 4: Functional & Clinical Screenings */}
          <div className="space-y-3 pt-4 border-t border-slate-100 dark:border-slate-800">
            <h3 className="text-xs font-semibold text-slate-900 dark:text-white">
              {t.importer.sectionFunctional}
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
              <div>
                <label className={labelCls}>{isFa ? "شنوایی‌سنجی" : "Audiometry"}</label>
                <select
                  value={draft.audiometryStatus || "Not Tested"}
                  onChange={(e) =>
                    setDraft({ ...draft, audiometryStatus: e.target.value as ScreeningStatus })
                  }
                  className={inputCls}
                >
                  <option value="Not Tested">Not Tested</option>
                  <option value="Normal">Normal</option>
                  <option value="Borderline">Borderline</option>
                  <option value="Abnormal">Abnormal</option>
                </select>
              </div>
              <div>
                <label className={labelCls}>{isFa ? "آستانه چپ / راست (dB)" : "Left / Right Ear (dB)"}</label>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="number"
                    placeholder="L dB"
                    value={draft.audiometryLeftDb ?? ""}
                    onChange={(e) => handleNum("audiometryLeftDb", e.target.value)}
                    className={inputCls}
                  />
                  <input
                    type="number"
                    placeholder="R dB"
                    value={draft.audiometryRightDb ?? ""}
                    onChange={(e) => handleNum("audiometryRightDb", e.target.value)}
                    className={inputCls}
                  />
                </div>
              </div>
              <div>
                <label className={labelCls}>{isFa ? "اسپیرومتری" : "Spirometry"}</label>
                <select
                  value={draft.spirometryStatus || "Not Tested"}
                  onChange={(e) =>
                    setDraft({ ...draft, spirometryStatus: e.target.value as ScreeningStatus })
                  }
                  className={inputCls}
                >
                  <option value="Not Tested">Not Tested</option>
                  <option value="Normal">Normal</option>
                  <option value="Borderline">Borderline</option>
                  <option value="Abnormal">Abnormal</option>
                </select>
              </div>
              <div>
                <label className={labelCls}>FVC% / FEV1% / Ratio%</label>
                <div className="grid grid-cols-3 gap-1.5">
                  <input
                    type="number"
                    placeholder="FVC"
                    value={draft.fvcPercent ?? ""}
                    onChange={(e) => handleNum("fvcPercent", e.target.value)}
                    className={inputCls}
                  />
                  <input
                    type="number"
                    placeholder="FEV1"
                    value={draft.fev1Percent ?? ""}
                    onChange={(e) => handleNum("fev1Percent", e.target.value)}
                    className={inputCls}
                  />
                  <input
                    type="number"
                    placeholder="Ratio"
                    value={draft.fev1FvcRatio ?? ""}
                    onChange={(e) => handleNum("fev1FvcRatio", e.target.value)}
                    className={inputCls}
                  />
                </div>
              </div>

              {(
                [
                  ["visionStatus", isFa ? "بینایی‌سنجی" : "Vision Test"],
                  ["musculoskeletalStatus", isFa ? "اسکلتی-عضلانی" : "Musculoskeletal"],
                  ["ecgStatus", isFa ? "نوار قلب (ECG)" : "ECG"],
                  ["chestXrayStatus", isFa ? "رادیوگرافی قفسه سینه" : "Chest X-Ray"],
                ] as Array<[keyof ExamRecord, string]>
              ).map(([key, label]) => (
                <div key={key}>
                  <label className={labelCls}>{label}</label>
                  <select
                    value={(draft[key] as string) || "Not Tested"}
                    onChange={(e) => setDraft({ ...draft, [key]: e.target.value as ScreeningStatus })}
                    className={inputCls}
                  >
                    <option value="Not Tested">Not Tested</option>
                    <option value="Normal">Normal</option>
                    <option value="Borderline">Borderline</option>
                    <option value="Abnormal">Abnormal</option>
                  </select>
                </div>
              ))}
            </div>
          </div>

          {/* Section 5: Final Assessment */}
          <div className="space-y-3 pt-4 border-t border-slate-100 dark:border-slate-800">
            <h3 className="text-xs font-semibold text-slate-900 dark:text-white">
              {t.importer.sectionAssessment}
            </h3>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-3.5">
              <div>
                <label className={labelCls}>{t.common.fitnessStatus}</label>
                <select
                  value={draft.fitnessStatus || ""}
                  onChange={(e) =>
                    setDraft({ ...draft, fitnessStatus: e.target.value as FitnessStatus })
                  }
                  className={inputCls}
                >
                  <option value="">—</option>
                  <option value="Fit for Work">Fit for Work / بلامانع</option>
                  <option value="Fit with Restrictions">Fit with Restrictions / مشروط</option>
                  <option value="Pending Specialist Review">Pending Specialist Review / ارجاع متخصص</option>
                  <option value="Temporarily Unfit">Temporarily Unfit / عدم صلاحیت موقت</option>
                  <option value="Unfit for Work">Unfit for Work / غیرمناسب کار</option>
                </select>
              </div>
              <div className="lg:col-span-2">
                <label className={labelCls}>{isFa ? "ارزیابی نهایی و ملاحظات پزشک" : "Final Clinical Assessment / Notes"}</label>
                <input
                  type="text"
                  value={draft.finalAssessment || ""}
                  onChange={(e) => setDraft({ ...draft, finalAssessment: e.target.value })}
                  className={inputCls}
                />
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
            <button
              type="submit"
              className="px-5 py-2.5 rounded-lg bg-slate-900 dark:bg-teal-600 hover:bg-slate-800 dark:hover:bg-teal-500 text-white text-xs font-medium flex items-center gap-1.5 cursor-pointer transition-colors"
            >
              <Plus className="w-4 h-4" />
              <span>{editingRecord ? t.importer.updateRecord : t.importer.saveRecord}</span>
            </button>
          </div>
        </form>
      )}
    </div>
  );
};
