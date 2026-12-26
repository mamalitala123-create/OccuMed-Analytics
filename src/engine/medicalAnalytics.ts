import type {
  AIReportPayload,
  AbnormalityCategory,
  AbnormalityStat,
  AnalyticsSummary,
  ClinicalReferenceRanges,
  DataQualityIssue,
  DepartmentStats,
  ExamRecord,
  FilterState,
  Language,
  PriorityLevel,
  RecordEvaluation,
} from "../types/occupationalHealth";

const PRIORITY_RANK: Record<PriorityLevel, number> = {
  "Urgent Clinical Review": 4,
  "High Priority": 3,
  "Moderate Priority": 2,
  "Low Priority": 1,
};

function higherPriority(a?: PriorityLevel, b?: PriorityLevel): PriorityLevel | undefined {
  if (!a) return b;
  if (!b) return a;
  return PRIORITY_RANK[a] >= PRIORITY_RANK[b] ? a : b;
}

export function computeBmi(heightCm?: number, weightKg?: number, fallbackBmi?: number): number | undefined {
  if (heightCm && weightKg && heightCm > 80 && heightCm < 250 && weightKg > 25 && weightKg < 300) {
    const hMeters = heightCm / 100;
    return Number((weightKg / (hMeters * hMeters)).toFixed(1));
  }
  if (typeof fallbackBmi === "number" && Number.isFinite(fallbackBmi) && fallbackBmi > 10 && fallbackBmi < 80) {
    return Number(fallbackBmi.toFixed(1));
  }
  return undefined;
}

export function getAgeGroup(age?: number): string {
  if (typeof age !== "number" || !Number.isFinite(age)) return "Unknown";
  if (age < 25) return "<25";
  if (age <= 34) return "25–34";
  if (age <= 44) return "35–44";
  if (age <= 54) return "45–54";
  return "55+";
}

export function anonymizeEmployeeId(employeeId: string, indexMap?: Map<string, string>): string {
  if (indexMap && indexMap.has(employeeId)) {
    return indexMap.get(employeeId)!;
  }
  // Deterministic non-reversible cohort hash code
  let hash = 2166136261;
  for (let i = 0; i < employeeId.length; i++) {
    hash ^= employeeId.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  const code = `EMP-${Math.abs(hash).toString(36).toUpperCase().slice(0, 6).padStart(6, "0")}`;
  if (indexMap) indexMap.set(employeeId, code);
  return code;
}

interface AbnormalityMeta {
  category: AbnormalityCategory;
  labelEn: string;
  labelFa: string;
  relevanceEn: string;
  relevanceFa: string;
  followUpEn: string;
  followUpFa: string;
}

const ABNORMALITY_META: Record<string, AbnormalityMeta> = {
  BMI_OBESE: {
    category: "Anthropometric (BMI)",
    labelEn: "Obesity (BMI >= 30)",
    labelFa: "چاقی (BMI بالا)",
    relevanceEn: "Associated with elevated cardiometabolic strain, musculoskeletal load, and heat stress intolerance in physically demanding or shift-based roles.",
    relevanceFa: "مرتبط با افزایش بار قلبی‌متابولیک، فشار اسکلتی‌عضلانی و کاهش تحمل گرما در مشاغل پرتحرک یا نوبت‌کاری.",
    followUpEn: "Lifestyle counseling, metabolic panel review, ergonomic workstation evaluation, and 6-month weight/BP reassessment.",
    followUpFa: "مشاوره تغذیه و فعالیت بدنی، بررسی پانل متابولیک، ارزیابی ارگونومیک و پیگیری ۶ ماهه.",
  },
  BMI_UNDERWEIGHT: {
    category: "Anthropometric (BMI)",
    labelEn: "Underweight (Low BMI)",
    labelFa: "کمبود وزن (BMI پایین)",
    relevanceEn: "May reduce physical endurance in heavy manual handling or signal underlying nutritional/medical conditions.",
    relevanceFa: "ممکن است استقامت بدنی در حمل دستی بار را کاهش دهد یا نیازمند بررسی تغذیه‌ای/بالینی باشد.",
    followUpEn: "Primary care evaluation and nutritional assessment prior to strenuous physical assignment.",
    followUpFa: "ارزیابی پزشکی پایه و مشاوره تغذیه پیش از انجام وظایف سنگین فیزیکی.",
  },
  BP_HYPERTENSION: {
    category: "Cardiovascular (BP / ECG)",
    labelEn: "Elevated Blood Pressure / Hypertension Screening",
    labelFa: "فشار خون بالا (غربالگری پرفشاری)",
    relevanceEn: "Shift work, chronic occupational noise, high job strain, and heat exposure are documented statistical correlates of elevated blood pressure.",
    relevanceFa: "نوبت‌کاری، صدای مزمن محیط کار، استرس شغلی و مواجهه با گرما با افزایش فشار خون ارتباط آماری دارند.",
    followUpEn: "Repeat standardized BP measurement on 2 separate occasions; urgent physician referral if Stage 2 or >=180/120 mmHg; review safety-sensitive tasks (heights/driving).",
    followUpFa: "تکرار استاندارد فشار خون در ۲ نوبت مجزا؛ ارجاع فوری پزشک در موارد شدید و بررسی مشاغل حساس به ایمنی (کار در ارتفاع/رانندگی).",
  },
  FBS_ELEVATED: {
    category: "Metabolic (FBS / Lipids)",
    labelEn: "Elevated Fasting Blood Sugar (Hyperglycemia / Prediabetes)",
    labelFa: "قند خون ناشتا بالا (پیش‌دیابت / هایپرگلیسمی)",
    relevanceEn: "Uncontrolled glycemic excursions carry acute safety risks (hypoglycemia/fatigue) for heavy machinery operators, drivers, and lone workers.",
    relevanceFa: "نوسانات کنترل‌نشده قند خون می‌تواند در اپراتورهای ماشین‌آلات سنگین و رانندگان ریسک ایمنی ایجاد کند.",
    followUpEn: "Confirm fasting status, order HbA1c and repeat FBS, physician referral for glycemic control and fitness review for safety-critical duties.",
    followUpFa: "تأیید ناشتا بودن، درخواست آزمایش HbA1c و تکرار FBS، ارجاع پزشکی و بررسی تناسب شغلی در وظایف حساس.",
  },
  LIPID_DYSLIPIDEMIA: {
    category: "Metabolic (FBS / Lipids)",
    labelEn: "Dyslipidemia (Elevated Cholesterol / LDL / TG or Low HDL)",
    labelFa: "اختلال چربی خون (دیس‌لیپیدمی)",
    relevanceEn: "Increases long-term cardiovascular risk, particularly in sedentary, night-shift, or high-stress industrial roles.",
    relevanceFa: "افزایش ریسک قلبی‌عروقی به‌ویژه در کارکنان کم‌تحرک، شیفت شب یا دارای استرس شغلی بالا.",
    followUpEn: "10-year cardiovascular risk stratification, dietary/exercise intervention, and physician follow-up lipid panel.",
    followUpFa: "محاسبه ریسک قلبی‌عروقی، مداخلات سبک زندگی و تکرار پروفایل چربی خون با نظر پزشک.",
  },
  CBC_ANEMIA_OR_HB: {
    category: "Hematology (CBC)",
    labelEn: "Abnormal Hemoglobin / Hematocrit",
    labelFa: "اختلال هموگلوبین یا هماتوکریت",
    relevanceEn: "Reduced oxygen-carrying capacity lowers work tolerance; certain chemical exposures (e.g., lead, benzene) warrant hematologic surveillance.",
    relevanceFa: "کاهش ظرفیت حمل اکسیژن موجب افت توان کاری می‌شود و در مواجهه با برخی مواد شیمیایی (سرب، بنزن) نیازمند پایش هماتولوژیک است.",
    followUpEn: "Confirm with peripheral smear, ferritin/iron studies, and review chemical exposure history.",
    followUpFa: "تکرار CBC، بررسی ذخیره آهن/فریتین و مرور سابقه مواجهه شیمیایی.",
  },
  CBC_WBC_PLT: {
    category: "Hematology (CBC)",
    labelEn: "Abnormal WBC or Platelet Count",
    labelFa: "اختلال گلبول سفید (WBC) یا پلاکت",
    relevanceEn: "Requires ruling out acute infection or bone marrow suppression in workers exposed to solvents, aromatics, or ionizing radiation.",
    relevanceFa: "نیازمند رد عفونت حاد یا اثرات مغز استخوان در کارکنان در معرض حلال‌های آلی یا پرتو.",
    followUpEn: "Repeat CBC with differential in 2–4 weeks; expedite hematology referral if marked cytopenia or leukocytosis.",
    followUpFa: "تکرار CBC با دیفرانسیل طی ۲ تا ۴ هفته و ارجاع تخصصی در صورت اختلال قابل‌توجه.",
  },
  LIVER_ENZYMES: {
    category: "Hepatic (AST / ALT)",
    labelEn: "Elevated Liver Enzymes (AST / ALT)",
    labelFa: "افزایش آنزیم‌های کبدی (AST / ALT)",
    relevanceEn: "Commonly linked to metabolic fatty liver (MASLD), medications, or potential hepatotoxic chemical exposures (solvents, chlorinated hydrocarbons).",
    relevanceFa: "مرتبط با کبد چرب متابولیک، داروها یا مواجهه احتمالی با مواد شیمیایی هپاتوتوکسیک (حلال‌ها).",
    followUpEn: "Repeat LFTs with GGT/bilirubin, review solvent/chemical exposure controls, and refer to occupational/internal physician.",
    followUpFa: "تکرار تست‌های کبدی همراه با GGT، بررسی کنترل‌های مواجهه با حلال و ارجاع به پزشک متخصص.",
  },
  KIDNEY_FUNCTION: {
    category: "Renal (Creatinine / BUN)",
    labelEn: "Elevated Creatinine / BUN",
    labelFa: "اختلال شاخص‌های کلیوی (کراتینین / BUN)",
    relevanceEn: "Dehydration in hot industrial environments, uncontrolled hypertension, or heavy metal/nephrotoxic solvent exposure may affect renal markers.",
    relevanceFa: "کم‌آبی در محیط‌های گرم صنعتی، فشار خون کنترل‌نشده یا مواجهه با فلزات سنگین می‌تواند بر عملکرد کلیه اثر بگذارد.",
    followUpEn: "Calculate eGFR, obtain urinalysis, assess hydration protocols in heat-exposed units, and refer to physician.",
    followUpFa: "محاسبه eGFR، انجام آزمایش ادرار، بررسی هیدراتاسیون در محیط‌های گرم و ارجاع پزشکی.",
  },
  AUDIOMETRY_ABNORMAL: {
    category: "Audiometry",
    labelEn: "Abnormal Audiometry / Hearing Threshold Shift",
    labelFa: "اختلال شنوایی‌سنجی (کاهش شنوایی / افت آستانه)",
    relevanceEn: "Key sentinel finding in noise-exposed departments (>=85 dBA); early high-frequency notch suggests potential noise-induced hearing loss (NIHL).",
    relevanceFa: "یافته کلیدی در واحدهای دارای مواجهه با صدای بالا (بالای ۸۵ دسی‌بل)؛ نیازمند بررسی افت شنوایی ناشی از صدا (NIHL).",
    followUpEn: "Repeat audiogram after 14h noise-free rest, ENT/audiology evaluation, verify hearing protection fit, and conduct area noise dosimetry.",
    followUpFa: "تکرار ادیومتری پس از ۱۴ ساعت استراحت صوتی، ارجاع ENT، کنترل استفاده صحیح از گوشی حفاظتی و صداسنجی محیطی.",
  },
  SPIROMETRY_ABNORMAL: {
    category: "Spirometry / Respiratory",
    labelEn: "Abnormal Spirometry (Obstructive / Restrictive / Mixed)",
    labelFa: "اختلال اسپیرومتری (انسدادی / تحدیدی / مختلط)",
    relevanceEn: "Relevant for employees exposed to welding fumes, dusts, silica, vapors, or irritants; distinguishes occupational airway irritation from baseline disease.",
    relevanceFa: "حائز اهمیت در کارکنان در معرض دود جوشکاری، گردوغبار، بخارات و محرک‌های تنفسی.",
    followUpEn: "Confirm test quality (ATS/ERS repeatability), post-bronchodilator spirometry if indicated, pulmonology referral, and respirator fit-test/LEV audit.",
    followUpFa: "بررسی کیفیت آزمون، اسپیرومتری با برونکودیلاتور در صورت نیاز، ارجاع ریه و بررسی تهویه موضعی و ماسک تنفسی.",
  },
  VISION_ABNORMAL: {
    category: "Vision",
    labelEn: "Abnormal Vision Screening",
    labelFa: "اختلال بینایی در غربالگری",
    relevanceEn: "Impacts precision tasks, crane/forklift operation, electrical color coding, and VDU/screen ergonomics.",
    relevanceFa: "مؤثر بر کارهای دقیق، اپراتوری لیفتراک/جرثقیل، تشخیص رنگ سیم‌کشی و کار با نمایشگرها.",
    followUpEn: "Optometry/ophthalmology referral for corrective lenses; verify safety eyewear compliance.",
    followUpFa: "ارجاع به اپتومتریست/چشم‌پزشک جهت اصلاح عیوب انکساری و تأمین عینک ایمنی طبی.",
  },
  MSK_ABNORMAL: {
    category: "Musculoskeletal",
    labelEn: "Musculoskeletal Screening Finding",
    labelFa: "یافته غیرطبیعی اسکلتی-عضلانی",
    relevanceEn: "Strongly associated with repetitive motion, awkward postures, heavy lifting, and whole-body vibration.",
    relevanceFa: "دارای ارتباط قوی با حرکات تکراری، پوسچر نامناسب، حمل بار سنگین و ارتعاش.",
    followUpEn: "Ergonomic workplace risk assessment (REBA/RULA), physiotherapy/orthopedic referral, and temporary lifting restrictions if needed.",
    followUpFa: "ارزیابی ارگونومیک ایستگاه کار (REBA/RULA)، ارجاع فیزیوتراپی/ارتوپدی و اعمال محدودیت موقت حمل بار.",
  },
  ECG_OR_CXR_ABNORMAL: {
    category: "Cardiovascular (BP / ECG)",
    labelEn: "Abnormal ECG or Chest X-Ray Finding",
    labelFa: "یافته غیرطبیعی نوار قلب (ECG) یا رادیوگرافی قفسه سینه",
    relevanceEn: "Requires prompt clinical correlation before clearing workers for high-exertion, confined-space, or respirator-required duties.",
    relevanceFa: "نیازمند ارزیابی فوری بالینی پیش از تأیید کار در فضاهای بسته، فعالیت سنگین یا استفاده از رسپیراتور.",
    followUpEn: "Immediate cardiology/pulmonology review and temporary duty modification pending specialist clearance.",
    followUpFa: "ارجاع سریع قلب یا ریه و بررسی محدودیت موقت کاری تا دریافت تأییدیه متخصص.",
  },
};

export function evaluateRecord(record: ExamRecord, ranges: ClinicalReferenceRanges): RecordEvaluation {
  const findings: RecordEvaluation["findings"] = [];
  let highest: PriorityLevel | undefined;

  const computedBmi = computeBmi(record.heightCm, record.weightKg, record.bmi);
  let bmiCategory: RecordEvaluation["bmiCategory"];
  if (computedBmi !== undefined) {
    if (computedBmi < ranges.bmi.underweightMax) {
      bmiCategory = "Underweight";
      findings.push({
        code: "BMI_UNDERWEIGHT",
        category: "Anthropometric (BMI)",
        labelEn: ABNORMALITY_META.BMI_UNDERWEIGHT.labelEn,
        labelFa: ABNORMALITY_META.BMI_UNDERWEIGHT.labelFa,
        valueDisplay: `${computedBmi} kg/m²`,
        severity: "Low Priority",
        evidenceType: "Screening Finding",
      });
      highest = higherPriority(highest, "Low Priority");
    } else if (computedBmi <= ranges.bmi.normalMax) {
      bmiCategory = "Normal";
    } else if (computedBmi <= ranges.bmi.overweightMax) {
      bmiCategory = "Overweight";
    } else if (computedBmi <= ranges.bmi.obese1Max) {
      bmiCategory = "Obese I";
      findings.push({
        code: "BMI_OBESE",
        category: "Anthropometric (BMI)",
        labelEn: ABNORMALITY_META.BMI_OBESE.labelEn,
        labelFa: ABNORMALITY_META.BMI_OBESE.labelFa,
        valueDisplay: `${computedBmi} kg/m²`,
        severity: "Moderate Priority",
        evidenceType: "Screening Finding",
      });
      highest = higherPriority(highest, "Moderate Priority");
    } else {
      bmiCategory = "Obese II+";
      findings.push({
        code: "BMI_OBESE",
        category: "Anthropometric (BMI)",
        labelEn: ABNORMALITY_META.BMI_OBESE.labelEn,
        labelFa: ABNORMALITY_META.BMI_OBESE.labelFa,
        valueDisplay: `${computedBmi} kg/m² (Class II+)`,
        severity: "High Priority",
        evidenceType: "Screening Finding",
      });
      highest = higherPriority(highest, "High Priority");
    }
  }

  // Blood Pressure
  let bpCategory: RecordEvaluation["bpCategory"];
  const sys = record.systolicBP;
  const dia = record.diastolicBP;
  if (typeof sys === "number" && typeof dia === "number" && sys > 50 && dia > 30) {
    if (sys >= ranges.bp.urgentSysMin || dia >= ranges.bp.urgentDiaMin) {
      bpCategory = "Hypertensive Crisis";
      findings.push({
        code: "BP_HYPERTENSION",
        category: "Cardiovascular (BP / ECG)",
        labelEn: ABNORMALITY_META.BP_HYPERTENSION.labelEn,
        labelFa: ABNORMALITY_META.BP_HYPERTENSION.labelFa,
        valueDisplay: `${sys}/${dia} mmHg`,
        severity: "Urgent Clinical Review",
        evidenceType: "Screening Finding",
      });
      highest = higherPriority(highest, "Urgent Clinical Review");
    } else if (sys > ranges.bp.stage1SysMax || dia > ranges.bp.stage1DiaMax) {
      bpCategory = "Stage 2 Hypertension";
      findings.push({
        code: "BP_HYPERTENSION",
        category: "Cardiovascular (BP / ECG)",
        labelEn: ABNORMALITY_META.BP_HYPERTENSION.labelEn,
        labelFa: ABNORMALITY_META.BP_HYPERTENSION.labelFa,
        valueDisplay: `${sys}/${dia} mmHg`,
        severity: "High Priority",
        evidenceType: "Screening Finding",
      });
      highest = higherPriority(highest, "High Priority");
    } else if (sys > ranges.bp.elevatedSysMax || dia > ranges.bp.normalDiaMax) {
      bpCategory = "Stage 1 Hypertension";
      findings.push({
        code: "BP_HYPERTENSION",
        category: "Cardiovascular (BP / ECG)",
        labelEn: ABNORMALITY_META.BP_HYPERTENSION.labelEn,
        labelFa: ABNORMALITY_META.BP_HYPERTENSION.labelFa,
        valueDisplay: `${sys}/${dia} mmHg`,
        severity: "Moderate Priority",
        evidenceType: "Screening Finding",
      });
      highest = higherPriority(highest, "Moderate Priority");
    } else if (sys > ranges.bp.normalSysMax && dia <= ranges.bp.normalDiaMax) {
      bpCategory = "Elevated";
    } else {
      bpCategory = "Normal";
    }
  }

  // Fasting Blood Sugar
  let fbsCategory: RecordEvaluation["fbsCategory"];
  if (typeof record.fbs === "number" && Number.isFinite(record.fbs) && record.fbs > 20) {
    if (record.fbs >= ranges.fbs.urgentMin) {
      fbsCategory = "Hyperglycemia / Diabetes Range";
      findings.push({
        code: "FBS_ELEVATED",
        category: "Metabolic (FBS / Lipids)",
        labelEn: ABNORMALITY_META.FBS_ELEVATED.labelEn,
        labelFa: ABNORMALITY_META.FBS_ELEVATED.labelFa,
        valueDisplay: `${record.fbs} mg/dL`,
        severity: "Urgent Clinical Review",
        evidenceType: "Screening Finding",
      });
      highest = higherPriority(highest, "Urgent Clinical Review");
    } else if (record.fbs > ranges.fbs.prediabetesMax) {
      fbsCategory = "Hyperglycemia / Diabetes Range";
      findings.push({
        code: "FBS_ELEVATED",
        category: "Metabolic (FBS / Lipids)",
        labelEn: ABNORMALITY_META.FBS_ELEVATED.labelEn,
        labelFa: ABNORMALITY_META.FBS_ELEVATED.labelFa,
        valueDisplay: `${record.fbs} mg/dL`,
        severity: "High Priority",
        evidenceType: "Screening Finding",
      });
      highest = higherPriority(highest, "High Priority");
    } else if (record.fbs > ranges.fbs.normalMax) {
      fbsCategory = "Prediabetes";
      findings.push({
        code: "FBS_ELEVATED",
        category: "Metabolic (FBS / Lipids)",
        labelEn: ABNORMALITY_META.FBS_ELEVATED.labelEn,
        labelFa: ABNORMALITY_META.FBS_ELEVATED.labelFa,
        valueDisplay: `${record.fbs} mg/dL (Prediabetes)`,
        severity: "Moderate Priority",
        evidenceType: "Screening Finding",
      });
      highest = higherPriority(highest, "Moderate Priority");
    } else {
      fbsCategory = "Normal";
    }
  }

  // Lipids
  const isFemale = record.gender === "Female";
  const lipidFlags: string[] = [];
  if (typeof record.cholesterol === "number" && record.cholesterol > ranges.lipids.cholesterolMax) {
    lipidFlags.push(`TC ${record.cholesterol}`);
  }
  if (typeof record.ldl === "number" && record.ldl > ranges.lipids.ldlMax) {
    lipidFlags.push(`LDL ${record.ldl}`);
  }
  const hdlMin = isFemale ? ranges.lipids.hdlMinFemale : ranges.lipids.hdlMinMale;
  if (typeof record.hdl === "number" && record.hdl < hdlMin) {
    lipidFlags.push(`HDL ${record.hdl}`);
  }
  if (typeof record.triglycerides === "number" && record.triglycerides > ranges.lipids.triglyceridesMax) {
    lipidFlags.push(`TG ${record.triglycerides}`);
  }
  if (lipidFlags.length > 0) {
    const sev: PriorityLevel =
      (record.triglycerides && record.triglycerides >= 400) || (record.ldl && record.ldl >= 190)
        ? "High Priority"
        : "Moderate Priority";
    findings.push({
      code: "LIPID_DYSLIPIDEMIA",
      category: "Metabolic (FBS / Lipids)",
      labelEn: ABNORMALITY_META.LIPID_DYSLIPIDEMIA.labelEn,
      labelFa: ABNORMALITY_META.LIPID_DYSLIPIDEMIA.labelFa,
      valueDisplay: `${lipidFlags.join(", ")} mg/dL`,
      severity: sev,
      evidenceType: "Screening Finding",
    });
    highest = higherPriority(highest, sev);
  }

  // CBC
  const hbMin = isFemale ? ranges.cbc.hbFemaleMin : ranges.cbc.hbMaleMin;
  const hbMax = isFemale ? ranges.cbc.hbFemaleMax : ranges.cbc.hbMaleMax;
  const hctMin = isFemale ? ranges.cbc.hctFemaleMin : ranges.cbc.hctMaleMin;
  const hctMax = isFemale ? ranges.cbc.hctFemaleMax : ranges.cbc.hctMaleMax;

  const hbAbnormal =
    typeof record.hemoglobin === "number" && (record.hemoglobin < hbMin || record.hemoglobin > hbMax);
  const hctAbnormal =
    typeof record.hematocrit === "number" && (record.hematocrit < hctMin || record.hematocrit > hctMax);
  if (hbAbnormal || hctAbnormal) {
    const parts: string[] = [];
    if (hbAbnormal) parts.push(`Hb ${record.hemoglobin} g/dL`);
    if (hctAbnormal) parts.push(`Hct ${record.hematocrit}%`);
    const sev: PriorityLevel =
      typeof record.hemoglobin === "number" && record.hemoglobin < 10 ? "High Priority" : "Moderate Priority";
    findings.push({
      code: "CBC_ANEMIA_OR_HB",
      category: "Hematology (CBC)",
      labelEn: ABNORMALITY_META.CBC_ANEMIA_OR_HB.labelEn,
      labelFa: ABNORMALITY_META.CBC_ANEMIA_OR_HB.labelFa,
      valueDisplay: parts.join(", "),
      severity: sev,
      evidenceType: "Screening Finding",
    });
    highest = higherPriority(highest, sev);
  }

  const wbcAbnormal =
    typeof record.wbc === "number" && (record.wbc < ranges.cbc.wbcMin || record.wbc > ranges.cbc.wbcMax);
  const pltAbnormal =
    typeof record.platelets === "number" &&
    (record.platelets < ranges.cbc.plateletsMin || record.platelets > ranges.cbc.plateletsMax);
  if (wbcAbnormal || pltAbnormal) {
    const parts: string[] = [];
    if (wbcAbnormal) parts.push(`WBC ${record.wbc}`);
    if (pltAbnormal) parts.push(`Plt ${record.platelets}`);
    const sev: PriorityLevel =
      (record.wbc && (record.wbc < 2.5 || record.wbc > 18)) || (record.platelets && record.platelets < 100)
        ? "Urgent Clinical Review"
        : "Moderate Priority";
    findings.push({
      code: "CBC_WBC_PLT",
      category: "Hematology (CBC)",
      labelEn: ABNORMALITY_META.CBC_WBC_PLT.labelEn,
      labelFa: ABNORMALITY_META.CBC_WBC_PLT.labelFa,
      valueDisplay: parts.join(", "),
      severity: sev,
      evidenceType: "Screening Finding",
    });
    highest = higherPriority(highest, sev);
  }

  // Liver
  const astAbn = typeof record.ast === "number" && record.ast > ranges.liver.astMax;
  const altAbn = typeof record.alt === "number" && record.alt > ranges.liver.altMax;
  if (astAbn || altAbn) {
    const parts: string[] = [];
    if (astAbn) parts.push(`AST ${record.ast}`);
    if (altAbn) parts.push(`ALT ${record.alt}`);
    const sev: PriorityLevel =
      (record.ast && record.ast >= ranges.liver.astMax * 3) || (record.alt && record.alt >= ranges.liver.altMax * 3)
        ? "High Priority"
        : "Moderate Priority";
    findings.push({
      code: "LIVER_ENZYMES",
      category: "Hepatic (AST / ALT)",
      labelEn: ABNORMALITY_META.LIVER_ENZYMES.labelEn,
      labelFa: ABNORMALITY_META.LIVER_ENZYMES.labelFa,
      valueDisplay: `${parts.join(", ")} U/L`,
      severity: sev,
      evidenceType: "Screening Finding",
    });
    highest = higherPriority(highest, sev);
  }

  // Kidney
  const crMax = isFemale ? ranges.kidney.creatinineFemaleMax : ranges.kidney.creatinineMaleMax;
  const crAbn = typeof record.creatinine === "number" && record.creatinine > crMax;
  const bunAbn = typeof record.bun === "number" && record.bun > ranges.kidney.bunMax;
  if (crAbn || bunAbn) {
    const parts: string[] = [];
    if (crAbn) parts.push(`Cr ${record.creatinine}`);
    if (bunAbn) parts.push(`BUN ${record.bun}`);
    const sev: PriorityLevel =
      typeof record.creatinine === "number" && record.creatinine >= 2.0 ? "Urgent Clinical Review" : "High Priority";
    findings.push({
      code: "KIDNEY_FUNCTION",
      category: "Renal (Creatinine / BUN)",
      labelEn: ABNORMALITY_META.KIDNEY_FUNCTION.labelEn,
      labelFa: ABNORMALITY_META.KIDNEY_FUNCTION.labelFa,
      valueDisplay: `${parts.join(", ")} mg/dL`,
      severity: sev,
      evidenceType: "Screening Finding",
    });
    highest = higherPriority(highest, sev);
  }

  // Audiometry
  const maxAudioDb = Math.max(record.audiometryLeftDb ?? -1, record.audiometryRightDb ?? -1);
  const audioAbnormalByDb = maxAudioDb > ranges.audiometry.normalMaxDb;
  if (record.audiometryStatus === "Abnormal" || audioAbnormalByDb) {
    const sev: PriorityLevel = maxAudioDb > ranges.audiometry.mildMaxDb ? "High Priority" : "Moderate Priority";
    findings.push({
      code: "AUDIOMETRY_ABNORMAL",
      category: "Audiometry",
      labelEn: ABNORMALITY_META.AUDIOMETRY_ABNORMAL.labelEn,
      labelFa: ABNORMALITY_META.AUDIOMETRY_ABNORMAL.labelFa,
      valueDisplay: maxAudioDb >= 0 ? `Max ${maxAudioDb} dB HL` : "Abnormal Audiometry",
      severity: sev,
      evidenceType: "Screening Finding",
    });
    highest = higherPriority(highest, sev);
  }

  // Spirometry
  const spiroObstructive =
    typeof record.fev1FvcRatio === "number" && record.fev1FvcRatio < ranges.spirometry.fev1FvcMinRatio;
  const spiroRestrictive =
    typeof record.fvcPercent === "number" && record.fvcPercent < ranges.spirometry.fvcMinPercent;
  const spiroFev1Low =
    typeof record.fev1Percent === "number" && record.fev1Percent < ranges.spirometry.fev1MinPercent;
  if (
    record.spirometryStatus === "Abnormal" ||
    (record.spirometryPattern && record.spirometryPattern !== "Normal" && record.spirometryPattern !== "Not Tested") ||
    spiroObstructive ||
    spiroRestrictive ||
    spiroFev1Low
  ) {
    const pattern =
      spiroObstructive && spiroRestrictive
        ? "Mixed"
        : spiroObstructive
          ? "Obstructive"
          : spiroRestrictive
            ? "Restrictive"
            : record.spirometryPattern || "Abnormal";
    const sev: PriorityLevel =
      (record.fev1Percent !== undefined && record.fev1Percent < 60) ? "High Priority" : "Moderate Priority";
    findings.push({
      code: "SPIROMETRY_ABNORMAL",
      category: "Spirometry / Respiratory",
      labelEn: ABNORMALITY_META.SPIROMETRY_ABNORMAL.labelEn,
      labelFa: ABNORMALITY_META.SPIROMETRY_ABNORMAL.labelFa,
      valueDisplay:
        record.fev1FvcRatio !== undefined
          ? `${pattern} (FEV1/FVC ${record.fev1FvcRatio}%)`
          : pattern,
      severity: sev,
      evidenceType: "Screening Finding",
    });
    highest = higherPriority(highest, sev);
  }

  // Vision
  if (record.visionStatus === "Abnormal") {
    findings.push({
      code: "VISION_ABNORMAL",
      category: "Vision",
      labelEn: ABNORMALITY_META.VISION_ABNORMAL.labelEn,
      labelFa: ABNORMALITY_META.VISION_ABNORMAL.labelFa,
      valueDisplay: record.visionNotes || "Abnormal Vision",
      severity: "Low Priority",
      evidenceType: "Screening Finding",
    });
    highest = higherPriority(highest, "Low Priority");
  }

  // Musculoskeletal
  if (record.musculoskeletalStatus === "Abnormal") {
    findings.push({
      code: "MSK_ABNORMAL",
      category: "Musculoskeletal",
      labelEn: ABNORMALITY_META.MSK_ABNORMAL.labelEn,
      labelFa: ABNORMALITY_META.MSK_ABNORMAL.labelFa,
      valueDisplay: record.musculoskeletalNotes || "Abnormal MSK",
      severity: "Moderate Priority",
      evidenceType: "Screening Finding",
    });
    highest = higherPriority(highest, "Moderate Priority");
  }

  // ECG / Chest X-Ray
  if (record.ecgStatus === "Abnormal" || record.chestXrayStatus === "Abnormal") {
    const parts: string[] = [];
    if (record.ecgStatus === "Abnormal") parts.push(`ECG: ${record.ecgNotes || "Abnormal"}`);
    if (record.chestXrayStatus === "Abnormal") parts.push(`CXR: ${record.chestXrayNotes || "Abnormal"}`);
    findings.push({
      code: "ECG_OR_CXR_ABNORMAL",
      category: "Cardiovascular (BP / ECG)",
      labelEn: ABNORMALITY_META.ECG_OR_CXR_ABNORMAL.labelEn,
      labelFa: ABNORMALITY_META.ECG_OR_CXR_ABNORMAL.labelFa,
      valueDisplay: parts.join(" | "),
      severity: "High Priority",
      evidenceType: "Confirmed Clinical Record",
    });
    highest = higherPriority(highest, "High Priority");
  }

  const hasAbnormality = findings.length > 0;
  const needsFollowUp =
    record.requiresFollowUp === true ||
    hasAbnormality ||
    record.fitnessStatus === "Fit with Restrictions" ||
    record.fitnessStatus === "Temporarily Unfit" ||
    record.fitnessStatus === "Pending Specialist Review";

  const needsSpecialistReferral =
    record.requiresSpecialistReferral === true ||
    record.fitnessStatus === "Pending Specialist Review" ||
    record.fitnessStatus === "Unfit for Work" ||
    highest === "Urgent Clinical Review" ||
    highest === "High Priority";

  return {
    recordId: record.id,
    computedBmi,
    bmiCategory,
    bpCategory,
    fbsCategory,
    findings,
    hasAbnormality,
    highestPriority: highest,
    needsFollowUp,
    needsSpecialistReferral,
  };
}

export function detectDataQualityIssues(records: ExamRecord[]): {
  issues: DataQualityIssue[];
  duplicateIds: string[];
} {
  const issues: DataQualityIssue[] = [];
  const seenKeys = new Map<string, string>();
  const duplicateIds: string[] = [];

  for (const r of records) {
    const dept = r.department || "Unassigned";
    const key = `${(r.employeeId || "").trim().toLowerCase()}__${(r.examDate || "").trim()}`;
    if (r.employeeId && r.examDate) {
      if (seenKeys.has(key)) {
        duplicateIds.push(r.id);
        issues.push({
          recordId: r.id,
          employeeId: r.employeeId,
          department: dept,
          examDate: r.examDate,
          severity: "error",
          field: "employeeId + examDate",
          messageEn: `Duplicate examination detected for employee ${r.employeeId} on ${r.examDate}.`,
          messageFa: `رکورد معاینه تکراری برای کد پرسنلی ${r.employeeId} در تاریخ ${r.examDate} شناسایی شد.`,
        });
      } else {
        seenKeys.set(key, r.id);
      }
    }

    if (!r.employeeId?.trim()) {
      issues.push({
        recordId: r.id,
        employeeId: "MISSING",
        department: dept,
        examDate: r.examDate || "-",
        severity: "error",
        field: "employeeId",
        messageEn: "Missing Employee ID.",
        messageFa: "کد پرسنلی ثبت نشده است.",
      });
    }

    if (!r.department?.trim()) {
      issues.push({
        recordId: r.id,
        employeeId: r.employeeId || "-",
        department: dept,
        examDate: r.examDate || "-",
        severity: "warning",
        field: "department",
        messageEn: "Missing department assignment; excluded from departmental benchmarking.",
        messageFa: "واحد/بخش ثبت نشده است و در مقایسه واحدها لحاظ نمی‌شود.",
      });
    }

    if (typeof r.age === "number" && (r.age < 16 || r.age > 85)) {
      issues.push({
        recordId: r.id,
        employeeId: r.employeeId,
        department: dept,
        examDate: r.examDate,
        severity: "error",
        field: "age",
        messageEn: `Implausible working age (${r.age} yrs). Verify birth date or age entry.`,
        messageFa: `سن ثبت‌شده (${r.age} سال) نامتعارف است. لطفاً بررسی نمایید.`,
      });
    }

    if (typeof r.systolicBP === "number" && typeof r.diastolicBP === "number" && r.systolicBP <= r.diastolicBP) {
      issues.push({
        recordId: r.id,
        employeeId: r.employeeId,
        department: dept,
        examDate: r.examDate,
        severity: "error",
        field: "bloodPressure",
        messageEn: `Inconsistent BP: Systolic (${r.systolicBP}) <= Diastolic (${r.diastolicBP}).`,
        messageFa: `ناسازگاری فشار خون: سیستولیک (${r.systolicBP}) کوچکتر یا مساوی دیاستولیک (${r.diastolicBP}) است.`,
      });
    }

    if (r.heightCm && r.weightKg && r.bmi) {
      const calc = computeBmi(r.heightCm, r.weightKg);
      if (calc && Math.abs(calc - r.bmi) > 1.2) {
        issues.push({
          recordId: r.id,
          employeeId: r.employeeId,
          department: dept,
          examDate: r.examDate,
          severity: "warning",
          field: "bmi",
          messageEn: `Imported BMI (${r.bmi}) differs from calculated BMI (${calc}) from height/weight. Calculated value is used.`,
          messageFa: `مقدار BMI ورودی (${r.bmi}) با مقدار محاسبه‌شده از قد و وزن (${calc}) مغایرت دارد. مقدار محاسبه‌شده مبنا قرار گرفت.`,
        });
      }
    }

    if (typeof r.fev1FvcRatio === "number" && (r.fev1FvcRatio < 20 || r.fev1FvcRatio > 110)) {
      issues.push({
        recordId: r.id,
        employeeId: r.employeeId,
        department: dept,
        examDate: r.examDate,
        severity: "error",
        field: "fev1FvcRatio",
        messageEn: `Spirometry FEV1/FVC ratio (${r.fev1FvcRatio}%) is outside physiological bounds (20–110%).`,
        messageFa: `نسبت FEV1/FVC (${r.fev1FvcRatio}%) خارج از محدوده فیزیولوژیک است.`,
      });
    }

    if (!r.fitnessStatus) {
      issues.push({
        recordId: r.id,
        employeeId: r.employeeId,
        department: dept,
        examDate: r.examDate,
        severity: "warning",
        field: "fitnessStatus",
        messageEn: "Final Fitness-for-Work status is blank.",
        messageFa: "وضعیت نهایی تناسب شغلی تکمیل نشده است.",
      });
    }
  }

  return { issues, duplicateIds };
}

export function filterRecords(
  records: ExamRecord[],
  filters: FilterState,
  ranges: ClinicalReferenceRanges
): ExamRecord[] {
  const q = filters.search.trim().toLowerCase();
  return records.filter((r) => {
    if (q) {
      const hay = [
        r.employeeId,
        r.fullName,
        r.department,
        r.jobTitle,
        r.company,
        r.workUnit,
        r.occupationalExposure,
        r.finalAssessment,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      if (!hay.includes(q)) return false;
    }

    if (filters.company && r.company !== filters.company) return false;
    if (filters.department && r.department !== filters.department) return false;
    if (filters.jobTitle && r.jobTitle !== filters.jobTitle) return false;
    if (filters.gender && r.gender !== filters.gender) return false;
    if (filters.ageGroup && getAgeGroup(r.age) !== filters.ageGroup) return false;
    if (filters.examType && r.examType !== filters.examType) return false;
    if (filters.fitnessStatus && r.fitnessStatus !== filters.fitnessStatus) return false;
    if (filters.dateFrom && r.examDate && r.examDate < filters.dateFrom) return false;
    if (filters.dateTo && r.examDate && r.examDate > filters.dateTo) return false;

    if (filters.abnormalityCategory || filters.healthIndicator) {
      const ev = evaluateRecord(r, ranges);
      if (filters.abnormalityCategory) {
        if (!ev.findings.some((f) => f.category === filters.abnormalityCategory)) return false;
      }
      if (filters.healthIndicator) {
        if (!ev.findings.some((f) => f.code === filters.healthIndicator)) return false;
      }
    }

    return true;
  });
}

function pct(part: number, total: number): number {
  if (!total) return 0;
  return Number(((part / total) * 100).toFixed(1));
}

export function computeAnalytics(records: ExamRecord[], ranges: ClinicalReferenceRanges): AnalyticsSummary {
  const evaluationsMap: Record<string, RecordEvaluation> = {};
  const uniqueEmpSet = new Set<string>();

  let normalExams = 0;
  let abnormalExams = 0;
  let followUpCount = 0;
  let fitForWorkCount = 0;
  let fitWithRestrictionsCount = 0;
  let unfitOrPendingCount = 0;
  let specialistReferralCount = 0;

  // Counters for distributions
  const bmiCounts = { Underweight: 0, Normal: 0, Overweight: 0, "Obese I": 0, "Obese II+": 0 };
  const bpCounts = {
    Normal: 0,
    Elevated: 0,
    "Stage 1 Hypertension": 0,
    "Stage 2 Hypertension": 0,
    "Hypertensive Crisis": 0,
  };
  const fbsCounts = { Normal: 0, Prediabetes: 0, "Hyperglycemia / Diabetes Range": 0 };
  const audioCounts = { Normal: 0, Borderline: 0, Abnormal: 0, "Not Tested": 0 };
  const spiroCounts = { Normal: 0, Obstructive: 0, Restrictive: 0, Mixed: 0, "Not Tested": 0 };
  const fitnessCounts: Record<string, number> = {
    "Fit for Work": 0,
    "Fit with Restrictions": 0,
    "Temporarily Unfit": 0,
    "Unfit for Work": 0,
    "Pending Specialist Review": 0,
    Unspecified: 0,
  };

  // Lab indicator counters
  const labStat = () => ({ normal: 0, abnormal: 0, notTested: 0 });
  const cbc = { hb: labStat(), hct: labStat(), wbc: labStat(), plt: labStat() };
  const lk = { ast: labStat(), alt: labStat(), cr: labStat(), bun: labStat() };
  const lip = { chol: labStat(), ldl: labStat(), hdl: labStat(), tg: labStat() };

  // Abnormality aggregation
  const abnCounts = new Map<
    string,
    {
      affected: number;
      examined: number;
      deptCounts: Map<string, number>;
      highestPriority: PriorityLevel;
    }
  >();

  // Helper to track tested denominators accurately per indicator
  const testedDenom = new Map<string, number>();
  const bumpTested = (code: string) => testedDenom.set(code, (testedDenom.get(code) || 0) + 1);

  // Department buckets
  const deptMap = new Map<
    string,
    {
      records: ExamRecord[];
      empIds: Set<string>;
      abnormal: number;
      fit: number;
      restricted: number;
      referrals: number;
      bmis: number[];
      systolics: number[];
      htn: number;
      htnTested: number;
      audioAbn: number;
      audioTested: number;
      spiroAbn: number;
      spiroTested: number;
      metabAbn: number;
      metabTested: number;
      exposures: Map<string, number>;
    }
  >();

  const ageMap = new Map<string, { total: number; abnormal: number }>();
  const genderMap = new Map<string, { total: number; abnormal: number }>();
  const monthMap = new Map<string, { total: number; abnormal: number }>();
  const yearMap = new Map<string, { total: number; abnormal: number }>();
  const exposureMap = new Map<string, { total: number; abnormal: number; findingCounts: Map<string, number> }>();

  for (const r of records) {
    if (r.employeeId) uniqueEmpSet.add(r.employeeId.trim());
    const ev = evaluateRecord(r, ranges);
    evaluationsMap[r.id] = ev;

    if (ev.hasAbnormality) abnormalExams++;
    else normalExams++;

    if (ev.needsFollowUp) followUpCount++;
    if (ev.needsSpecialistReferral) specialistReferralCount++;

    if (r.fitnessStatus === "Fit for Work") {
      fitForWorkCount++;
      fitnessCounts["Fit for Work"]++;
    } else if (r.fitnessStatus === "Fit with Restrictions") {
      fitWithRestrictionsCount++;
      fitnessCounts["Fit with Restrictions"]++;
    } else if (r.fitnessStatus && fitnessCounts[r.fitnessStatus] !== undefined) {
      unfitOrPendingCount++;
      fitnessCounts[r.fitnessStatus]++;
    } else {
      fitnessCounts.Unspecified++;
    }

    // Track tested denominators for each abnormality code (never fabricate!)
    if (ev.computedBmi !== undefined) {
      bmiCounts[ev.bmiCategory!]++;
      bumpTested("BMI_OBESE");
      bumpTested("BMI_UNDERWEIGHT");
    }
    if (ev.bpCategory) {
      bpCounts[ev.bpCategory]++;
      bumpTested("BP_HYPERTENSION");
    }
    if (ev.fbsCategory) {
      fbsCounts[ev.fbsCategory]++;
      bumpTested("FBS_ELEVATED");
    }

    const isFemale = r.gender === "Female";
    if (typeof r.hemoglobin === "number") {
      const ok =
        r.hemoglobin >= (isFemale ? ranges.cbc.hbFemaleMin : ranges.cbc.hbMaleMin) &&
        r.hemoglobin <= (isFemale ? ranges.cbc.hbFemaleMax : ranges.cbc.hbMaleMax);
      ok ? cbc.hb.normal++ : cbc.hb.abnormal++;
    } else cbc.hb.notTested++;

    if (typeof r.hematocrit === "number") {
      const ok =
        r.hematocrit >= (isFemale ? ranges.cbc.hctFemaleMin : ranges.cbc.hctMaleMin) &&
        r.hematocrit <= (isFemale ? ranges.cbc.hctFemaleMax : ranges.cbc.hctMaleMax);
      ok ? cbc.hct.normal++ : cbc.hct.abnormal++;
    } else cbc.hct.notTested++;

    if (typeof r.hemoglobin === "number" || typeof r.hematocrit === "number") bumpTested("CBC_ANEMIA_OR_HB");

    if (typeof r.wbc === "number") {
      const ok = r.wbc >= ranges.cbc.wbcMin && r.wbc <= ranges.cbc.wbcMax;
      ok ? cbc.wbc.normal++ : cbc.wbc.abnormal++;
    } else cbc.wbc.notTested++;

    if (typeof r.platelets === "number") {
      const ok = r.platelets >= ranges.cbc.plateletsMin && r.platelets <= ranges.cbc.plateletsMax;
      ok ? cbc.plt.normal++ : cbc.plt.abnormal++;
    } else cbc.plt.notTested++;

    if (typeof r.wbc === "number" || typeof r.platelets === "number") bumpTested("CBC_WBC_PLT");

    if (typeof r.ast === "number") {
      r.ast <= ranges.liver.astMax ? lk.ast.normal++ : lk.ast.abnormal++;
    } else lk.ast.notTested++;
    if (typeof r.alt === "number") {
      r.alt <= ranges.liver.altMax ? lk.alt.normal++ : lk.alt.abnormal++;
    } else lk.alt.notTested++;
    if (typeof r.ast === "number" || typeof r.alt === "number") bumpTested("LIVER_ENZYMES");

    if (typeof r.creatinine === "number") {
      const maxCr = isFemale ? ranges.kidney.creatinineFemaleMax : ranges.kidney.creatinineMaleMax;
      r.creatinine <= maxCr ? lk.cr.normal++ : lk.cr.abnormal++;
    } else lk.cr.notTested++;
    if (typeof r.bun === "number") {
      r.bun <= ranges.kidney.bunMax ? lk.bun.normal++ : lk.bun.abnormal++;
    } else lk.bun.notTested++;
    if (typeof r.creatinine === "number" || typeof r.bun === "number") bumpTested("KIDNEY_FUNCTION");

    if (typeof r.cholesterol === "number") {
      r.cholesterol <= ranges.lipids.cholesterolMax ? lip.chol.normal++ : lip.chol.abnormal++;
    } else lip.chol.notTested++;
    if (typeof r.ldl === "number") {
      r.ldl <= ranges.lipids.ldlMax ? lip.ldl.normal++ : lip.ldl.abnormal++;
    } else lip.ldl.notTested++;
    if (typeof r.hdl === "number") {
      const minH = isFemale ? ranges.lipids.hdlMinFemale : ranges.lipids.hdlMinMale;
      r.hdl >= minH ? lip.hdl.normal++ : lip.hdl.abnormal++;
    } else lip.hdl.notTested++;
    if (typeof r.triglycerides === "number") {
      r.triglycerides <= ranges.lipids.triglyceridesMax ? lip.tg.normal++ : lip.tg.abnormal++;
    } else lip.tg.notTested++;
    if (
      typeof r.cholesterol === "number" ||
      typeof r.ldl === "number" ||
      typeof r.hdl === "number" ||
      typeof r.triglycerides === "number"
    ) {
      bumpTested("LIPID_DYSLIPIDEMIA");
    }

    // Audiometry distribution
    const hasAudio =
      (r.audiometryStatus && r.audiometryStatus !== "Not Tested") ||
      r.audiometryLeftDb !== undefined ||
      r.audiometryRightDb !== undefined;
    if (hasAudio) {
      bumpTested("AUDIOMETRY_ABNORMAL");
      const maxDb = Math.max(r.audiometryLeftDb ?? -1, r.audiometryRightDb ?? -1);
      if (r.audiometryStatus === "Abnormal" || maxDb > ranges.audiometry.normalMaxDb) audioCounts.Abnormal++;
      else if (r.audiometryStatus === "Borderline") audioCounts.Borderline++;
      else audioCounts.Normal++;
    } else {
      audioCounts["Not Tested"]++;
    }

    // Spirometry distribution
    const hasSpiro =
      (r.spirometryStatus && r.spirometryStatus !== "Not Tested") ||
      (r.spirometryPattern && r.spirometryPattern !== "Not Tested") ||
      r.fvcPercent !== undefined ||
      r.fev1FvcRatio !== undefined;
    if (hasSpiro) {
      bumpTested("SPIROMETRY_ABNORMAL");
      const obs = typeof r.fev1FvcRatio === "number" && r.fev1FvcRatio < ranges.spirometry.fev1FvcMinRatio;
      const res = typeof r.fvcPercent === "number" && r.fvcPercent < ranges.spirometry.fvcMinPercent;
      if (obs && res) spiroCounts.Mixed++;
      else if (obs) spiroCounts.Obstructive++;
      else if (res) spiroCounts.Restrictive++;
      else if (r.spirometryPattern && r.spirometryPattern !== "Not Tested") spiroCounts[r.spirometryPattern]++;
      else if (r.spirometryStatus === "Abnormal") spiroCounts.Obstructive++;
      else spiroCounts.Normal++;
    } else {
      spiroCounts["Not Tested"]++;
    }

    if (r.visionStatus && r.visionStatus !== "Not Tested") bumpTested("VISION_ABNORMAL");
    if (r.musculoskeletalStatus && r.musculoskeletalStatus !== "Not Tested") bumpTested("MSK_ABNORMAL");
    if (
      (r.ecgStatus && r.ecgStatus !== "Not Tested") ||
      (r.chestXrayStatus && r.chestXrayStatus !== "Not Tested")
    ) {
      bumpTested("ECG_OR_CXR_ABNORMAL");
    }

    // Aggregate findings
    const deptName = r.department?.trim() || "Unassigned";
    for (const f of ev.findings) {
      const existing = abnCounts.get(f.code) || {
        affected: 0,
        examined: 0,
        deptCounts: new Map<string, number>(),
        highestPriority: f.severity,
      };
      existing.affected++;
      existing.deptCounts.set(deptName, (existing.deptCounts.get(deptName) || 0) + 1);
      existing.highestPriority = higherPriority(existing.highestPriority, f.severity)!;
      abnCounts.set(f.code, existing);
    }

    // Department stats
    if (!deptMap.has(deptName)) {
      deptMap.set(deptName, {
        records: [],
        empIds: new Set(),
        abnormal: 0,
        fit: 0,
        restricted: 0,
        referrals: 0,
        bmis: [],
        systolics: [],
        htn: 0,
        htnTested: 0,
        audioAbn: 0,
        audioTested: 0,
        spiroAbn: 0,
        spiroTested: 0,
        metabAbn: 0,
        metabTested: 0,
        exposures: new Map(),
      });
    }
    const d = deptMap.get(deptName)!;
    d.records.push(r);
    if (r.employeeId) d.empIds.add(r.employeeId);
    if (ev.hasAbnormality) d.abnormal++;
    if (r.fitnessStatus === "Fit for Work") d.fit++;
    if (r.fitnessStatus === "Fit with Restrictions") d.restricted++;
    if (ev.needsSpecialistReferral) d.referrals++;
    if (ev.computedBmi !== undefined) d.bmis.push(ev.computedBmi);
    if (typeof r.systolicBP === "number") d.systolics.push(r.systolicBP);
    if (ev.bpCategory) {
      d.htnTested++;
      if (ev.findings.some((f) => f.code === "BP_HYPERTENSION")) d.htn++;
    }
    if (hasAudio) {
      d.audioTested++;
      if (ev.findings.some((f) => f.code === "AUDIOMETRY_ABNORMAL")) d.audioAbn++;
    }
    if (hasSpiro) {
      d.spiroTested++;
      if (ev.findings.some((f) => f.code === "SPIROMETRY_ABNORMAL")) d.spiroAbn++;
    }
    if (ev.fbsCategory || typeof r.cholesterol === "number" || typeof r.triglycerides === "number") {
      d.metabTested++;
      if (ev.findings.some((f) => f.category === "Metabolic (FBS / Lipids)")) d.metabAbn++;
    }
    if (r.occupationalExposure) {
      r.occupationalExposure
        .split(/[,;،]+/)
        .map((x) => x.trim())
        .filter(Boolean)
        .forEach((exp) => {
          d.exposures.set(exp, (d.exposures.get(exp) || 0) + 1);
          const em = exposureMap.get(exp) || { total: 0, abnormal: 0, findingCounts: new Map() };
          em.total++;
          if (ev.hasAbnormality) em.abnormal++;
          ev.findings.forEach((f) => em.findingCounts.set(f.code, (em.findingCounts.get(f.code) || 0) + 1));
          exposureMap.set(exp, em);
        });
    }

    // Age group
    const ag = getAgeGroup(r.age);
    const agItem = ageMap.get(ag) || { total: 0, abnormal: 0 };
    agItem.total++;
    if (ev.hasAbnormality) agItem.abnormal++;
    ageMap.set(ag, agItem);

    // Gender
    const g = r.gender || "Unspecified";
    const gItem = genderMap.get(g) || { total: 0, abnormal: 0 };
    gItem.total++;
    if (ev.hasAbnormality) gItem.abnormal++;
    genderMap.set(g, gItem);

    // Monthly & Yearly trends
    if (r.examDate && /^\d{4}-\d{2}/.test(r.examDate)) {
      const ym = r.examDate.slice(0, 7);
      const yr = r.examDate.slice(0, 4);
      const mItem = monthMap.get(ym) || { total: 0, abnormal: 0 };
      mItem.total++;
      if (ev.hasAbnormality) mItem.abnormal++;
      monthMap.set(ym, mItem);

      const yItem = yearMap.get(yr) || { total: 0, abnormal: 0 };
      yItem.total++;
      if (ev.hasAbnormality) yItem.abnormal++;
      yearMap.set(yr, yItem);
    }
  }

  const totalExams = records.length;

  // Build DepartmentStats
  const departmentStats: DepartmentStats[] = Array.from(deptMap.entries())
    .map(([dept, d]) => {
      const abnRate = pct(d.abnormal, d.records.length);
      const htnRate = pct(d.htn, d.htnTested);
      const audioRate = pct(d.audioAbn, d.audioTested);
      const spiroRate = pct(d.spiroAbn, d.spiroTested);
      const metabRate = pct(d.metabAbn, d.metabTested);
      const refRate = pct(d.referrals, d.records.length);
      // Transparent weighted screening risk index (0-100)
      const riskScore = Math.min(
        100,
        Math.round(abnRate * 0.45 + refRate * 0.3 + Math.max(audioRate, spiroRate, htnRate) * 0.25)
      );
      const topExposures = Array.from(d.exposures.entries())
        .sort((a, b) => b[1] - a[1])
        .slice(0, 3)
        .map(([k]) => k);

      return {
        department: dept,
        totalExams: d.records.length,
        uniqueEmployees: d.empIds.size,
        abnormalCount: d.abnormal,
        abnormalRatePct: abnRate,
        fitCount: d.fit,
        restrictedCount: d.restricted,
        referralCount: d.referrals,
        avgBmi: d.bmis.length ? Number((d.bmis.reduce((a, b) => a + b, 0) / d.bmis.length).toFixed(1)) : null,
        avgSystolic: d.systolics.length
          ? Math.round(d.systolics.reduce((a, b) => a + b, 0) / d.systolics.length)
          : null,
        hypertensionRatePct: htnRate,
        audiometryAbnormalPct: audioRate,
        spirometryAbnormalPct: spiroRate,
        metabolicAbnormalPct: metabRate,
        topExposures,
        riskScore,
      };
    })
    .sort((a, b) => b.riskScore - a.riskScore);

  // Build AbnormalityStat list
  const abnormalities: AbnormalityStat[] = Array.from(abnCounts.entries())
    .map(([code, data]) => {
      const meta = ABNORMALITY_META[code];
      const examined = testedDenom.get(code) || totalExams;
      const deptDistribution = Array.from(data.deptCounts.entries())
        .map(([dept, count]) => {
          const deptTotal = deptMap.get(dept)?.records.length || 1;
          return { department: dept, count, ratePct: pct(count, deptTotal) };
        })
        .sort((a, b) => b.count - a.count);

      return {
        code,
        category: meta.category,
        labelEn: meta.labelEn,
        labelFa: meta.labelFa,
        affectedCount: data.affected,
        examinedCount: examined,
        prevalencePct: pct(data.affected, examined),
        departmentDistribution: deptDistribution,
        priority: data.highestPriority,
        evidenceType: (code === "ECG_OR_CXR_ABNORMAL"
          ? "Confirmed Clinical Diagnosis"
          : "Screening Finding") as AbnormalityStat["evidenceType"],
        occupationalRelevanceEn: meta.relevanceEn,
        occupationalRelevanceFa: meta.relevanceFa,
        suggestedFollowUpEn: meta.followUpEn,
        suggestedFollowUpFa: meta.followUpFa,
      };
    })
    .sort((a, b) => b.affectedCount - a.affectedCount);

  const bmiTotal = Object.values(bmiCounts).reduce((a, b) => a + b, 0);
  const bpTotal = Object.values(bpCounts).reduce((a, b) => a + b, 0);
  const fbsTotal = Object.values(fbsCounts).reduce((a, b) => a + b, 0);
  const audioTotal = audioCounts.Normal + audioCounts.Borderline + audioCounts.Abnormal;
  const spiroTotal = spiroCounts.Normal + spiroCounts.Obstructive + spiroCounts.Restrictive + spiroCounts.Mixed;

  const ageOrder = ["<25", "25–34", "35–44", "45–54", "55+", "Unknown"];
  const ageGroupAnalysis = ageOrder
    .filter((ag) => ageMap.has(ag))
    .map((ag) => {
      const v = ageMap.get(ag)!;
      return {
        ageGroup: ag,
        total: v.total,
        abnormal: v.abnormal,
        normal: v.total - v.abnormal,
        abnormalPct: pct(v.abnormal, v.total),
      };
    });

  const genderFaLabels: Record<string, string> = {
    Male: "مرد",
    Female: "زن",
    Other: "سایر",
    Unspecified: "نامشخص",
  };
  const genderAnalysis = Array.from(genderMap.entries()).map(([g, v]) => ({
    gender: g,
    genderFa: genderFaLabels[g] || g,
    total: v.total,
    abnormal: v.abnormal,
    normal: v.total - v.abnormal,
    abnormalPct: pct(v.abnormal, v.total),
  }));

  const monthlyTrends = Array.from(monthMap.entries())
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([period, v]) => ({
      period,
      total: v.total,
      abnormal: v.abnormal,
      normal: v.total - v.abnormal,
      abnormalRatePct: pct(v.abnormal, v.total),
    }));

  const yearlyTrends = Array.from(yearMap.entries())
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([year, v]) => ({
      year,
      total: v.total,
      abnormal: v.abnormal,
      normal: v.total - v.abnormal,
      abnormalRatePct: pct(v.abnormal, v.total),
    }));

  const exposurePatterns = Array.from(exposureMap.entries())
    .map(([exposure, v]) => {
      const topCode = Array.from(v.findingCounts.entries()).sort((a, b) => b[1] - a[1])[0]?.[0];
      const meta = topCode ? ABNORMALITY_META[topCode] : undefined;
      return {
        exposure,
        total: v.total,
        abnormalCount: v.abnormal,
        abnormalPct: pct(v.abnormal, v.total),
        topFindingEn: meta ? meta.labelEn : "No dominant finding",
        topFindingFa: meta ? meta.labelFa : "بدون یافته غالب",
      };
    })
    .sort((a, b) => b.total - a.total);

  const { issues, duplicateIds } = detectDataQualityIssues(records);

  return {
    totalEmployees: uniqueEmpSet.size,
    totalExaminations: totalExams,
    normalExams,
    abnormalExams,
    abnormalRatePct: pct(abnormalExams, totalExams),
    followUpCount,
    followUpPct: pct(followUpCount, totalExams),
    fitForWorkCount,
    fitForWorkPct: pct(fitForWorkCount, totalExams),
    fitWithRestrictionsCount,
    fitWithRestrictionsPct: pct(fitWithRestrictionsCount, totalExams),
    unfitOrPendingCount,
    specialistReferralCount,
    specialistReferralPct: pct(specialistReferralCount, totalExams),

    evaluationsMap,
    abnormalities,
    top10Abnormalities: abnormalities.slice(0, 10),
    departmentStats,
    highRiskDepartments: departmentStats.slice(0, 5),
    dataQualityIssues: issues,
    duplicateRecordIds: duplicateIds,

    bmiDistribution: [
      { name: "Underweight", nameFa: "کمبود وزن", count: bmiCounts.Underweight, pct: pct(bmiCounts.Underweight, bmiTotal), fill: "#38BDF8" },
      { name: "Normal", nameFa: "طبیعی", count: bmiCounts.Normal, pct: pct(bmiCounts.Normal, bmiTotal), fill: "#16A34A" },
      { name: "Overweight", nameFa: "اضافه وزن", count: bmiCounts.Overweight, pct: pct(bmiCounts.Overweight, bmiTotal), fill: "#F59E0B" },
      { name: "Obese I", nameFa: "چاقی درجه ۱", count: bmiCounts["Obese I"], pct: pct(bmiCounts["Obese I"], bmiTotal), fill: "#EA580C" },
      { name: "Obese II+", nameFa: "چاقی درجه ۲+", count: bmiCounts["Obese II+"], pct: pct(bmiCounts["Obese II+"], bmiTotal), fill: "#DC2626" },
    ],
    bpDistribution: [
      { name: "Normal", nameFa: "طبیعی", count: bpCounts.Normal, pct: pct(bpCounts.Normal, bpTotal), fill: "#16A34A" },
      { name: "Elevated", nameFa: "بالاتر از نرمال", count: bpCounts.Elevated, pct: pct(bpCounts.Elevated, bpTotal), fill: "#0D9488" },
      { name: "Stage 1 HTN", nameFa: "پرفشاری مرحله ۱", count: bpCounts["Stage 1 Hypertension"], pct: pct(bpCounts["Stage 1 Hypertension"], bpTotal), fill: "#F59E0B" },
      { name: "Stage 2 HTN", nameFa: "پرفشاری مرحله ۲", count: bpCounts["Stage 2 Hypertension"], pct: pct(bpCounts["Stage 2 Hypertension"], bpTotal), fill: "#EA580C" },
      { name: "Crisis", nameFa: "بحران فشار خون", count: bpCounts["Hypertensive Crisis"], pct: pct(bpCounts["Hypertensive Crisis"], bpTotal), fill: "#DC2626" },
    ],
    fbsDistribution: [
      { name: "Normal", nameFa: "طبیعی", count: fbsCounts.Normal, pct: pct(fbsCounts.Normal, fbsTotal), fill: "#16A34A" },
      { name: "Prediabetes", nameFa: "پیش‌دیابت", count: fbsCounts.Prediabetes, pct: pct(fbsCounts.Prediabetes, fbsTotal), fill: "#F59E0B" },
      { name: "Diabetes Range", nameFa: "محدوده دیابت", count: fbsCounts["Hyperglycemia / Diabetes Range"], pct: pct(fbsCounts["Hyperglycemia / Diabetes Range"], fbsTotal), fill: "#DC2626" },
    ],
    cbcAnalysis: [
      { indicator: "Hemoglobin", indicatorFa: "هموگلوبین", ...cbc.hb },
      { indicator: "Hematocrit", indicatorFa: "هماتوکریت", ...cbc.hct },
      { indicator: "WBC", indicatorFa: "گلبول سفید", ...cbc.wbc },
      { indicator: "Platelets", indicatorFa: "پلاکت", ...cbc.plt },
    ],
    liverKidneyAnalysis: [
      { indicator: "AST (SGOT)", indicatorFa: "AST کبدی", ...lk.ast },
      { indicator: "ALT (SGPT)", indicatorFa: "ALT کبدی", ...lk.alt },
      { indicator: "Creatinine", indicatorFa: "کراتینین", ...lk.cr },
      { indicator: "BUN", indicatorFa: "اوره (BUN)", ...lk.bun },
    ],
    lipidAnalysis: [
      { indicator: "Cholesterol", indicatorFa: "کلسترول کل", ...lip.chol },
      { indicator: "LDL", indicatorFa: "LDL", ...lip.ldl },
      { indicator: "HDL", indicatorFa: "HDL", ...lip.hdl },
      { indicator: "Triglycerides", indicatorFa: "تری‌گلیسرید", ...lip.tg },
    ],
    audiometryDistribution: [
      { name: "Normal", nameFa: "طبیعی", count: audioCounts.Normal, pct: pct(audioCounts.Normal, audioTotal), fill: "#16A34A" },
      { name: "Borderline", nameFa: "مرزی", count: audioCounts.Borderline, pct: pct(audioCounts.Borderline, audioTotal), fill: "#F59E0B" },
      { name: "Abnormal", nameFa: "غیرطبیعی", count: audioCounts.Abnormal, pct: pct(audioCounts.Abnormal, audioTotal), fill: "#DC2626" },
    ],
    spirometryDistribution: [
      { name: "Normal", nameFa: "طبیعی", count: spiroCounts.Normal, pct: pct(spiroCounts.Normal, spiroTotal), fill: "#16A34A" },
      { name: "Obstructive", nameFa: "انسدادی", count: spiroCounts.Obstructive, pct: pct(spiroCounts.Obstructive, spiroTotal), fill: "#F59E0B" },
      { name: "Restrictive", nameFa: "تحدیدی", count: spiroCounts.Restrictive, pct: pct(spiroCounts.Restrictive, spiroTotal), fill: "#0284C7" },
      { name: "Mixed", nameFa: "مختلط", count: spiroCounts.Mixed, pct: pct(spiroCounts.Mixed, spiroTotal), fill: "#DC2626" },
    ],
    fitnessDistribution: [
      { name: "Fit for Work", nameFa: "بلامانع", count: fitnessCounts["Fit for Work"], pct: pct(fitnessCounts["Fit for Work"], totalExams), fill: "#16A34A" },
      { name: "Fit with Restrictions", nameFa: "مشروط", count: fitnessCounts["Fit with Restrictions"], pct: pct(fitnessCounts["Fit with Restrictions"], totalExams), fill: "#F59E0B" },
      { name: "Pending Specialist", nameFa: "ارجاع به متخصص", count: fitnessCounts["Pending Specialist Review"], pct: pct(fitnessCounts["Pending Specialist Review"], totalExams), fill: "#0284C7" },
      { name: "Temporarily Unfit", nameFa: "عدم صلاحیت موقت", count: fitnessCounts["Temporarily Unfit"], pct: pct(fitnessCounts["Temporarily Unfit"], totalExams), fill: "#EA580C" },
      { name: "Unfit for Work", nameFa: "غیرمناسب کار", count: fitnessCounts["Unfit for Work"], pct: pct(fitnessCounts["Unfit for Work"], totalExams), fill: "#DC2626" },
    ].filter((x) => x.count > 0),
    ageGroupAnalysis,
    genderAnalysis,
    monthlyTrends,
    yearlyTrends,
    exposurePatterns,
  };
}

// Builds a strictly anonymized statistical summary payload (ZERO PII) for external AI analysis
export function buildAnonymizedPayload(summary: AnalyticsSummary) {
  return {
    cohortOverview: {
      uniqueEmployees: summary.totalEmployees,
      totalExaminations: summary.totalExaminations,
      normalExaminations: summary.normalExams,
      abnormalExaminations: summary.abnormalExams,
      abnormalRatePct: summary.abnormalRatePct,
      followUpRequiredPct: summary.followUpPct,
      fitForWorkPct: summary.fitForWorkPct,
      fitWithRestrictionsPct: summary.fitWithRestrictionsPct,
      specialistReferralCount: summary.specialistReferralCount,
    },
    topAbnormalities: summary.top10Abnormalities.map((a) => ({
      indicator: a.labelEn,
      category: a.category,
      affectedCount: a.affectedCount,
      examinedCount: a.examinedCount,
      prevalencePct: a.prevalencePct,
      priority: a.priority,
      topDepartments: a.departmentDistribution.slice(0, 3),
    })),
    departments: summary.departmentStats.map((d) => ({
      department: d.department,
      exams: d.totalExams,
      abnormalRatePct: d.abnormalRatePct,
      hypertensionRatePct: d.hypertensionRatePct,
      audiometryAbnormalPct: d.audiometryAbnormalPct,
      spirometryAbnormalPct: d.spirometryAbnormalPct,
      metabolicAbnormalPct: d.metabolicAbnormalPct,
      avgBmi: d.avgBmi,
      topExposures: d.topExposures,
      screeningRiskIndex: d.riskScore,
    })),
    ageGroups: summary.ageGroupAnalysis,
    genderDistribution: summary.genderAnalysis.map((g) => ({
      gender: g.gender,
      total: g.total,
      abnormalPct: g.abnormalPct,
    })),
    exposureAssociations: summary.exposurePatterns.slice(0, 8),
    yearlyTrends: summary.yearlyTrends,
    dataQualityIssueCount: summary.dataQualityIssues.length,
  };
}

// Deterministic offline clinical synthesis engine (when user chooses offline mode or no API key is configured)
export function generateLocalClinicalReport(
  summary: AnalyticsSummary,
  language: Language
): AIReportPayload {
  const isFa = language === "fa";
  const topDepts = summary.highRiskDepartments.slice(0, 3);
  const topAbn = summary.top10Abnormalities.slice(0, 5);

  if (isFa) {
    return {
      overallAssessment: `در مجموع ${summary.totalExaminations} معاینه سلامت شغلی برای ${summary.totalEmployees} کارمند یکتا تحلیل شد. از این تعداد، ${summary.normalExams} معاینه طبیعی و ${summary.abnormalExams} معاینه (${summary.abnormalRatePct}٪) دارای حداقل یک یافته غیرطبیعی در غربالگری بودند. ${summary.fitForWorkPct}٪ کارکنان در وضعیت «بلامانع»، ${summary.fitWithRestrictionsPct}٪ در وضعیت «مشروط» و ${summary.specialistReferralCount} نفر نیازمند ارجاع تخصصی یا بررسی تکمیلی هستند.`,
      keyMedicalFindings: topAbn.map((a) => ({
        indicator: a.labelFa,
        prevalenceSummary: `${a.affectedCount} نفر از ${a.examinedCount} فرد ارزیابی‌شده (${a.prevalencePct}٪)`,
        classificationType: a.evidenceType === "Confirmed Clinical Diagnosis" ? "رکورد بالینی ثبت‌شده" : "یافته غربالگری",
        clinicalNote: a.occupationalRelevanceFa,
      })),
      departmentalRiskAnalysis: summary.departmentStats.slice(0, 6).map((d) => ({
        department: d.department,
        riskLevel: d.riskScore >= 55 ? "پرخطر" : d.riskScore >= 35 ? "متوسط" : "پایین",
        summary: `در واحد ${d.department} (${d.totalExams} معاینه)، نرخ کلی اختلال غربالگری ${d.abnormalRatePct}٪ است (پرفشاری خون ${d.hypertensionRatePct}٪، شنوایی ${d.audiometryAbnormalPct}٪، اسپیرومتری ${d.spirometryAbnormalPct}٪).`,
        notableIndicators: [
          d.audiometryAbnormalPct > 15 ? `اختلال شنوایی (${d.audiometryAbnormalPct}٪)` : "",
          d.spirometryAbnormalPct > 15 ? `اختلال اسپیرومتری (${d.spirometryAbnormalPct}٪)` : "",
          d.hypertensionRatePct > 20 ? `پرفشاری خون (${d.hypertensionRatePct}٪)` : "",
          d.metabolicAbnormalPct > 25 ? `یافته‌های متابولیک (${d.metabolicAbnormalPct}٪)` : "",
        ].filter(Boolean),
      })),
      occupationalRiskAssessment: `بررسی تطبیقی بین مواجهه‌های شغلی گزارش‌شده و شاخص‌های پزشکی نشان می‌دهد بیشترین تمرکز یافته‌های غیرطبیعی در واحدهای ${topDepts.map((d) => d.department).join("، ")} مشاهده شده است. تأکید علمی: این یافته‌ها صرفاً بیانگر ارتباط آماری در داده‌های مقطعی غربالگری هستند و اثبات رابطه علت و معلولی قطعی نیازمند اندازه‌گیری مهندسی عوامل زیان‌آور و ارزیابی بالینی فردی توسط متخصص طب کار است.`,
      priorityFindings: summary.top10Abnormalities.slice(0, 6).map((a) => ({
        priority: a.priority,
        title: a.labelFa,
        affectedSummary: `${a.affectedCount} کارمند (${a.prevalencePct}٪)`,
        rationale: a.occupationalRelevanceFa,
        recommendedAction: a.suggestedFollowUpFa,
      })),
      recommendations: {
        employeeFollowUp: [
          `برنامه‌ریزی نوبت پیگیری پزشکی برای ${summary.followUpCount} کارمند دارای یافته غیرطبیعی و ارجاع اولویت‌دار برای ${summary.specialistReferralCount} مورد تخصصی.`,
          "بازبینی پرونده کارکنان دارای وضعیت تناسب شغلی مشروط جهت اطمینان از اجرای محدودیت‌های کاری.",
        ],
        periodicExams: [
          "کوتاه‌تر کردن فاصله معاینات ادواری (۶ ماهه) برای واحدهای دارای شاخص ریسک بالای ۵۰.",
          "تکمیل فیلدهای آزمایشگاهی و پاراکلینیک ناقص جهت رفع خطاهای کیفیت داده.",
        ],
        workplaceInterventions: [
          "بازنگری کنترل‌های مهندسی و تهویه عمومی در بخش‌های تولیدی و فنی.",
          "پایش دوره‌ای بهداشت حرفه‌ای عوامل فیزیکی و شیمیایی در واحدهای پرخطر.",
        ],
        ergonomicImprovements: [
          "اجرای ارزیابی ارگونومیک (REBA/RULA) برای ایستگاه‌های کار با شکایات اسکلتی-عضلانی.",
          "آموزش اصول حمل دستی بار و طراحی مناسب ایستگاه‌های کار نشسته و ایستاده.",
        ],
        noiseMonitoring: [
          "انجام صداسنجی محیطی و دزیمتری فردی در واحدهایی با شیوع بالای افت شنوایی.",
          "کنترل انطباق و تناسب گوشی‌های حفاظتی (Hearing Conservation Program) و تکرار ادیومتری پس از ۱۴ ساعت استراحت صوتی.",
        ],
        respiratoryProtection: [
          "ارزیابی عملکرد سیستم‌های تهویه موضعی (LEV) در محیط‌های دارای دود جوشکاری و مواد شیمیایی.",
          "اجرای آزمون فیت‌تست ماسک‌های تنفسی و پایش اسپیرومتری استاندارد (ATS/ERS).",
        ],
        healthPromotion: [
          "راه‌اندازی برنامه کاهش وزن، تغذیه سالم در رستوران سازمانی و پایش فشار خون محل کار.",
          "برگزاری کارگاه‌های پیشگیری از دیابت و اختلالات چربی خون برای کارکنان بالای ۴۰ سال.",
        ],
        preventivePrograms: [
          "تدوین نظام ثبت الکترونیک روند طولی (Longitudinal Surveillance) برای ردیابی تغییرات سالانه هر کارمند.",
          "همکاری مشترک طب کار و واحد HSE جهت پیوند نتایج معاینات با ماتریس ارزیابی ریسک شغلی.",
        ],
      },
      managementSummary: `از ${summary.totalExaminations} معاینه بررسی‌شده، ${summary.fitForWorkPct}٪ کارکنان بلامانع، ${summary.fitWithRestrictionsPct}٪ مشروط و ${summary.abnormalRatePct}٪ دارای حداقل یک یافته نیازمند توجه بوده‌اند. واحدهای ${topDepts.map((d) => `${d.department} (${d.abnormalRatePct}٪)`).join(" و ")} بالاترین اولویت مداخله HSE و پایش پزشکی را دارند.`,
      methodologicalDisclaimer:
        "این گزارش بر اساس قواعد بالینی قابل تنظیم و آمارهای غربالگری تولید شده است. یافته‌های غربالگری و ارتباطات آماری جایگزین تشخیص قطعی بالینی یا قضاوت پزشک متخصص طب کار نیستند.",
    };
  }

  return {
    overallAssessment: `A total of ${summary.totalExaminations} occupational health examinations across ${summary.totalEmployees} unique employees were analyzed. Overall, ${summary.normalExams} examinations had no flagged screening abnormalities while ${summary.abnormalExams} (${summary.abnormalRatePct}%) presented at least one out-of-range screening finding. Workforce clearance shows ${summary.fitForWorkPct}% Fit for Work, ${summary.fitWithRestrictionsPct}% Fit with Restrictions, and ${summary.specialistReferralCount} individuals flagged for specialist clinical review.`,
    keyMedicalFindings: topAbn.map((a) => ({
      indicator: a.labelEn,
      prevalenceSummary: `${a.affectedCount} of ${a.examinedCount} examined (${a.prevalencePct}%)`,
      classificationType: a.evidenceType,
      clinicalNote: a.occupationalRelevanceEn,
    })),
    departmentalRiskAnalysis: summary.departmentStats.slice(0, 6).map((d) => ({
      department: d.department,
      riskLevel: d.riskScore >= 55 ? "High" : d.riskScore >= 35 ? "Moderate" : "Low",
      summary: `${d.department} (${d.totalExams} exams) exhibits a ${d.abnormalRatePct}% overall screening abnormality rate (Hypertension: ${d.hypertensionRatePct}%, Audiometry: ${d.audiometryAbnormalPct}%, Spirometry: ${d.spirometryAbnormalPct}%).`,
      notableIndicators: [
        d.audiometryAbnormalPct > 15 ? `Audiometry (${d.audiometryAbnormalPct}%)` : "",
        d.spirometryAbnormalPct > 15 ? `Spirometry (${d.spirometryAbnormalPct}%)` : "",
        d.hypertensionRatePct > 20 ? `Hypertension (${d.hypertensionRatePct}%)` : "",
        d.metabolicAbnormalPct > 25 ? `Metabolic (${d.metabolicAbnormalPct}%)` : "",
      ].filter(Boolean),
    })),
    occupationalRiskAssessment: `Cross-sectional comparison highlights elevated screening prevalence concentrated in ${topDepts.map((d) => d.department).join(", ")}. Methodological note: observed overlaps between reported workplace exposures and screening abnormalities represent statistical associations only and do not establish causation without industrial hygiene exposure measurements and physician-confirmed clinical diagnosis.`,
    priorityFindings: summary.top10Abnormalities.slice(0, 6).map((a) => ({
      priority: a.priority,
      title: a.labelEn,
      affectedSummary: `${a.affectedCount} employees (${a.prevalencePct}%)`,
      rationale: a.occupationalRelevanceEn,
      recommendedAction: a.suggestedFollowUpEn,
    })),
    recommendations: {
      employeeFollowUp: [
        `Schedule structured clinical follow-up for ${summary.followUpCount} flagged employees and prioritize ${summary.specialistReferralCount} specialist referrals.`,
        "Audit compliance with work restrictions for all employees classified as Fit with Restrictions.",
      ],
      periodicExams: [
        "Implement 6-month targeted surveillance for high-risk departments with screening risk index >= 50.",
        `Resolve ${summary.dataQualityIssues.length} flagged data completeness/validation items before the next surveillance cycle.`,
      ],
      workplaceInterventions: [
        "Review engineering controls and administrative shift rotation in units with elevated cardiovascular or organ-function indicators.",
        "Align industrial hygiene exposure monitoring schedules with departments showing elevated clinical abnormality rates.",
      ],
      ergonomicImprovements: [
        "Conduct REBA/RULA ergonomic assessments in units reporting musculoskeletal findings.",
        "Introduce mechanical lifting aids and posture-rotation protocols for repetitive or heavy handling roles.",
      ],
      noiseMonitoring: [
        "Perform area noise mapping and personal dosimetry in departments with elevated audiometry threshold shifts.",
        "Enforce hearing conservation compliance, ear-protector fit verification, and 14-hour noise-free baseline/retest audiometry.",
      ],
      respiratoryProtection: [
        "Inspect local exhaust ventilation (LEV) capture efficiency in welding, chemical, and dust-generating areas.",
        "Maintain respirator medical clearance, quantitative fit testing, and ATS/ERS-compliant periodic spirometry.",
      ],
      healthPromotion: [
        "Launch evidence-based workplace cardiometabolic wellness initiatives targeting BP, glycemic control, lipid management, and healthy BMI.",
        "Offer confidential biometric coaching and healthier cafeteria nutrition options for shift workers.",
      ],
      preventivePrograms: [
        "Track longitudinal year-over-year individual baselines to catch early subclinical shifts before impairment occurs.",
        "Integrate anonymized quarterly occupational health metrics into executive HSE governance reviews.",
      ],
    },
    managementSummary: `Across ${summary.totalExaminations} occupational examinations, ${summary.fitForWorkPct}% of employees are Fit for Work, ${summary.fitWithRestrictionsPct}% require work restrictions, and ${summary.abnormalRatePct}% show at least one screening abnormality requiring follow-up. Priority HSE attention should focus on ${topDepts.map((d) => `${d.department} (${d.abnormalRatePct}% abnormal)`).join(" and ")}.`,
    methodologicalDisclaimer:
      "Generated from configurable clinical screening rules and cohort statistics. Screening findings and statistical associations do not constitute confirmed clinical diagnoses and never replace licensed occupational physician judgment.",
  };
}
