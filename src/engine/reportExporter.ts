import * as XLSX from "xlsx";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import type {
  AnalyticsSummary,
  ExamRecord,
  GeneratedReportResult,
  Language,
} from "../types/occupationalHealth";
import { anonymizeEmployeeId } from "./medicalAnalytics";

export type ReportFormat = "detailed" | "executive";

export function exportRecordsToCsv(
  records: ExamRecord[],
  summary: AnalyticsSummary,
  anonymize: boolean,
  filename = "OccuMed_Examinations.csv"
): void {
  const idMap = new Map<string, string>();
  const headers = [
    "Employee ID",
    ...(anonymize ? [] : ["Full Name"]),
    "Company",
    "Department",
    "Work Unit",
    "Job Title",
    "Age",
    "Gender",
    "Tenure (Yrs)",
    "Occupational Exposure",
    "Exam Date",
    "Exam Type",
    "Height (cm)",
    "Weight (kg)",
    "BMI",
    "Systolic BP",
    "Diastolic BP",
    "FBS",
    "Hb",
    "Hct",
    "WBC",
    "Platelets",
    "AST",
    "ALT",
    "Creatinine",
    "BUN",
    "Cholesterol",
    "LDL",
    "HDL",
    "Triglycerides",
    "Audiometry",
    "Spirometry",
    "FVC%",
    "FEV1%",
    "FEV1/FVC%",
    "Vision",
    "Musculoskeletal",
    "ECG",
    "Chest X-Ray",
    "Fitness for Work",
    "Screening Abnormalities",
    "Triage Priority",
  ];

  const rows = records.map((r) => {
    const ev = summary.evaluationsMap[r.id];
    const empId = anonymize ? anonymizeEmployeeId(r.employeeId, idMap) : r.employeeId;
    return [
      empId,
      ...(anonymize ? [] : [r.fullName ?? ""]),
      r.company ?? "",
      r.department ?? "",
      r.workUnit ?? "",
      r.jobTitle ?? "",
      r.age ?? "",
      r.gender ?? "",
      r.yearsOfEmployment ?? "",
      r.occupationalExposure ?? "",
      r.examDate ?? "",
      r.examType ?? "",
      r.heightCm ?? "",
      r.weightKg ?? "",
      ev?.computedBmi ?? r.bmi ?? "",
      r.systolicBP ?? "",
      r.diastolicBP ?? "",
      r.fbs ?? "",
      r.hemoglobin ?? "",
      r.hematocrit ?? "",
      r.wbc ?? "",
      r.platelets ?? "",
      r.ast ?? "",
      r.alt ?? "",
      r.creatinine ?? "",
      r.bun ?? "",
      r.cholesterol ?? "",
      r.ldl ?? "",
      r.hdl ?? "",
      r.triglycerides ?? "",
      r.audiometryStatus ?? "",
      r.spirometryStatus ?? "",
      r.fvcPercent ?? "",
      r.fev1Percent ?? "",
      r.fev1FvcRatio ?? "",
      r.visionStatus ?? "",
      r.musculoskeletalStatus ?? "",
      r.ecgStatus ?? "",
      r.chestXrayStatus ?? "",
      r.fitnessStatus ?? "",
      ev?.findings.map((f) => f.labelEn).join("; ") ?? "",
      ev?.highestPriority ?? "Normal",
    ];
  });

  const escapeCsv = (v: unknown) => {
    const s = String(v ?? "");
    return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };

  // UTF-8 BOM for seamless Persian display in Microsoft Excel
  const csvContent =
    "\uFEFF" +
    [headers.map(escapeCsv).join(","), ...rows.map((r) => r.map(escapeCsv).join(","))].join("\r\n");

  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function exportWorkbookToExcel(
  records: ExamRecord[],
  summary: AnalyticsSummary,
  aiReport: GeneratedReportResult | null,
  format: ReportFormat,
  lang: Language,
  anonymize: boolean
): void {
  const wb = XLSX.utils.book_new();
  const idMap = new Map<string, string>();
  const isFa = lang === "fa";

  // Sheet 1: Executive Summary
  const execRows = [
    { Metric: isFa ? "نوع گزارش" : "Report Type", Value: format === "executive" ? (isFa ? "گزارش مدیریتی" : "Executive Management Report") : (isFa ? "گزارش تفصیلی طب کار" : "Detailed Occupational Health Report") },
    { Metric: isFa ? "تاریخ تولید" : "Generated At", Value: new Date().toISOString().slice(0, 16).replace("T", " ") },
    { Metric: isFa ? "تعداد کارکنان یکتا" : "Unique Employees", Value: summary.totalEmployees },
    { Metric: isFa ? "کل معاینات" : "Total Examinations", Value: summary.totalExaminations },
    { Metric: isFa ? "نتایج طبیعی" : "Normal Examinations", Value: summary.normalExams },
    { Metric: isFa ? "یافته‌های غیرطبیعی" : "Abnormal Examinations", Value: `${summary.abnormalExams} (${summary.abnormalRatePct}%)` },
    { Metric: isFa ? "نیازمند پیگیری" : "Follow-up Required", Value: `${summary.followUpCount} (${summary.followUpPct}%)` },
    { Metric: isFa ? "بلامانع (مناسب کار)" : "Fit for Work", Value: `${summary.fitForWorkCount} (${summary.fitForWorkPct}%)` },
    { Metric: isFa ? "مشروط (مناسب با محدودیت)" : "Fit with Restrictions", Value: `${summary.fitWithRestrictionsCount} (${summary.fitWithRestrictionsPct}%)` },
    { Metric: isFa ? "ارجاع به متخصص" : "Specialist Referrals", Value: `${summary.specialistReferralCount} (${summary.specialistReferralPct}%)` },
  ];
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(execRows), isFa ? "خلاصه_مدیریتی" : "Executive_Summary");

  // Sheet 2: Abnormalities
  const abnRows = summary.abnormalities.map((a) => ({
    [isFa ? "شاخص پزشکی" : "Health Indicator"]: isFa ? a.labelFa : a.labelEn,
    [isFa ? "دسته" : "Category"]: a.category,
    [isFa ? "تعداد مبتلا" : "Affected"]: a.affectedCount,
    [isFa ? "تعداد ارزیابی‌شده" : "Examined"]: a.examinedCount,
    [isFa ? "درصد شیوع" : "Prevalence (%)"]: a.prevalencePct,
    [isFa ? "اولویت" : "Priority"]: a.priority,
    [isFa ? "ارتباط شغلی" : "Occupational Relevance"]: isFa ? a.occupationalRelevanceFa : a.occupationalRelevanceEn,
    [isFa ? "پیگیری پیشنهادی" : "Suggested Follow-up"]: isFa ? a.suggestedFollowUpFa : a.suggestedFollowUpEn,
  }));
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(abnRows), isFa ? "یافته‌های_غیرطبیعی" : "Abnormal_Findings");

  // Sheet 3: Department Comparison
  const deptRows = summary.departmentStats.map((d) => ({
    [isFa ? "واحد / بخش" : "Department"]: d.department,
    [isFa ? "تعداد معاینات" : "Examinations"]: d.totalExams,
    [isFa ? "درصد اختلال کل" : "Abnormal (%)"]: d.abnormalRatePct,
    [isFa ? "پرفشاری خون (%)" : "Hypertension (%)"]: d.hypertensionRatePct,
    [isFa ? "اختلال شنوایی (%)" : "Audiometry Abn (%)"]: d.audiometryAbnormalPct,
    [isFa ? "اختلال اسپیرومتری (%)" : "Spirometry Abn (%)"]: d.spirometryAbnormalPct,
    [isFa ? "اختلال متابولیک (%)" : "Metabolic Abn (%)"]: d.metabolicAbnormalPct,
    [isFa ? "میانگین BMI" : "Avg BMI"]: d.avgBmi ?? "-",
    [isFa ? "ارجاع تخصصی" : "Referrals"]: d.referralCount,
    [isFa ? "شاخص ریسک" : "Risk Index"]: d.riskScore,
  }));
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(deptRows), isFa ? "مقایسه_واحدها" : "Department_Comparison");

  // Sheet 4: AI / Clinical Recommendations if available
  if (aiReport) {
    const recRows = [
      { Section: "Management Summary", Content: aiReport.report.managementSummary },
      { Section: "Overall Assessment", Content: aiReport.report.overallAssessment },
      { Section: "Occupational Risk Assessment", Content: aiReport.report.occupationalRiskAssessment },
      { Section: "Employee Follow-up", Content: aiReport.report.recommendations.employeeFollowUp.join(" | ") },
      { Section: "Noise Monitoring", Content: aiReport.report.recommendations.noiseMonitoring.join(" | ") },
      { Section: "Respiratory Protection", Content: aiReport.report.recommendations.respiratoryProtection.join(" | ") },
      { Section: "Ergonomic Improvements", Content: aiReport.report.recommendations.ergonomicImprovements.join(" | ") },
      { Section: "Disclaimer", Content: aiReport.report.methodologicalDisclaimer },
    ];
    XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(recRows), isFa ? "توصیه‌ها_و_تحلیل" : "Risk_Recommendations");
  }

  // Sheet 5: Detailed Records (only for Detailed format, anonymized if toggle active)
  if (format === "detailed") {
    const recSheet = records.map((r) => {
      const ev = summary.evaluationsMap[r.id];
      return {
        ID: anonymize ? anonymizeEmployeeId(r.employeeId, idMap) : r.employeeId,
        ...(anonymize ? {} : { Name: r.fullName ?? "" }),
        Department: r.department ?? "",
        JobTitle: r.jobTitle ?? "",
        ExamDate: r.examDate,
        BMI: ev?.computedBmi ?? r.bmi ?? "",
        BP: r.systolicBP && r.diastolicBP ? `${r.systolicBP}/${r.diastolicBP}` : "",
        FBS: r.fbs ?? "",
        Audiometry: r.audiometryStatus ?? "",
        Spirometry: r.spirometryPattern ?? r.spirometryStatus ?? "",
        Fitness: r.fitnessStatus ?? "",
        Findings: ev?.findings.map((f) => (isFa ? f.labelFa : f.labelEn)).join("; ") ?? "Normal",
      };
    });
    XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(recSheet), isFa ? "رکوردهای_معاینات" : "Examination_Records");
  }

  const fileTag = format === "executive" ? "Executive" : "Detailed";
  XLSX.writeFile(wb, `OccuMed_${fileTag}_Report_${lang.toUpperCase()}_${new Date().toISOString().slice(0, 10)}.xlsx`);
}

// Structured English PDF export using jsPDF + autoTable
// (For Persian RTL PDF, the Print/Save-as-PDF workflow renders Vazirmatn natively with full RTL shaping)
export function exportStructuredPdf(
  records: ExamRecord[],
  summary: AnalyticsSummary,
  aiReport: GeneratedReportResult | null,
  format: ReportFormat,
  anonymize: boolean
): void {
  const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
  const idMap = new Map<string, string>();

  // Header band
  doc.setFillColor(15, 41, 66);
  doc.rect(0, 0, 210, 26, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(15);
  doc.text("OccuMed Analytics — Occupational Health Report", 14, 12);
  doc.setFontSize(9.5);
  doc.text(
    `${format === "executive" ? "Executive Management Report" : "Detailed Occupational Health Report"}  |  Generated: ${new Date().toISOString().slice(0, 10)}  |  IDs: ${anonymize ? "Anonymized" : "Identified"}`,
    14,
    20
  );

  doc.setTextColor(15, 23, 42);
  doc.setFontSize(11);
  doc.text("1. Workforce Surveillance KPI Summary", 14, 35);

  autoTable(doc, {
    startY: 38,
    head: [["Clinical Indicator", "Count", "Rate (%)"]],
    body: [
      ["Unique Employees Examined", String(summary.totalEmployees), "—"],
      ["Total Examinations Performed", String(summary.totalExaminations), "100%"],
      ["Normal Screening Results", String(summary.normalExams), `${(100 - summary.abnormalRatePct).toFixed(1)}%`],
      ["Abnormal Screening Findings", String(summary.abnormalExams), `${summary.abnormalRatePct}%`],
      ["Employees Requiring Follow-up", String(summary.followUpCount), `${summary.followUpPct}%`],
      ["Fit for Work", String(summary.fitForWorkCount), `${summary.fitForWorkPct}%`],
      ["Fit with Restrictions", String(summary.fitWithRestrictionsCount), `${summary.fitWithRestrictionsPct}%`],
      ["Specialist Referrals Required", String(summary.specialistReferralCount), `${summary.specialistReferralPct}%`],
    ],
    theme: "grid",
    headStyles: { fillColor: [15, 41, 66] },
    styles: { fontSize: 8.5 },
  });

  const afterKpiY = (doc as unknown as { lastAutoTable?: { finalY: number } }).lastAutoTable?.finalY ?? 100;
  doc.setFontSize(11);
  doc.text("2. Departmental Risk Comparison", 14, afterKpiY + 9);

  autoTable(doc, {
    startY: afterKpiY + 12,
    head: [["Department", "Exams", "Abnormal %", "HTN %", "Audio %", "Spiro %", "Referrals", "Risk Idx"]],
    body: summary.departmentStats.map((d) => [
      d.department,
      String(d.totalExams),
      `${d.abnormalRatePct}%`,
      `${d.hypertensionRatePct}%`,
      `${d.audiometryAbnormalPct}%`,
      `${d.spirometryAbnormalPct}%`,
      String(d.referralCount),
      String(d.riskScore),
    ]),
    theme: "striped",
    headStyles: { fillColor: [13, 148, 136] },
    styles: { fontSize: 8 },
  });

  doc.addPage();
  doc.setFontSize(11);
  doc.text("3. Most Common Screening Abnormalities & Follow-up Guidance", 14, 18);

  autoTable(doc, {
    startY: 22,
    head: [["Indicator", "Affected / Tested", "Prevalence", "Priority", "Suggested Follow-up"]],
    body: summary.top10Abnormalities.map((a) => [
      a.labelEn,
      `${a.affectedCount} / ${a.examinedCount}`,
      `${a.prevalencePct}%`,
      a.priority,
      a.suggestedFollowUpEn,
    ]),
    theme: "grid",
    headStyles: { fillColor: [15, 41, 66] },
    styles: { fontSize: 7.5 },
    columnStyles: { 4: { cellWidth: 68 } },
  });

  if (aiReport && aiReport.language === "en") {
    const afterAbnY = (doc as unknown as { lastAutoTable?: { finalY: number } }).lastAutoTable?.finalY ?? 120;
    let y = afterAbnY + 10;
    if (y > 230) {
      doc.addPage();
      y = 18;
    }
    doc.setFontSize(11);
    doc.text("4. Executive Clinical Synthesis & Recommendations", 14, y);
    doc.setFontSize(8.5);
    const wrapped = doc.splitTextToSize(aiReport.report.managementSummary, 182);
    doc.text(wrapped, 14, y + 6);
    y += 8 + wrapped.length * 4.5;
    const riskWrap = doc.splitTextToSize(aiReport.report.occupationalRiskAssessment, 182);
    doc.text(riskWrap, 14, y + 3);
  }

  if (format === "detailed" && records.length > 0) {
    doc.addPage();
    doc.setFontSize(11);
    doc.text(`5. Examination Register (${anonymize ? "Anonymized IDs" : "Identified"}, first 60 rows)`, 14, 18);
    autoTable(doc, {
      startY: 22,
      head: [["Employee ID", "Department", "Date", "BMI", "BP", "FBS", "Fitness", "Priority"]],
      body: records.slice(0, 60).map((r) => {
        const ev = summary.evaluationsMap[r.id];
        return [
          anonymize ? anonymizeEmployeeId(r.employeeId, idMap) : r.employeeId,
          r.department ?? "-",
          r.examDate,
          ev?.computedBmi ? String(ev.computedBmi) : "-",
          r.systolicBP && r.diastolicBP ? `${r.systolicBP}/${r.diastolicBP}` : "-",
          r.fbs ? String(r.fbs) : "-",
          r.fitnessStatus || "-",
          ev?.highestPriority || "Normal",
        ];
      }),
      theme: "striped",
      headStyles: { fillColor: [15, 41, 66] },
      styles: { fontSize: 7.5 },
    });
  }

  // Clinical disclaimer footer on every page
  const pageCount = doc.getNumberOfPages();
  for (let p = 1; p <= pageCount; p++) {
    doc.setPage(p);
    doc.setFontSize(7.5);
    doc.setTextColor(100, 116, 139);
    doc.text(
      "CONFIDENTIAL — Screening findings and statistical associations do not constitute confirmed clinical diagnoses without physician review.",
      14,
      290
    );
    doc.text(`Page ${p} / ${pageCount}`, 185, 290);
  }

  doc.save(`OccuMed_${format}_Report_${new Date().toISOString().slice(0, 10)}.pdf`);
}

function escapeHtml(input: unknown): string {
  return String(input ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

// Standalone bilingual HTML report download (works offline and prints perfectly to PDF in Persian RTL / English LTR)
export function exportStandaloneHtmlReport(
  records: ExamRecord[],
  summary: AnalyticsSummary,
  synthesis: {
    managementSummary: string;
    overallAssessment: string;
    occupationalRiskAssessment: string;
    methodologicalDisclaimer: string;
    recommendations: {
      employeeFollowUp: string[];
      noiseMonitoring: string[];
      respiratoryProtection: string[];
      ergonomicImprovements: string[];
      healthPromotion: string[];
    };
  },
  format: ReportFormat,
  lang: Language,
  anonymize: boolean
): void {
  const isFa = lang === "fa";
  const idMap = new Map<string, string>();
  const dir = isFa ? "rtl" : "ltr";
  const title =
    format === "executive"
      ? isFa
        ? "گزارش خلاصه مدیریتی معاینات سلامت شغلی"
        : "Executive Management Occupational Health Report"
      : isFa
        ? "گزارش تفصیلی معاینات طب کار"
        : "Detailed Occupational Health Examination Report";

  const deptRows = summary.departmentStats
    .map(
      (d) => `<tr>
        <td>${escapeHtml(d.department)}</td>
        <td class="num">${d.totalExams}</td>
        <td class="num"><strong>${d.abnormalRatePct}%</strong></td>
        <td class="num">${d.hypertensionRatePct}%</td>
        <td class="num">${d.audiometryAbnormalPct}%</td>
        <td class="num">${d.spirometryAbnormalPct}%</td>
        <td class="num"><strong>${d.riskScore}</strong></td>
      </tr>`
    )
    .join("");

  const abnRows = summary.top10Abnormalities
    .slice(0, format === "executive" ? 6 : 10)
    .map(
      (a) => `<tr>
        <td>${escapeHtml(isFa ? a.labelFa : a.labelEn)}</td>
        <td class="num">${a.affectedCount}/${a.examinedCount}</td>
        <td class="num"><strong>${a.prevalencePct}%</strong></td>
        <td>${escapeHtml(a.priority)}</td>
        <td>${escapeHtml(isFa ? a.suggestedFollowUpFa : a.suggestedFollowUpEn)}</td>
      </tr>`
    )
    .join("");

  const appendixRows =
    format === "detailed"
      ? records
          .slice(0, 100)
          .map((r) => {
            const ev = summary.evaluationsMap[r.id];
            const id = anonymize ? anonymizeEmployeeId(r.employeeId, idMap) : r.employeeId;
            return `<tr>
              <td class="num">${escapeHtml(id)}</td>
              <td>${escapeHtml(r.department || "—")}</td>
              <td class="num">${escapeHtml(r.examDate)}</td>
              <td class="num">${escapeHtml(ev?.computedBmi ?? "—")}</td>
              <td class="num">${r.systolicBP ? `${r.systolicBP}/${r.diastolicBP}` : "—"}</td>
              <td class="num">${escapeHtml(r.fbs ?? "—")}</td>
              <td>${escapeHtml(r.fitnessStatus || "—")}</td>
            </tr>`;
          })
          .join("")
      : "";

  const recItems = [
    ...synthesis.recommendations.employeeFollowUp.slice(0, 2),
    ...synthesis.recommendations.noiseMonitoring.slice(0, 1),
    ...synthesis.recommendations.respiratoryProtection.slice(0, 1),
    ...synthesis.recommendations.ergonomicImprovements.slice(0, 1),
    ...synthesis.recommendations.healthPromotion.slice(0, 1),
  ]
    .map((x) => `<li>${escapeHtml(x)}</li>`)
    .join("");

  const html = `<!doctype html>
<html lang="${lang}" dir="${dir}">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>${escapeHtml(title)} — OccuMed Analytics</title>
<link href="https://fonts.googleapis.com/css2?family=Vazirmatn:wght@400;600;700&family=Plus+Jakarta+Sans:wght@400;600;700&display=swap" rel="stylesheet" />
<style>
  body { font-family: ${isFa ? '"Vazirmatn", Tahoma, sans-serif' : '"Plus Jakarta Sans", Arial, sans-serif'}; color:#0f172a; background:#f8fafc; margin:0; padding:24px; line-height:1.65; }
  .sheet { max-width:960px; margin:0 auto; background:#fff; border:1px solid #e2e8f0; border-radius:12px; padding:32px; }
  header { border-bottom:2px solid #0f2942; padding-bottom:16px; margin-bottom:24px; display:flex; justify-content:space-between; flex-wrap:wrap; gap:12px; }
  h1 { margin:4px 0; font-size:20px; color:#0f2942; }
  h2 { font-size:15px; color:#0f2942; margin:24px 0 10px; border-bottom:1px solid #e2e8f0; padding-bottom:4px; }
  .meta { font-size:12px; color:#64748b; }
  .kpis { display:grid; grid-template-columns:repeat(4,1fr); gap:12px; margin:16px 0; }
  .kpi { border:1px solid #e2e8f0; border-radius:8px; padding:12px; }
  .kpi .lbl { font-size:11px; color:#64748b; }
  .kpi .val { font-size:18px; font-weight:700; color:#0f2942; margin-top:4px; }
  table { width:100%; border-collapse:collapse; font-size:12px; }
  th, td { border-bottom:1px solid #e2e8f0; padding:8px; text-align:${isFa ? "right" : "left"}; vertical-align:top; }
  th { background:#f1f5f9; color:#334155; font-weight:600; }
  td.num, th.num { text-align:${isFa ? "left" : "right"}; font-variant-numeric:tabular-nums; }
  ul { padding-${isFa ? "right" : "left"}:20px; font-size:13px; }
  footer { margin-top:28px; padding-top:12px; border-top:1px solid #e2e8f0; font-size:11px; color:#64748b; }
  @media print { body { background:#fff; padding:0; } .sheet { border:none; border-radius:0; padding:0; } }
</style>
</head>
<body>
  <div class="sheet">
    <header>
      <div>
        <div class="meta" style="color:#0d9488;font-weight:600;">${isFa ? "سامانه تحلیلی طب کار آکیومد" : "OccuMed Analytics"}</div>
        <h1>${escapeHtml(title)}</h1>
        <div class="meta">${isFa ? "تاریخ تولید" : "Generated"}: ${new Date().toISOString().slice(0, 10)} · ${anonymize ? (isFa ? "شناسه‌ها ناشناس‌سازی شده" : "Anonymized IDs") : (isFa ? "شناسه کامل" : "Identified")}</div>
      </div>
      <div class="meta">
        <div>${summary.totalEmployees} ${isFa ? "کارمند یکتا" : "Unique Employees"}</div>
        <div>${summary.totalExaminations} ${isFa ? "کل معاینات" : "Total Examinations"}</div>
      </div>
    </header>

    <h2>${isFa ? "۱. خلاصه مدیریتی و ارزیابی کلی" : "1. Executive Summary"}</h2>
    <p style="font-size:13px;">${escapeHtml(synthesis.managementSummary)}</p>
    ${format === "detailed" ? `<p style="font-size:13px;color:#334155;">${escapeHtml(synthesis.overallAssessment)}</p>` : ""}

    <div class="kpis">
      <div class="kpi"><div class="lbl">${isFa ? "کل معاینات" : "Total Exams"}</div><div class="val">${summary.totalExaminations}</div></div>
      <div class="kpi"><div class="lbl">${isFa ? "یافته‌های غیرطبیعی" : "Abnormal Rate"}</div><div class="val">${summary.abnormalRatePct}% (${summary.abnormalExams})</div></div>
      <div class="kpi"><div class="lbl">${isFa ? "بلامانع (مناسب کار)" : "Fit for Work"}</div><div class="val">${summary.fitForWorkPct}%</div></div>
      <div class="kpi"><div class="lbl">${isFa ? "ارجاع به متخصص" : "Specialist Referrals"}</div><div class="val">${summary.specialistReferralCount}</div></div>
    </div>

    <h2>${isFa ? "۲. مقایسه آماری واحدها" : "2. Departmental Comparison"}</h2>
    <table>
      <thead><tr>
        <th>${isFa ? "واحد" : "Department"}</th>
        <th class="num">${isFa ? "تعداد" : "Exams"}</th>
        <th class="num">${isFa ? "اختلال %" : "Abnormal %"}</th>
        <th class="num">${isFa ? "پرفشاری %" : "HTN %"}</th>
        <th class="num">${isFa ? "شنوایی %" : "Audio %"}</th>
        <th class="num">${isFa ? "اسپیرومتری %" : "Spiro %"}</th>
        <th class="num">${isFa ? "ریسک" : "Risk"}</th>
      </tr></thead>
      <tbody>${deptRows}</tbody>
    </table>

    <h2>${isFa ? "۳. یافته‌های غیرطبیعی کلیدی" : "3. Key Abnormal Findings"}</h2>
    <table>
      <thead><tr>
        <th>${isFa ? "شاخص پزشکی" : "Indicator"}</th>
        <th class="num">${isFa ? "فراوانی" : "Affected"}</th>
        <th class="num">${isFa ? "شیوع" : "Prevalence"}</th>
        <th>${isFa ? "اولویت" : "Priority"}</th>
        <th>${isFa ? "اقدام پیشنهادی" : "Follow-up"}</th>
      </tr></thead>
      <tbody>${abnRows}</tbody>
    </table>

    <h2>${isFa ? "۴. ارزیابی ریسک و توصیه‌ها" : "4. Risk Assessment & Recommendations"}</h2>
    <p style="font-size:13px;">${escapeHtml(synthesis.occupationalRiskAssessment)}</p>
    <ul>${recItems}</ul>

    ${
      format === "detailed"
        ? `<h2>${isFa ? "۵. پیوست فهرست معاینات" : "5. Examination Register Appendix"}</h2>
           <table><thead><tr>
             <th>${isFa ? "شناسه" : "ID"}</th>
             <th>${isFa ? "واحد" : "Department"}</th>
             <th>${isFa ? "تاریخ" : "Date"}</th>
             <th class="num">BMI</th>
             <th class="num">BP</th>
             <th class="num">FBS</th>
             <th>${isFa ? "تناسب شغلی" : "Fitness"}</th>
           </tr></thead><tbody>${appendixRows}</tbody></table>`
        : ""
    }

    <footer>${escapeHtml(synthesis.methodologicalDisclaimer)}</footer>
  </div>
</body>
</html>`;

  const blob = new Blob(["\uFEFF" + html], { type: "text/html;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `OccuMed_${format}_Report_${lang.toUpperCase()}_${new Date().toISOString().slice(0, 10)}.html`;
  a.click();
  URL.revokeObjectURL(url);
}

export async function downloadProjectSourceZip(): Promise<void> {
  const response = await fetch("/api/download-source");
  if (!response.ok) {
    throw new Error("Unable to generate project ZIP archive.");
  }
  const blob = await response.blob();
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "OccuMed_Analytics_Source.zip";
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

