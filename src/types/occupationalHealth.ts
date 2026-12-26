export type Language = "en" | "fa";
export type ThemeMode = "light" | "dark";

export type UserRole = "physician" | "hse_manager" | "analyst";

export type Gender = "Male" | "Female" | "Other" | "";

export type ExamType =
  | "Periodic"
  | "Pre-employment"
  | "Return-to-work"
  | "Special Surveillance"
  | "Exit"
  | "";

export type FitnessStatus =
  | "Fit for Work"
  | "Fit with Restrictions"
  | "Temporarily Unfit"
  | "Unfit for Work"
  | "Pending Specialist Review"
  | "";

export type ScreeningStatus = "Normal" | "Borderline" | "Abnormal" | "Not Tested";

export type PriorityLevel =
  | "Urgent Clinical Review"
  | "High Priority"
  | "Moderate Priority"
  | "Low Priority";

export interface ExamRecord {
  id: string;
  isDemo?: boolean;

  // Employee Information
  employeeId: string;
  fullName?: string;
  age?: number;
  gender?: Gender;
  jobTitle?: string;
  department?: string;
  workUnit?: string;
  company?: string;
  yearsOfEmployment?: number;
  occupationalExposure?: string; // e.g., "Noise, Welding Fumes"

  // Examination Metadata
  examDate: string; // YYYY-MM-DD
  examType?: ExamType;

  // Anthropometrics & Vitals
  heightCm?: number;
  weightKg?: number;
  bmi?: number; // auto-calculated or imported
  systolicBP?: number;
  diastolicBP?: number;

  // Metabolic & Labs
  fbs?: number; // mg/dL
  hemoglobin?: number; // g/dL
  hematocrit?: number; // %
  wbc?: number; // x10^3 /uL
  platelets?: number; // x10^3 /uL
  ast?: number; // U/L
  alt?: number; // U/L
  creatinine?: number; // mg/dL
  bun?: number; // mg/dL
  cholesterol?: number; // mg/dL
  ldl?: number; // mg/dL
  hdl?: number; // mg/dL
  triglycerides?: number; // mg/dL

  // Functional & Clinical Examinations
  audiometryStatus?: ScreeningStatus;
  audiometryLeftDb?: number; // Average 2-4 kHz dB HL
  audiometryRightDb?: number;
  audiometryNotes?: string;

  spirometryStatus?: ScreeningStatus;
  fvcPercent?: number; // % predicted
  fev1Percent?: number; // % predicted
  fev1FvcRatio?: number; // % (e.g., 78)
  spirometryPattern?: "Normal" | "Obstructive" | "Restrictive" | "Mixed" | "Not Tested";

  visionStatus?: ScreeningStatus;
  visionNotes?: string;

  musculoskeletalStatus?: ScreeningStatus;
  musculoskeletalNotes?: string;

  ecgStatus?: ScreeningStatus;
  ecgNotes?: string;

  chestXrayStatus?: ScreeningStatus;
  chestXrayNotes?: string;

  otherClinicalFindings?: string;
  finalAssessment?: string;
  fitnessStatus?: FitnessStatus;
  requiresFollowUp?: boolean;
  requiresSpecialistReferral?: boolean;
}

export interface ClinicalReferenceRanges {
  bmi: {
    underweightMax: number; // < 18.5
    normalMax: number; // 18.5 - 24.9
    overweightMax: number; // 25.0 - 29.9
    obese1Max: number; // 30.0 - 34.9
  };
  bp: {
    normalSysMax: number; // < 120
    normalDiaMax: number; // < 80
    elevatedSysMax: number; // 120-129
    stage1SysMax: number; // 130-139
    stage1DiaMax: number; // 80-89
    urgentSysMin: number; // >= 180
    urgentDiaMin: number; // >= 120
  };
  fbs: {
    normalMax: number; // < 100
    prediabetesMax: number; // 100-125
    urgentMin: number; // >= 250
  };
  cbc: {
    hbMaleMin: number;
    hbMaleMax: number;
    hbFemaleMin: number;
    hbFemaleMax: number;
    hctMaleMin: number;
    hctMaleMax: number;
    hctFemaleMin: number;
    hctFemaleMax: number;
    wbcMin: number;
    wbcMax: number;
    plateletsMin: number;
    plateletsMax: number;
  };
  liver: {
    astMax: number;
    altMax: number;
  };
  kidney: {
    creatinineMaleMax: number;
    creatinineFemaleMax: number;
    bunMax: number;
  };
  lipids: {
    cholesterolMax: number;
    ldlMax: number;
    hdlMinMale: number;
    hdlMinFemale: number;
    triglyceridesMax: number;
  };
  audiometry: {
    normalMaxDb: number; // <= 25 dB
    mildMaxDb: number; // 26-40 dB
  };
  spirometry: {
    fvcMinPercent: number; // >= 80%
    fev1MinPercent: number; // >= 80%
    fev1FvcMinRatio: number; // >= 70%
  };
}

export interface FilterState {
  search: string;
  company: string;
  department: string;
  jobTitle: string;
  gender: string;
  ageGroup: string;
  examType: string;
  fitnessStatus: string;
  abnormalityCategory: string;
  healthIndicator: string;
  dateFrom: string;
  dateTo: string;
}

export interface RecordEvaluation {
  recordId: string;
  computedBmi?: number;
  bmiCategory?: "Underweight" | "Normal" | "Overweight" | "Obese I" | "Obese II+";
  bpCategory?: "Normal" | "Elevated" | "Stage 1 Hypertension" | "Stage 2 Hypertension" | "Hypertensive Crisis";
  fbsCategory?: "Normal" | "Prediabetes" | "Hyperglycemia / Diabetes Range";
  findings: Array<{
    code: string;
    category: AbnormalityCategory;
    labelEn: string;
    labelFa: string;
    valueDisplay: string;
    severity: PriorityLevel;
    evidenceType: "Screening Finding" | "Confirmed Clinical Record";
  }>;
  hasAbnormality: boolean;
  highestPriority?: PriorityLevel;
  needsFollowUp: boolean;
  needsSpecialistReferral: boolean;
}

export type AbnormalityCategory =
  | "Anthropometric (BMI)"
  | "Cardiovascular (BP / ECG)"
  | "Metabolic (FBS / Lipids)"
  | "Hematology (CBC)"
  | "Hepatic (AST / ALT)"
  | "Renal (Creatinine / BUN)"
  | "Audiometry"
  | "Spirometry / Respiratory"
  | "Vision"
  | "Musculoskeletal";

export interface AbnormalityStat {
  code: string;
  category: AbnormalityCategory;
  labelEn: string;
  labelFa: string;
  affectedCount: number;
  examinedCount: number;
  prevalencePct: number;
  departmentDistribution: Array<{ department: string; count: number; ratePct: number }>;
  priority: PriorityLevel;
  evidenceType: "Screening Finding" | "Statistical Association" | "Confirmed Clinical Diagnosis";
  occupationalRelevanceEn: string;
  occupationalRelevanceFa: string;
  suggestedFollowUpEn: string;
  suggestedFollowUpFa: string;
}

export interface DepartmentStats {
  department: string;
  totalExams: number;
  uniqueEmployees: number;
  abnormalCount: number;
  abnormalRatePct: number;
  fitCount: number;
  restrictedCount: number;
  referralCount: number;
  avgBmi: number | null;
  avgSystolic: number | null;
  hypertensionRatePct: number;
  audiometryAbnormalPct: number;
  spirometryAbnormalPct: number;
  metabolicAbnormalPct: number;
  topExposures: string[];
  riskScore: number; // 0-100 transparent weighted clinical screening index
}

export interface DataQualityIssue {
  recordId: string;
  employeeId: string;
  department: string;
  examDate: string;
  severity: "error" | "warning";
  field: string;
  messageEn: string;
  messageFa: string;
}

export interface AnalyticsSummary {
  totalEmployees: number;
  totalExaminations: number;
  normalExams: number;
  abnormalExams: number;
  abnormalRatePct: number;
  followUpCount: number;
  followUpPct: number;
  fitForWorkCount: number;
  fitForWorkPct: number;
  fitWithRestrictionsCount: number;
  fitWithRestrictionsPct: number;
  unfitOrPendingCount: number;
  specialistReferralCount: number;
  specialistReferralPct: number;

  evaluationsMap: Record<string, RecordEvaluation>;
  abnormalities: AbnormalityStat[];
  top10Abnormalities: AbnormalityStat[];
  departmentStats: DepartmentStats[];
  highRiskDepartments: DepartmentStats[];
  dataQualityIssues: DataQualityIssue[];
  duplicateRecordIds: string[];

  // Chart series
  bmiDistribution: Array<{ name: string; nameFa: string; count: number; pct: number; fill: string }>;
  bpDistribution: Array<{ name: string; nameFa: string; count: number; pct: number; fill: string }>;
  fbsDistribution: Array<{ name: string; nameFa: string; count: number; pct: number; fill: string }>;
  cbcAnalysis: Array<{ indicator: string; indicatorFa: string; normal: number; abnormal: number; notTested: number }>;
  liverKidneyAnalysis: Array<{ indicator: string; indicatorFa: string; normal: number; abnormal: number; notTested: number }>;
  lipidAnalysis: Array<{ indicator: string; indicatorFa: string; normal: number; abnormal: number; notTested: number }>;
  audiometryDistribution: Array<{ name: string; nameFa: string; count: number; pct: number; fill: string }>;
  spirometryDistribution: Array<{ name: string; nameFa: string; count: number; pct: number; fill: string }>;
  fitnessDistribution: Array<{ name: string; nameFa: string; count: number; pct: number; fill: string }>;
  ageGroupAnalysis: Array<{ ageGroup: string; total: number; abnormal: number; abnormalPct: number; normal: number }>;
  genderAnalysis: Array<{ gender: string; genderFa: string; total: number; abnormal: number; abnormalPct: number; normal: number }>;
  monthlyTrends: Array<{ period: string; total: number; abnormal: number; normal: number; abnormalRatePct: number }>;
  yearlyTrends: Array<{ year: string; total: number; abnormal: number; normal: number; abnormalRatePct: number }>;
  exposurePatterns: Array<{ exposure: string; total: number; abnormalCount: number; abnormalPct: number; topFindingEn: string; topFindingFa: string }>;
}

export interface AIReportPayload {
  overallAssessment: string;
  keyMedicalFindings: Array<{
    indicator: string;
    prevalenceSummary: string;
    classificationType: string;
    clinicalNote: string;
  }>;
  departmentalRiskAnalysis: Array<{
    department: string;
    riskLevel: string;
    summary: string;
    notableIndicators: string[];
  }>;
  occupationalRiskAssessment: string;
  priorityFindings: Array<{
    priority: PriorityLevel;
    title: string;
    affectedSummary: string;
    rationale: string;
    recommendedAction: string;
  }>;
  recommendations: {
    employeeFollowUp: string[];
    periodicExams: string[];
    workplaceInterventions: string[];
    ergonomicImprovements: string[];
    noiseMonitoring: string[];
    respiratoryProtection: string[];
    healthPromotion: string[];
    preventivePrograms: string[];
  };
  managementSummary: string;
  methodologicalDisclaimer: string;
}

export interface GeneratedReportResult {
  source: "ai" | "local_clinical_engine";
  generatedAt: string;
  language: Language;
  report: AIReportPayload;
}
