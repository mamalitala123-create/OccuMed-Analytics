import * as XLSX from "xlsx";
import type { ExamRecord, ExamType, FitnessStatus, Gender, ScreeningStatus } from "../types/occupationalHealth";
import { computeBmi } from "./medicalAnalytics";

export interface FieldDefinition {
  key: keyof ExamRecord;
  labelEn: string;
  labelFa: string;
  type: "string" | "number" | "date" | "gender" | "examType" | "fitness" | "screening" | "spiroPattern";
  aliases: string[];
}

export const CLINICAL_FIELDS: FieldDefinition[] = [
  {
    key: "employeeId",
    labelEn: "Employee ID",
    labelFa: "کد پرسنلی",
    type: "string",
    aliases: ["employee id", "emp id", "employee_id", "empid", "id", "personnel code", "staff id", "کد پرسنلی", "شماره پرسنلی", "کد کارمند", "شناسه کارمند"],
  },
  {
    key: "fullName",
    labelEn: "Full Name",
    labelFa: "نام و نام خانوادگی",
    type: "string",
    aliases: ["full name", "fullname", "name", "employee name", "نام و نام خانوادگی", "نام کامل", "نام", "نام کارمند"],
  },
  {
    key: "age",
    labelEn: "Age",
    labelFa: "سن",
    type: "number",
    aliases: ["age", "years", "سن", "سن کارمند"],
  },
  {
    key: "gender",
    labelEn: "Gender",
    labelFa: "جنسیت",
    type: "gender",
    aliases: ["gender", "sex", "جنسیت", "جنس"],
  },
  {
    key: "jobTitle",
    labelEn: "Job Title",
    labelFa: "عنوان شغلی",
    type: "string",
    aliases: ["job title", "job_title", "job", "position", "occupation", "role", "سمت", "سمت شغلی", "عنوان شغلی", "شغل"],
  },
  {
    key: "department",
    labelEn: "Department",
    labelFa: "بخش / دپارتمان",
    type: "string",
    aliases: ["department", "dept", "division", "section", "بخش", "دپارتمان", "اداره", "واحد سازمانی"],
  },
  {
    key: "workUnit",
    labelEn: "Work Unit",
    labelFa: "واحد کاری",
    type: "string",
    aliases: ["work unit", "work_unit", "unit", "workshop", "line", "واحد کاری", "واحد", "کارگاه", "سالن"],
  },
  {
    key: "company",
    labelEn: "Company",
    labelFa: "شرکت",
    type: "string",
    aliases: ["company", "organization", "org", "plant", "site", "شرکت", "سازمان", "کارخانه"],
  },
  {
    key: "yearsOfEmployment",
    labelEn: "Years of Employment",
    labelFa: "سابقه کار (سال)",
    type: "number",
    aliases: ["years of employment", "tenure", "experience", "service years", "سابقه کار", "سابقه", "سنوات", "مدت اشتغال"],
  },
  {
    key: "occupationalExposure",
    labelEn: "Occupational Exposure",
    labelFa: "نوع مواجهه شغلی",
    type: "string",
    aliases: ["occupational exposure", "exposure", "hazards", "hazard", "مواجهه شغلی", "مواجهه", "عوامل زیان آور", "نوع مواجهه"],
  },
  {
    key: "examDate",
    labelEn: "Examination Date",
    labelFa: "تاریخ معاینه",
    type: "date",
    aliases: ["examination date", "exam date", "exam_date", "date", "تاریخ معاینه", "تاریخ", "تاریخ آزمایش"],
  },
  {
    key: "examType",
    labelEn: "Examination Type",
    labelFa: "نوع معاینه",
    type: "examType",
    aliases: ["exam type", "examination type", "type", "نوع معاینه", "دوره معاینه"],
  },
  {
    key: "heightCm",
    labelEn: "Height (cm)",
    labelFa: "قد (سانتی‌متر)",
    type: "number",
    aliases: ["height", "height cm", "height_cm", "ht", "قد", "قد (سانتی‌متر)", "قد cm"],
  },
  {
    key: "weightKg",
    labelEn: "Weight (kg)",
    labelFa: "وزن (کیلوگرم)",
    type: "number",
    aliases: ["weight", "weight kg", "weight_kg", "wt", "وزن", "وزن (کیلوگرم)", "وزن kg"],
  },
  {
    key: "bmi",
    labelEn: "BMI",
    labelFa: "شاخص توده بدنی (BMI)",
    type: "number",
    aliases: ["bmi", "body mass index", "شاخص توده بدنی", "بی ام آی"],
  },
  {
    key: "systolicBP",
    labelEn: "Systolic BP (mmHg)",
    labelFa: "فشار خون سیستولیک",
    type: "number",
    aliases: ["systolic", "systolic bp", "sbp", "bp sys", "sys", "فشار سیستولیک", "فشار خون سیستولیک", "سیستولیک"],
  },
  {
    key: "diastolicBP",
    labelEn: "Diastolic BP (mmHg)",
    labelFa: "فشار خون دیاستولیک",
    type: "number",
    aliases: ["diastolic", "diastolic bp", "dbp", "bp dia", "dia", "فشار دیاستولیک", "فشار خون دیاستولیک", "دیاستولیک"],
  },
  {
    key: "fbs",
    labelEn: "Fasting Blood Sugar (FBS)",
    labelFa: "قند خون ناشتا (FBS)",
    type: "number",
    aliases: ["fbs", "fasting blood sugar", "glucose", "blood sugar", "قند ناشتا", "قند خون ناشتا", "قند خون"],
  },
  {
    key: "hemoglobin",
    labelEn: "Hemoglobin (Hb)",
    labelFa: "هموگلوبین (Hb)",
    type: "number",
    aliases: ["hemoglobin", "hb", "hgb", "هموگلوبین"],
  },
  {
    key: "hematocrit",
    labelEn: "Hematocrit (Hct)",
    labelFa: "هماتوکریت (Hct)",
    type: "number",
    aliases: ["hematocrit", "hct", "هماتوکریت"],
  },
  {
    key: "wbc",
    labelEn: "WBC (x10³/µL)",
    labelFa: "گلبول سفید (WBC)",
    type: "number",
    aliases: ["wbc", "white blood cell", "white blood cells", "گلبول سفید", "لکوسیت"],
  },
  {
    key: "platelets",
    labelEn: "Platelets (x10³/µL)",
    labelFa: "پلاکت (Plt)",
    type: "number",
    aliases: ["platelets", "platelet", "plt", "پلاکت"],
  },
  {
    key: "ast",
    labelEn: "AST (SGOT)",
    labelFa: "آنزیم کبدی AST",
    type: "number",
    aliases: ["ast", "sgot", "ast (sgot)", "آنزیم ast"],
  },
  {
    key: "alt",
    labelEn: "ALT (SGPT)",
    labelFa: "آنزیم کبدی ALT",
    type: "number",
    aliases: ["alt", "sgpt", "alt (sgpt)", "آنزیم alt"],
  },
  {
    key: "creatinine",
    labelEn: "Creatinine (Cr)",
    labelFa: "کراتینین (Cr)",
    type: "number",
    aliases: ["creatinine", "cr", "creat", "کراتینین"],
  },
  {
    key: "bun",
    labelEn: "BUN",
    labelFa: "اوره خون (BUN)",
    type: "number",
    aliases: ["bun", "urea", "blood urea nitrogen", "اوره", "اوره خون"],
  },
  {
    key: "cholesterol",
    labelEn: "Total Cholesterol",
    labelFa: "کلسترول کل",
    type: "number",
    aliases: ["cholesterol", "total cholesterol", "chol", "tc", "کلسترول", "کلسترول کل"],
  },
  {
    key: "ldl",
    labelEn: "LDL Cholesterol",
    labelFa: "چربی LDL",
    type: "number",
    aliases: ["ldl", "ldl-c", "ldl cholesterol"],
  },
  {
    key: "hdl",
    labelEn: "HDL Cholesterol",
    labelFa: "چربی HDL",
    type: "number",
    aliases: ["hdl", "hdl-c", "hdl cholesterol"],
  },
  {
    key: "triglycerides",
    labelEn: "Triglycerides (TG)",
    labelFa: "تری‌گلیسرید (TG)",
    type: "number",
    aliases: ["triglycerides", "triglyceride", "tg", "تری گلیسرید", "تری‌گلیسرید"],
  },
  {
    key: "audiometryStatus",
    labelEn: "Audiometry Result",
    labelFa: "نتیجه شنوایی‌سنجی",
    type: "screening",
    aliases: ["audiometry", "audiometry result", "hearing", "شنوایی سنجی", "شنوایی‌سنجی", "ادیومتری", "نتیجه ادیومتری"],
  },
  {
    key: "audiometryLeftDb",
    labelEn: "Audiometry Left (dB)",
    labelFa: "آستانه شنوایی چپ (dB)",
    type: "number",
    aliases: ["audiometry left", "left ear db", "audio left", "شنوایی چپ", "گوش چپ"],
  },
  {
    key: "audiometryRightDb",
    labelEn: "Audiometry Right (dB)",
    labelFa: "آستانه شنوایی راست (dB)",
    type: "number",
    aliases: ["audiometry right", "right ear db", "audio right", "شنوایی راست", "گوش راست"],
  },
  {
    key: "spirometryStatus",
    labelEn: "Spirometry Result",
    labelFa: "نتیجه اسپیرومتری",
    type: "screening",
    aliases: ["spirometry", "spirometry result", "اسپیرومتری", "نتیجه اسپیرومتری", "عملکرد ریه"],
  },
  {
    key: "fvcPercent",
    labelEn: "Spirometry FVC (%)",
    labelFa: "اسپیرومتری FVC (%)",
    type: "number",
    aliases: ["fvc", "fvc%", "fvc percent"],
  },
  {
    key: "fev1Percent",
    labelEn: "Spirometry FEV1 (%)",
    labelFa: "اسپیرومتری FEV1 (%)",
    type: "number",
    aliases: ["fev1", "fev1%", "fev1 percent"],
  },
  {
    key: "fev1FvcRatio",
    labelEn: "FEV1/FVC Ratio (%)",
    labelFa: "نسبت FEV1/FVC (%)",
    type: "number",
    aliases: ["fev1/fvc", "fev1 fvc", "fev1_fvc", "ratio", "نسبت fev1/fvc"],
  },
  {
    key: "visionStatus",
    labelEn: "Vision Test Result",
    labelFa: "نتیجه بینایی‌سنجی",
    type: "screening",
    aliases: ["vision", "vision test", "ophthalmology", "اپتومتری", "بینایی", "بینایی سنجی", "بینایی‌سنجی"],
  },
  {
    key: "musculoskeletalStatus",
    labelEn: "Musculoskeletal Exam",
    labelFa: "معاینه اسکلتی-عضلانی",
    type: "screening",
    aliases: ["musculoskeletal", "msk", "ergonomic", "اسکلتی عضلانی", "اسکلتی-عضلانی", "معاینه اسکلتی"],
  },
  {
    key: "ecgStatus",
    labelEn: "ECG Result",
    labelFa: "نتیجه نوار قلب (ECG)",
    type: "screening",
    aliases: ["ecg", "ekg", "ecg result", "نوار قلب", "الکتروکاردیوگرام"],
  },
  {
    key: "chestXrayStatus",
    labelEn: "Chest X-Ray",
    labelFa: "رادیوگرافی قفسه سینه",
    type: "screening",
    aliases: ["chest x-ray", "chest xray", "cxr", "x-ray", "عکس قفسه سینه", "رادیوگرافی قفسه سینه", "رادیوگرافی"],
  },
  {
    key: "otherClinicalFindings",
    labelEn: "Other Clinical Findings",
    labelFa: "سایر یافته‌های بالینی",
    type: "string",
    aliases: ["other clinical findings", "other findings", "notes", "remarks", "سایر یافته‌ها", "توضیحات", "یافته‌های بالینی"],
  },
  {
    key: "finalAssessment",
    labelEn: "Final Assessment",
    labelFa: "ارزیابی نهایی طب کار",
    type: "string",
    aliases: ["final assessment", "assessment", "physician comment", "ارزیابی نهایی", "نظریه پزشک"],
  },
  {
    key: "fitnessStatus",
    labelEn: "Fitness for Work Status",
    labelFa: "وضعیت تناسب شغلی",
    type: "fitness",
    aliases: ["fitness", "fitness for work", "fitness status", "work fitness", "تناسب شغلی", "وضعیت تناسب شغلی", "صلاحیت شغلی", "بلامانع"],
  },
];

// Convert Persian/Arabic digits to Western ASCII digits
export function normalizeDigits(input: string): string {
  const persian = "۰۱۲۳۴۵۶۷۸۹";
  const arabic = "٠١٢٣٤٥٦٧٨٩";
  let out = input;
  for (let i = 0; i < 10; i++) {
    out = out.replaceAll(persian[i], String(i)).replaceAll(arabic[i], String(i));
  }
  return out;
}

function normalizeHeader(h: string): string {
  return normalizeDigits(h)
    .toLowerCase()
    .replace(/[\u200c\u200f_()-]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function autoMapColumns(headers: string[]): Record<string, keyof ExamRecord | ""> {
  const mapping: Record<string, keyof ExamRecord | ""> = {};
  const usedFields = new Set<string>();

  for (const rawHeader of headers) {
    const norm = normalizeHeader(rawHeader);
    let matched: keyof ExamRecord | "" = "";

    // Exact alias match first
    for (const field of CLINICAL_FIELDS) {
      if (usedFields.has(field.key)) continue;
      if (field.aliases.some((a) => normalizeHeader(a) === norm)) {
        matched = field.key;
        break;
      }
    }

    // Substring match fallback
    if (!matched) {
      for (const field of CLINICAL_FIELDS) {
        if (usedFields.has(field.key)) continue;
        if (field.aliases.some((a) => norm.includes(normalizeHeader(a)) && normalizeHeader(a).length >= 3)) {
          matched = field.key;
          break;
        }
      }
    }

    mapping[rawHeader] = matched;
    if (matched) usedFields.add(matched);
  }

  return mapping;
}

function parseNumber(val: unknown): number | undefined {
  if (val === null || val === undefined || val === "") return undefined;
  if (typeof val === "number") return Number.isFinite(val) ? val : undefined;
  const cleaned = normalizeDigits(String(val)).replace(/,/g, "").trim();
  const match = cleaned.match(/-?\d+(\.\d+)?/);
  if (!match) return undefined;
  const num = Number(match[0]);
  return Number.isFinite(num) ? num : undefined;
}

function parseDate(val: unknown): string {
  if (!val) return new Date().toISOString().slice(0, 10);
  if (typeof val === "number" && val > 25000 && val < 65000) {
    // Excel serial date
    const utcDays = Math.floor(val - 25569);
    const d = new Date(utcDays * 86400 * 1000);
    if (!Number.isNaN(d.getTime())) return d.toISOString().slice(0, 10);
  }
  const str = normalizeDigits(String(val)).trim();
  if (/^\d{4}-\d{2}-\d{2}/.test(str)) return str.slice(0, 10);
  if (/^\d{4}\/\d{1,2}\/\d{1,2}/.test(str)) {
    const [y, m, d] = str.split("/");
    return `${y}-${m.padStart(2, "0")}-${d.padStart(2, "0")}`;
  }
  const parsed = new Date(str);
  if (!Number.isNaN(parsed.getTime())) return parsed.toISOString().slice(0, 10);
  return str;
}

function parseGender(val: unknown): Gender {
  const s = String(val || "").trim().toLowerCase();
  if (!s) return "";
  if (["m", "male", "man", "مرد", "آقا", "مذکر"].includes(s)) return "Male";
  if (["f", "female", "woman", "زن", "خانم", "مونث"].includes(s)) return "Female";
  return "Other";
}

function parseScreening(val: unknown): ScreeningStatus | undefined {
  const s = String(val || "").trim().toLowerCase();
  if (!s) return undefined;
  if (["normal", "nl", "ok", "pass", "طبیعی", "نرمال", "سالم"].some((k) => s.includes(k))) return "Normal";
  if (["borderline", "mild", "مرزی", "خفیف"].some((k) => s.includes(k))) return "Borderline";
  if (["abnormal", "abn", "fail", "loss", "shift", "obstructive", "restrictive", "غیرطبیعی", "اختلال", "کاهش", "دارای یافته"].some((k) => s.includes(k))) return "Abnormal";
  return "Not Tested";
}

function parseFitness(val: unknown): FitnessStatus {
  const s = String(val || "").trim().toLowerCase();
  if (!s) return "";
  if (s.includes("restrict") || s.includes("مشروط") || s.includes("محدودیت")) return "Fit with Restrictions";
  if (s.includes("pending") || s.includes("referral") || s.includes("ارجاع") || s.includes("متخصص")) return "Pending Specialist Review";
  if (s.includes("temp") || s.includes("موقت")) return "Temporarily Unfit";
  if (s.includes("unfit") || s.includes("عدم صلاحیت") || s.includes("غیرمناسب")) return "Unfit for Work";
  if (s.includes("fit") || s.includes("بلامانع") || s.includes("مناسب")) return "Fit for Work";
  return "";
}

function parseExamType(val: unknown): ExamType {
  const s = String(val || "").trim().toLowerCase();
  if (!s) return "Periodic";
  if (s.includes("pre") || s.includes("بدو") || s.includes("استخدام")) return "Pre-employment";
  if (s.includes("return") || s.includes("بازگشت")) return "Return-to-work";
  if (s.includes("special") || s.includes("اختصاصی") || s.includes("ویژه")) return "Special Surveillance";
  if (s.includes("exit") || s.includes("خروج") || s.includes("پایان")) return "Exit";
  return "Periodic";
}

export interface ParsedSpreadsheet {
  fileName: string;
  headers: string[];
  rawRows: Record<string, unknown>[];
  suggestedMapping: Record<string, keyof ExamRecord | "">;
}

export async function parseUploadedFile(file: File): Promise<ParsedSpreadsheet> {
  const buffer = await file.arrayBuffer();
  const workbook = XLSX.read(buffer, { type: "array" });
  const firstSheet = workbook.SheetNames[0];
  if (!firstSheet) {
    throw new Error("Uploaded workbook does not contain any readable sheets.");
  }
  const sheet = workbook.Sheets[firstSheet];
  const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet, { defval: "" });
  if (rows.length === 0) {
    throw new Error("The selected sheet has no data rows.");
  }
  const headers = Object.keys(rows[0]);
  return {
    fileName: file.name,
    headers,
    rawRows: rows,
    suggestedMapping: autoMapColumns(headers),
  };
}

export interface MappedRowResult {
  rowIndex: number;
  record: ExamRecord;
  status: "valid" | "warning" | "invalid";
  isDuplicate: boolean;
  messages: string[];
}

export function transformRowsWithMapping(
  rawRows: Record<string, unknown>[],
  mapping: Record<string, keyof ExamRecord | "">,
  existingRecords: ExamRecord[]
): MappedRowResult[] {
  const existingKeys = new Set(
    existingRecords.map((r) => `${r.employeeId.trim().toLowerCase()}__${r.examDate.trim()}`)
  );
  const batchKeys = new Set<string>();

  return rawRows.map((row, idx) => {
    const partial: Partial<ExamRecord> = {
      id: `imp_${Date.now()}_${idx}_${Math.random().toString(36).slice(2, 6)}`,
      isDemo: false,
    };

    // Also handle combined BP strings like "135/85" if mapped to systolicBP
    for (const [colName, targetField] of Object.entries(mapping)) {
      if (!targetField) continue;
      const val = row[colName];
      if (val === undefined || val === null || String(val).trim() === "") continue;

      if (targetField === "systolicBP" && typeof val === "string" && val.includes("/")) {
        const [s, d] = normalizeDigits(val).split("/").map((x) => parseNumber(x));
        if (s) partial.systolicBP = s;
        if (d && !partial.diastolicBP) partial.diastolicBP = d;
        continue;
      }

      const def = CLINICAL_FIELDS.find((f) => f.key === targetField);
      if (!def) continue;

      switch (def.type) {
        case "number":
          (partial as Record<string, unknown>)[targetField] = parseNumber(val);
          break;
        case "date":
          partial.examDate = parseDate(val);
          break;
        case "gender":
          partial.gender = parseGender(val);
          break;
        case "examType":
          partial.examType = parseExamType(val);
          break;
        case "fitness":
          partial.fitnessStatus = parseFitness(val);
          break;
        case "screening":
          (partial as Record<string, unknown>)[targetField] = parseScreening(val);
          break;
        default:
          (partial as Record<string, unknown>)[targetField] = normalizeDigits(String(val)).trim();
      }
    }

    // Compute BMI when height & weight exist
    partial.bmi = computeBmi(partial.heightCm, partial.weightKg, partial.bmi);
    if (!partial.examDate) partial.examDate = new Date().toISOString().slice(0, 10);
    if (!partial.examType) partial.examType = "Periodic";

    const messages: string[] = [];
    let status: "valid" | "warning" | "invalid" = "valid";

    if (!partial.employeeId || !String(partial.employeeId).trim()) {
      status = "invalid";
      messages.push("Missing Employee ID");
    }

    if (
      typeof partial.systolicBP === "number" &&
      typeof partial.diastolicBP === "number" &&
      partial.systolicBP <= partial.diastolicBP
    ) {
      status = status === "invalid" ? "invalid" : "warning";
      messages.push("Systolic BP <= Diastolic BP");
    }

    if (typeof partial.age === "number" && (partial.age < 16 || partial.age > 85)) {
      status = status === "invalid" ? "invalid" : "warning";
      messages.push("Age outside 16–85 range");
    }

    if (!partial.department) {
      status = status === "invalid" ? "invalid" : "warning";
      messages.push("Missing Department");
    }

    const key = `${(partial.employeeId || "").trim().toLowerCase()}__${(partial.examDate || "").trim()}`;
    const isDuplicate = Boolean(partial.employeeId && (existingKeys.has(key) || batchKeys.has(key)));
    if (partial.employeeId) batchKeys.add(key);

    if (isDuplicate) {
      messages.push("Duplicate Employee ID + Exam Date");
    }

    return {
      rowIndex: idx + 1,
      record: {
        id: partial.id!,
        employeeId: partial.employeeId || "",
        examDate: partial.examDate!,
        ...partial,
      },
      status,
      isDuplicate,
      messages,
    };
  });
}

export function downloadImportTemplate(lang: "en" | "fa"): void {
  const rows =
    lang === "fa"
      ? [
          {
            "کد پرسنلی": "EMP-2001",
            "نام و نام خانوادگی": "علی رضایی",
            "سن": 38,
            "جنسیت": "مرد",
            "عنوان شغلی": "جوشکار صنعتی",
            "بخش": "جوشکاری و ساخت",
            "واحد کاری": "سالن ۲",
            "شرکت": "صنایع فولاد پارس",
            "سابقه کار": 11,
            "مواجهه شغلی": "صدا، دود جوشکاری",
            "تاریخ معاینه": "2026-03-15",
            "نوع معاینه": "ادواری",
            "قد": 176,
            "وزن": 86,
            "فشار خون سیستولیک": 136,
            "فشار خون دیاستولیک": 88,
            "قند خون ناشتا": 108,
            "هموگلوبین": 15.1,
            "هماتوکریت": 45,
            "گلبول سفید": 6.8,
            "پلاکت": 240,
            "AST": 32,
            "ALT": 46,
            "کراتینین": 1.0,
            "BUN": 15,
            "کلسترول": 218,
            "LDL": 138,
            "HDL": 41,
            "تری‌گلیسرید": 175,
            "شنوایی‌سنجی": "غیرطبیعی",
            "آستانه شنوایی چپ": 35,
            "آستانه شنوایی راست": 32,
            "اسپیرومتری": "طبیعی",
            "FVC": 91,
            "FEV1": 87,
            "FEV1/FVC": 78,
            "بینایی‌سنجی": "طبیعی",
            "اسکلتی-عضلانی": "غیرطبیعی",
            "نوار قلب": "طبیعی",
            "رادیوگرافی قفسه سینه": "طبیعی",
            "وضعیت تناسب شغلی": "مشروط",
          },
        ]
      : [
          {
            "Employee ID": "EMP-2001",
            "Full Name": "Reza Karimi",
            Age: 38,
            Gender: "Male",
            "Job Title": "Industrial Welder",
            Department: "Welding & Fabrication",
            "Work Unit": "Bay 2",
            Company: "Pars Industrial Group",
            "Years of Employment": 11,
            "Occupational Exposure": "Noise, Welding Fumes",
            "Examination Date": "2026-03-15",
            "Exam Type": "Periodic",
            "Height (cm)": 176,
            "Weight (kg)": 86,
            "Systolic BP": 136,
            "Diastolic BP": 88,
            FBS: 108,
            Hemoglobin: 15.1,
            Hematocrit: 45,
            WBC: 6.8,
            Platelets: 240,
            AST: 32,
            ALT: 46,
            Creatinine: 1.0,
            BUN: 15,
            Cholesterol: 218,
            LDL: 138,
            HDL: 41,
            Triglycerides: 175,
            Audiometry: "Abnormal",
            "Audiometry Left": 35,
            "Audiometry Right": 32,
            Spirometry: "Normal",
            FVC: 91,
            FEV1: 87,
            "FEV1/FVC": 78,
            Vision: "Normal",
            Musculoskeletal: "Abnormal",
            ECG: "Normal",
            "Chest X-Ray": "Normal",
            "Fitness for Work": "Fit with Restrictions",
          },
        ];

  const ws = XLSX.utils.json_to_sheet(rows);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "Occupational_Exams");
  XLSX.writeFile(wb, lang === "fa" ? "OccuMed_Template_FA.xlsx" : "OccuMed_Template_EN.xlsx");
}
