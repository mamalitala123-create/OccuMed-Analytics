import type { Language } from "../types/occupationalHealth";

export interface TranslationDict {
  appName: string;
  appSubtitle: string;
  nav: {
    dashboard: string;
    analytics: string;
    comparison: string;
    importEntry: string;
    records: string;
    aiAnalysis: string;
    reports: string;
    settings: string;
  };
  common: {
    importData: string;
    addRecord: string;
    demoDataBanner: string;
    clearDemo: string;
    loadDemo: string;
    all: string;
    resetFilters: string;
    searchPlaceholder: string;
    noDataTitle: string;
    noDataDesc: string;
    exportCsv: string;
    exportExcel: string;
    exportPdf: string;
    printPdf: string;
    save: string;
    cancel: string;
    delete: string;
    edit: string;
    view: string;
    close: string;
    normal: string;
    abnormal: string;
    borderline: string;
    notTested: string;
    employees: string;
    examinations: string;
    rate: string;
    count: string;
    department: string;
    company: string;
    jobTitle: string;
    gender: string;
    ageGroup: string;
    examType: string;
    fitnessStatus: string;
    abnormalityCategory: string;
    dateFrom: string;
    dateTo: string;
    activeFilters: string;
    showingRecords: string;
    of: string;
    role: string;
    roles: {
      physician: string;
      hse_manager: string;
      analyst: string;
    };
    privacyMasked: string;
    lightMode: string;
    darkMode: string;
    language: string;
  };
  kpis: {
    totalEmployees: string;
    totalExams: string;
    normalResults: string;
    abnormalFindings: string;
    followUpRequired: string;
    fitForWork: string;
    fitWithRestrictions: string;
    specialistReferral: string;
  };
  dashboard: {
    title: string;
    subtitle: string;
    highRiskDepartments: string;
    topAbnormalities: string;
    fitnessOverview: string;
    examTrends: string;
    priorityAlerts: string;
    dataQualityTitle: string;
    screeningDisclaimer: string;
    riskIndex: string;
    affectedEmployees: string;
    prevalence: string;
    occupationalRelevance: string;
    suggestedFollowUp: string;
    evidenceType: string;
  };
  charts: {
    title: string;
    subtitle: string;
    tabs: {
      cardiometabolic: string;
      laboratory: string;
      sensoryRespiratory: string;
      epidemiology: string;
    };
    bmiDist: string;
    bpDist: string;
    fbsDist: string;
    lipidAnalysis: string;
    cbcAnalysis: string;
    liverKidney: string;
    audiometry: string;
    spirometry: string;
    deptAbnormality: string;
    ageGroupFindings: string;
    genderFindings: string;
    fitnessDist: string;
    monthlyTrends: string;
    yearlyTrends: string;
    top10Abnormalities: string;
    exposureCorrelation: string;
  };
  comparison: {
    title: string;
    subtitle: string;
    compareBy: string;
    departments: string;
    years: string;
    exposures: string;
    selectGroups: string;
    indicatorComparison: string;
    comparisonMatrix: string;
    abnormalRate: string;
    hypertensionRate: string;
    audiometryRate: string;
    spirometryRate: string;
    metabolicRate: string;
    avgBmi: string;
    avgSystolic: string;
  };
  importer: {
    title: string;
    subtitle: string;
    tabUpload: string;
    tabManual: string;
    dropzoneTitle: string;
    dropzoneDesc: string;
    downloadTemplateEn: string;
    downloadTemplateFa: string;
    mappingTitle: string;
    mappingDesc: string;
    sourceColumn: string;
    mappedField: string;
    sampleValues: string;
    ignoreColumn: string;
    validationSummary: string;
    validRows: string;
    warningRows: string;
    invalidRows: string;
    duplicateRows: string;
    skipDuplicates: string;
    replaceExisting: string;
    appendRecords: string;
    commitImport: string;
    reviewTableTitle: string;
    importSuccess: string;
    manualEntryTitle: string;
    manualEntryDesc: string;
    sectionEmployee: string;
    sectionVitals: string;
    sectionLabs: string;
    sectionFunctional: string;
    sectionAssessment: string;
    autoCalculated: string;
    saveRecord: string;
    updateRecord: string;
  };
  records: {
    title: string;
    subtitle: string;
    tabRegistry: string;
    tabQuality: string;
    employeeId: string;
    fullName: string;
    examDate: string;
    bmi: string;
    bp: string;
    fbs: string;
    findingsCount: string;
    priority: string;
    actions: string;
    dossierTitle: string;
    confirmDelete: string;
    noQualityIssues: string;
    qualityIssuesFound: string;
    rbacNotice: string;
  };
  ai: {
    title: string;
    subtitle: string;
    privacyGateTitle: string;
    privacyGateDesc: string;
    authorizeCheckbox: string;
    inspectPayload: string;
    hidePayload: string;
    generateAiReport: string;
    generateLocalReport: string;
    generating: string;
    sourceAi: string;
    sourceLocal: string;
    sections: {
      a: string;
      b: string;
      c: string;
      d: string;
      e: string;
      f: string;
      g: string;
    };
    recLabels: {
      employeeFollowUp: string;
      periodicExams: string;
      workplaceInterventions: string;
      ergonomicImprovements: string;
      noiseMonitoring: string;
      respiratoryProtection: string;
      healthPromotion: string;
      preventivePrograms: string;
    };
  };
  reports: {
    title: string;
    subtitle: string;
    formatLabel: string;
    detailedFormat: string;
    executiveFormat: string;
    reportLang: string;
    anonymizeIds: string;
    anonymizeDesc: string;
    previewTitle: string;
    generatedOn: string;
    confidentialNotice: string;
  };
  settings: {
    title: string;
    subtitle: string;
    referenceRangesTitle: string;
    referenceRangesDesc: string;
    resetDefaults: string;
    saveRanges: string;
    savedNotice: string;
    privacyTitle: string;
    privacyDesc: string;
    activeRoleLabel: string;
    deleteAllData: string;
    deleteAllConfirm: string;
    backupJson: string;
  };
}

export const translations: Record<Language, TranslationDict> = {
  en: {
    appName: "OccuMed Analytics",
    appSubtitle: "Occupational Health Examination & Clinical BI Platform",
    nav: {
      dashboard: "Executive Dashboard",
      analytics: "Clinical Analytics",
      comparison: "Comparisons",
      importEntry: "Import & Entry",
      records: "Exam Registry",
      aiAnalysis: "AI Clinical Report",
      reports: "Reports & Export",
      settings: "Clinical Settings",
    },
    common: {
      importData: "Import / Add",
      addRecord: "Add Examination",
      demoDataBanner: "DEMO DATA ACTIVE — Sample occupational health dataset loaded for exploration. Upload your own Excel/CSV file or clear demo records to analyze real workforce data.",
      clearDemo: "Clear Demo Data",
      loadDemo: "Load Demo Dataset",
      all: "All",
      resetFilters: "Reset Filters",
      searchPlaceholder: "Search employee ID, name, department, exposure...",
      noDataTitle: "No examination records loaded",
      noDataDesc: "Upload an Excel (.xlsx/.xls) or CSV file, enter an examination manually, or load the labeled DEMO DATA dataset to explore analytics.",
      exportCsv: "Export CSV",
      exportExcel: "Export Excel (.xlsx)",
      exportPdf: "Download PDF",
      printPdf: "Print / Save as PDF",
      save: "Save",
      cancel: "Cancel",
      delete: "Delete",
      edit: "Edit",
      view: "Inspect",
      close: "Close",
      normal: "Normal",
      abnormal: "Abnormal",
      borderline: "Borderline",
      notTested: "Not Tested",
      employees: "Employees",
      examinations: "Examinations",
      rate: "Rate",
      count: "Count",
      department: "Department",
      company: "Company",
      jobTitle: "Job Title",
      gender: "Gender",
      ageGroup: "Age Group",
      examType: "Exam Type",
      fitnessStatus: "Fitness for Work",
      abnormalityCategory: "Abnormality Category",
      dateFrom: "Date From",
      dateTo: "Date To",
      activeFilters: "Active filters",
      showingRecords: "Showing",
      of: "of",
      role: "Access Role",
      roles: {
        physician: "Occupational Physician (Full PHI)",
        hse_manager: "HSE Manager (Anonymized IDs)",
        analyst: "Medical Data Analyst (Anonymized)",
      },
      privacyMasked: "Masked (RBAC)",
      lightMode: "Light Mode",
      darkMode: "Dark Mode",
      language: "Language",
    },
    kpis: {
      totalEmployees: "Unique Employees",
      totalExams: "Total Examinations",
      normalResults: "Normal Examinations",
      abnormalFindings: "Abnormal Findings",
      followUpRequired: "Requiring Follow-up",
      fitForWork: "Fit for Work",
      fitWithRestrictions: "Fit with Restrictions",
      specialistReferral: "Specialist Referrals",
    },
    dashboard: {
      title: "Executive Occupational Health Overview",
      subtitle: "Real-time clinical surveillance metrics, abnormal screening findings, and departmental risk indicators.",
      highRiskDepartments: "High-Risk Departments",
      topAbnormalities: "Most Common Screening Abnormalities",
      fitnessOverview: "Fitness-for-Work Distribution",
      examTrends: "Examination & Abnormality Trends",
      priorityAlerts: "Clinical Priority & Triage Matrix",
      dataQualityTitle: "Data Integrity & Validation Summary",
      screeningDisclaimer: "Screening findings and statistical associations are derived from configurable clinical intervals and do not constitute confirmed clinical diagnoses without physician evaluation.",
      riskIndex: "Screening Risk Index",
      affectedEmployees: "Affected",
      prevalence: "Prevalence",
      occupationalRelevance: "Occupational Health Relevance",
      suggestedFollowUp: "Suggested Follow-up",
      evidenceType: "Classification",
    },
    charts: {
      title: "Clinical Analytics & Visualizations",
      subtitle: "Interactive epidemiological charts dynamically synchronized with active cohort filters.",
      tabs: {
        cardiometabolic: "Cardiometabolic",
        laboratory: "Laboratory & Organ",
        sensoryRespiratory: "Sensory & Respiratory",
        epidemiology: "Epidemiology & Trends",
      },
      bmiDist: "BMI Distribution",
      bpDist: "Blood Pressure Distribution",
      fbsDist: "Fasting Blood Sugar (FBS) Distribution",
      lipidAnalysis: "Lipid Profile Analysis",
      cbcAnalysis: "Complete Blood Count (CBC) Analysis",
      liverKidney: "Liver (AST/ALT) & Kidney (Cr/BUN) Function",
      audiometry: "Audiometry Results Analysis",
      spirometry: "Spirometry (FVC / FEV1 / Ratio) Analysis",
      deptAbnormality: "Abnormality Prevalence by Department",
      ageGroupFindings: "Medical Findings by Age Group",
      genderFindings: "Medical Findings by Gender",
      fitnessDist: "Fitness-for-Work Distribution",
      monthlyTrends: "Monthly Examination Trends",
      yearlyTrends: "Yearly Examination Trends",
      top10Abnormalities: "Top 10 Most Frequent Abnormalities",
      exposureCorrelation: "Abnormality Rates by Reported Occupational Exposure",
    },
    comparison: {
      title: "Cohort & Period Comparison",
      subtitle: "Benchmark health indicators side-by-side across departments, examination years, and exposure groups.",
      compareBy: "Compare By",
      departments: "Departments",
      years: "Examination Years",
      exposures: "Occupational Exposures",
      selectGroups: "Select cohorts to compare (up to 6)",
      indicatorComparison: "Multi-Indicator Prevalence Comparison (%)",
      comparisonMatrix: "Detailed Statistical Comparison Matrix",
      abnormalRate: "Overall Abnormal %",
      hypertensionRate: "Hypertension %",
      audiometryRate: "Audiometry Abn. %",
      spirometryRate: "Spirometry Abn. %",
      metabolicRate: "Metabolic Abn. %",
      avgBmi: "Mean BMI",
      avgSystolic: "Mean Systolic BP",
    },
    importer: {
      title: "Data Import & Manual Examination Entry",
      subtitle: "Import bulk Excel (.xlsx, .xls) or CSV records with Persian/English column auto-mapping, or enter clinical examinations directly.",
      tabUpload: "Bulk Excel / CSV Import",
      tabManual: "Manual Clinical Entry",
      dropzoneTitle: "Drop Excel (.xlsx, .xls) or CSV file here, or click to browse",
      dropzoneDesc: "Supports both Persian and English headers. Review auto-mapped fields and validate rows before importing.",
      downloadTemplateEn: "Download English Template (.xlsx)",
      downloadTemplateFa: "Download Persian Template (.xlsx)",
      mappingTitle: "Automatic Column Field Mapping",
      mappingDesc: "Verify how detected columns map to clinical database fields. Unmapped columns can be assigned or ignored.",
      sourceColumn: "Source Column",
      mappedField: "Target Clinical Field",
      sampleValues: "Sample Values",
      ignoreColumn: "Ignore Column",
      validationSummary: "Pre-Import Validation Summary",
      validRows: "Valid Records",
      warningRows: "With Warnings",
      invalidRows: "Invalid (Skipped)",
      duplicateRows: "Duplicate Detected",
      skipDuplicates: "Skip duplicate Employee ID + Exam Date",
      replaceExisting: "Replace current dataset with imported records",
      appendRecords: "Append to current dataset",
      commitImport: "Import Validated Records",
      reviewTableTitle: "Pre-Import Data Review & Quick Correction",
      importSuccess: "Successfully imported records and recalculated all analytics.",
      manualEntryTitle: "Occupational Health Examination Entry Form",
      manualEntryDesc: "All medical fields are optional when unavailable. BMI is automatically computed from height and weight.",
      sectionEmployee: "Employee & Exposure Profile",
      sectionVitals: "Anthropometrics & Vital Signs",
      sectionLabs: "Laboratory Panels (CBC, Liver, Kidney, Lipids, FBS)",
      sectionFunctional: "Functional & Clinical Screenings",
      sectionAssessment: "Final Occupational Health Assessment",
      autoCalculated: "Auto-calculated",
      saveRecord: "Save Examination Record",
      updateRecord: "Update Examination Record",
    },
    records: {
      title: "Examination Registry & Data Quality",
      subtitle: "Inspect individual screenings, edit or delete records, and resolve missing or inconsistent clinical data.",
      tabRegistry: "Examination Records",
      tabQuality: "Data Quality Audit",
      employeeId: "Employee ID",
      fullName: "Full Name",
      examDate: "Exam Date",
      bmi: "BMI",
      bp: "Blood Pressure",
      fbs: "FBS",
      findingsCount: "Abnormal Findings",
      priority: "Triage Priority",
      actions: "Actions",
      dossierTitle: "Occupational Examination Dossier",
      confirmDelete: "Delete this examination record permanently?",
      noQualityIssues: "No missing critical fields, outliers, or inconsistencies detected in the active cohort.",
      qualityIssuesFound: "Data integrity items flagged for review",
      rbacNotice: "Role-Based Privacy Active: Employee names are masked and anonymized IDs are shown for HSE Manager / Analyst roles.",
    },
    ai: {
      title: "AI-Powered Occupational Health Analysis",
      subtitle: "Generate a structured 7-section medical and HSE management assessment using strictly anonymized aggregate statistics.",
      privacyGateTitle: "Privacy & Data Transmission Authorization",
      privacyGateDesc: "Personal identifiers (names, raw employee IDs, free-text notes) are NEVER transmitted. Only aggregated statistical counts, departmental prevalence rates, and exposure summaries are sent to the server-side AI model.",
      authorizeCheckbox: "I authorize transmitting strictly anonymized cohort statistics (zero PII) for AI clinical synthesis.",
      inspectPayload: "Inspect Anonymized Payload",
      hidePayload: "Hide Payload",
      generateAiReport: "Generate AI Clinical Report",
      generateLocalReport: "Run Offline Clinical Rule Synthesis",
      generating: "Analyzing anonymized clinical indicators...",
      sourceAi: "Generated via AI Clinical Synthesis (Anonymized Aggregates)",
      sourceLocal: "Generated via Deterministic Local Clinical Rule Engine (Offline)",
      sections: {
        a: "A. Overall Workforce Health Assessment",
        b: "B. Key Medical Findings",
        c: "C. Departmental Risk Analysis",
        d: "D. Occupational Health Risk Assessment",
        e: "E. Priority Findings & Triage Classification",
        f: "F. Practical Occupational Health Recommendations",
        g: "G. Executive Management Summary",
      },
      recLabels: {
        employeeFollowUp: "Employee Follow-up",
        periodicExams: "Periodic Medical Examinations",
        workplaceInterventions: "Workplace Health Interventions",
        ergonomicImprovements: "Ergonomic Improvements",
        noiseMonitoring: "Noise Exposure Monitoring",
        respiratoryProtection: "Respiratory Protection",
        healthPromotion: "Workplace Health Promotion",
        preventivePrograms: "Preventive Occupational Programs",
      },
    },
    reports: {
      title: "Professional Reporting & Export Center",
      subtitle: "Produce executive or detailed occupational health reports in PDF, Excel (.xlsx), and CSV formats in English or Persian.",
      formatLabel: "Report Format",
      detailedFormat: "Detailed Occupational Health Report",
      executiveFormat: "Executive Management Report",
      reportLang: "Report Language",
      anonymizeIds: "Anonymize Employee IDs (Default for Management)",
      anonymizeDesc: "Replaces employee identifiers with hashed cohort codes (e.g., EMP-A01) and omits full names.",
      previewTitle: "Report Document Preview",
      generatedOn: "Generated on",
      confidentialNotice: "CONFIDENTIAL — OCCUPATIONAL HEALTH ANALYTICS. Screening outputs require physician verification.",
    },
    settings: {
      title: "Clinical Reference Intervals & Data Governance",
      subtitle: "Configure diagnostic screening cutoffs, role-based access simulation, and local dataset security controls.",
      referenceRangesTitle: "Configurable Clinical Reference Intervals",
      referenceRangesDesc: "Adjusting cutoffs immediately recalculates all abnormal findings, KPIs, charts, and prioritization across the platform.",
      resetDefaults: "Reset Clinical Defaults",
      saveRanges: "Apply Reference Ranges",
      savedNotice: "Clinical reference ranges updated and applied to all analytics.",
      privacyTitle: "Data Security, Privacy & Storage Controls",
      privacyDesc: "All records remain strictly in your local browser storage unless explicitly authorized for anonymized AI aggregation.",
      activeRoleLabel: "Active Access Role (RBAC)",
      deleteAllData: "Permanently Erase All Local Records",
      deleteAllConfirm: "Click again to confirm erasing all stored examination records",
      backupJson: "Export Encrypted-Ready JSON Backup",
    },
  },
  fa: {
    appName: "آکیومد آنالیتیکس",
    appSubtitle: "سامانه هوشمند مدیریت و تحلیل معاینات طب کار",
    nav: {
      dashboard: "داشبورد مدیریتی",
      analytics: "تحلیل‌ها و نمودارها",
      comparison: "مقایسه واحدها و دوره‌ها",
      importEntry: "ورود و بارگذاری داده",
      records: "فهرست معاینات",
      aiAnalysis: "تحلیل هوشمند پزشکی",
      reports: "گزارش‌گیری و خروجی",
      settings: "تنظیمات بالینی و حریم خصوصی",
    },
    common: {
      importData: "بارگذاری / ثبت",
      addRecord: "ثبت معاینه جدید",
      demoDataBanner: "داده‌های نمونه فعال است — مجموعه داده آزمایشی طب کار برای بررسی بارگذاری شده است. فایل اکسل/CSV خود را بارگذاری کنید یا داده‌های نمونه را پاک نمایید.",
      clearDemo: "حذف داده‌های نمونه",
      loadDemo: "بارگذاری داده‌های نمونه",
      all: "همه",
      resetFilters: "بازنشانی فیلترها",
      searchPlaceholder: "جستجو بر اساس کد پرسنلی، نام، واحد، مواجهه شغلی...",
      noDataTitle: "هیچ رکورد معاینه‌ای ثبت نشده است",
      noDataDesc: "فایل اکسل (.xlsx/.xls) یا CSV را بارگذاری کنید، معاینه را به صورت دستی ثبت نمایید یا داده‌های نمونه (DEMO DATA) را برای مشاهده تحلیل‌ها بارگذاری کنید.",
      exportCsv: "خروجی CSV",
      exportExcel: "خروجی اکسل (.xlsx)",
      exportPdf: "دانلود PDF",
      printPdf: "چاپ / ذخیره PDF فارسی",
      save: "ذخیره",
      cancel: "انصراف",
      delete: "حذف",
      edit: "ویرایش",
      view: "مشاهده پرونده",
      close: "بستن",
      normal: "طبیعی",
      abnormal: "غیرطبیعی",
      borderline: "مرزی",
      notTested: "انجام نشده",
      employees: "کارکنان",
      examinations: "معاینات",
      rate: "درصد",
      count: "تعداد",
      department: "واحد / بخش",
      company: "شرکت",
      jobTitle: "عنوان شغلی",
      gender: "جنسیت",
      ageGroup: "گروه سنی",
      examType: "نوع معاینه",
      fitnessStatus: "تناسب شغلی",
      abnormalityCategory: "دسته اختلال",
      dateFrom: "از تاریخ",
      dateTo: "تا تاریخ",
      activeFilters: "فیلترهای فعال",
      showingRecords: "نمایش",
      of: "از",
      role: "نقش کاربری",
      roles: {
        physician: "متخصص طب کار (دسترسی کامل بالینی)",
        hse_manager: "مدیر HSE (کدهای ناشناس)",
        analyst: "تحلیلگر داده پزشکی (ناشناس)",
      },
      privacyMasked: "محرمانه (ناشناس)",
      lightMode: "حالت روشن",
      darkMode: "حالت تیره",
      language: "زبان",
    },
    kpis: {
      totalEmployees: "تعداد کارکنان یکتا",
      totalExams: "کل معاینات انجام‌شده",
      normalResults: "نتایج طبیعی",
      abnormalFindings: "یافته‌های غیرطبیعی",
      followUpRequired: "نیازمند پیگیری",
      fitForWork: "بلامانع (مناسب کار)",
      fitWithRestrictions: "مشروط (مناسب با محدودیت)",
      specialistReferral: "ارجاع به متخصص",
    },
    dashboard: {
      title: "نمای کلی اجرایی معاینات سلامت شغلی",
      subtitle: "شاخص‌های پایش بالینی نیروی کار، یافته‌های غربالگری غیرطبیعی و رتبه‌بندی ریسک واحدها.",
      highRiskDepartments: "واحدهای پرخطر (بر اساس شیوع اختلال)",
      topAbnormalities: "شایع‌ترین یافته‌های غیرطبیعی غربالگری",
      fitnessOverview: "توزیع وضعیت تناسب شغلی",
      examTrends: "روند زمانی معاینات و اختلالات",
      priorityAlerts: "ماتریس اولویت‌بندی بالینی",
      dataQualityTitle: "خلاصه کیفیت و اعتبارسنجی داده‌ها",
      screeningDisclaimer: "یافته‌های غربالگری و ارتباطات آماری بر اساس بازه‌های مرجع قابل تنظیم محاسبه شده‌اند و بدون ارزیابی پزشک متخصص به منزله تشخیص قطعی بالینی نیستند.",
      riskIndex: "شاخص ریسک غربالگری",
      affectedEmployees: "مبتلا / دارای یافته",
      prevalence: "شیوع",
      occupationalRelevance: "ارتباط احتمالی طب کار",
      suggestedFollowUp: "اقدام پیگیری پیشنهادی",
      evidenceType: "نوع طبقه‌بندی",
    },
    charts: {
      title: "تحلیل‌های تخصصی و نمودارهای تعاملی",
      subtitle: "نمودارهای اپیدمیولوژیک با به‌روزرسانی پویا بر اساس فیلترهای فعال.",
      tabs: {
        cardiometabolic: "قلبی و متابولیک",
        laboratory: "آزمایشگاهی و اندام‌ها",
        sensoryRespiratory: "شنوایی و تنفسی",
        epidemiology: "اپیدمیولوژی و روندها",
      },
      bmiDist: "توزیع شاخص توده بدنی (BMI)",
      bpDist: "توزیع فشار خون",
      fbsDist: "توزیع قند خون ناشتا (FBS)",
      lipidAnalysis: "تحلیل پروفایل چربی خون",
      cbcAnalysis: "تحلیل شمارش کامل خون (CBC)",
      liverKidney: "عملکرد کبد (AST/ALT) و کلیه (Cr/BUN)",
      audiometry: "تحلیل نتایج شنوایی‌سنجی (ادیومتری)",
      spirometry: "تحلیل نتایج اسپیرومتری (FVC / FEV1)",
      deptAbnormality: "شیوع اختلالات به تفکیک واحد",
      ageGroupFindings: "یافته‌های پزشکی بر اساس گروه سنی",
      genderFindings: "یافته‌های پزشکی بر اساس جنسیت",
      fitnessDist: "توزیع وضعیت تناسب شغلی",
      monthlyTrends: "روند ماهانه معاینات",
      yearlyTrends: "روند سالانه معاینات",
      top10Abnormalities: "۱۰ یافته غیرطبیعی پرتکرار",
      exposureCorrelation: "شیوع اختلالات بر اساس مواجهه شغلی گزارش‌شده",
    },
    comparison: {
      title: "مقایسه تطبیقی واحدها و دوره‌های معاینه",
      subtitle: "مقایسه هم‌زمان شاخص‌های سلامت بین بخش‌ها، سال‌های معاینه و گروه‌های مواجهه شغلی.",
      compareBy: "مقایسه بر اساس",
      departments: "واحدها و بخش‌ها",
      years: "سال‌های معاینه",
      exposures: "مواجهه‌های شغلی",
      selectGroups: "گروه‌های مورد مقایسه را انتخاب کنید (حداکثر ۶ مورد)",
      indicatorComparison: "مقایسه درصد شیوع شاخص‌های بالینی (%)",
      comparisonMatrix: "جدول تطبیقی دقیق شاخص‌ها",
      abnormalRate: "اختلال کل %",
      hypertensionRate: "پرفشاری خون %",
      audiometryRate: "اختلال شنوایی %",
      spirometryRate: "اختلال تنفسی %",
      metabolicRate: "اختلال متابولیک %",
      avgBmi: "میانگین BMI",
      avgSystolic: "میانگین فشار سیستولیک",
    },
    importer: {
      title: "ورود داده، بارگذاری اکسل و ثبت دستی معاینات",
      subtitle: "بارگذاری گروهی فایل‌های اکسل (.xlsx, .xls) و CSV با تشخیص خودکار ستون‌های فارسی و انگلیسی یا ثبت مستقیم پرونده.",
      tabUpload: "بارگذاری اکسل / CSV",
      tabManual: "ثبت دستی معاینه",
      dropzoneTitle: "فایل اکسل (.xlsx, .xls) یا CSV را اینجا رها کنید یا برای انتخاب کلیک کنید",
      dropzoneDesc: "پشتیبانی کامل از عناوین ستون‌های فارسی و انگلیسی. امکان بررسی و اصلاح نگاشت ستون‌ها پیش از تحلیل.",
      downloadTemplateEn: "دانلود فایل نمونه انگلیسی (.xlsx)",
      downloadTemplateFa: "دانلود فایل نمونه فارسی (.xlsx)",
      mappingTitle: "نگاشت خودکار ستون‌ها به فیلدهای پایگاه داده",
      mappingDesc: "تطابق ستون‌های فایل بارگذاری‌شده با فیلدهای بالینی را بررسی و در صورت نیاز اصلاح کنید.",
      sourceColumn: "ستون فایل ورودی",
      mappedField: "فیلد بالینی مقصد",
      sampleValues: "نمونه مقادیر",
      ignoreColumn: "نادیده گرفتن ستون",
      validationSummary: "خلاصه اعتبارسنجی پیش از ورود داده",
      validRows: "رکوردهای معتبر",
      warningRows: "دارای هشدار",
      invalidRows: "نامعتبر (رد شده)",
      duplicateRows: "تکراری شناسایی‌شده",
      skipDuplicates: "حذف خودکار رکوردهای تکراری (کد پرسنلی + تاریخ)",
      replaceExisting: "جایگزینی مجموعه داده فعلی با داده‌های جدید",
      appendRecords: "افزودن به مجموعه داده فعلی",
      commitImport: "تأیید و ورود داده‌های معتبر",
      reviewTableTitle: "پیش‌نمایش و اصلاح سریع داده‌ها قبل از ثبت",
      importSuccess: "داده‌ها با موفقیت وارد شد و تمامی تحلیل‌ها بازمحاسبه گردید.",
      manualEntryTitle: "فرم ثبت معاینه سلامت شغلی",
      manualEntryDesc: "تمامی فیلدهای آزمایشگاهی و بالینی در صورت نبود اطلاعات اختیاری هستند. BMI به‌صورت خودکار محاسبه می‌شود.",
      sectionEmployee: "مشخصات کارمند و مواجهه شغلی",
      sectionVitals: "تن‌سنجی و علائم حیاتی",
      sectionLabs: "آزمایش‌های خون (CBC، کبد، کلیه، چربی، قند)",
      sectionFunctional: "معاینات عملکردی و پاراکلینیک",
      sectionAssessment: "ارزیابی نهایی طب کار",
      autoCalculated: "محاسبه خودکار",
      saveRecord: "ثبت پرونده معاینه",
      updateRecord: "به‌روزرسانی پرونده معاینه",
    },
    records: {
      title: "فهرست معاینات و ممیزی کیفیت داده",
      subtitle: "مشاهده پرونده‌های غربالگری، ویرایش یا حذف رکوردها و بررسی داده‌های ناقص یا ناهماهنگ.",
      tabRegistry: "بانک معاینات",
      tabQuality: "ممیزی کیفیت داده",
      employeeId: "کد پرسنلی",
      fullName: "نام و نام خانوادگی",
      examDate: "تاریخ معاینه",
      bmi: "BMI",
      bp: "فشار خون",
      fbs: "قند ناشتا",
      findingsCount: "تعداد اختلال",
      priority: "اولویت پیگیری",
      actions: "عملیات",
      dossierTitle: "پرونده جامع معاینه طب کار",
      confirmDelete: "آیا از حذف دائمی این رکورد معاینه اطمینان دارید؟",
      noQualityIssues: "هیچ مغایرت، مقدار نامتعارف یا نقص بحرانی در داده‌های فیلترشده مشاهده نشد.",
      qualityIssuesFound: "موارد نیازمند بررسی کیفیت داده",
      rbacNotice: "کنترل دسترسی فعال است: در نقش مدیر HSE و تحلیلگر، نام کارکنان پنهان شده و شناسه ناشناس نمایش داده می‌شود.",
    },
    ai: {
      title: "تحلیل هوشمند پزشکی و سلامت شغلی",
      subtitle: "تولید گزارش تخصصی ۷ بخشی پزشکی و مدیریتی صرفاً بر اساس آمارهای تجمیعی و کاملاً ناشناس.",
      privacyGateTitle: "تأییدیه محرمانگی و مجوز ارسال آمار ناشناس",
      privacyGateDesc: "اطلاعات هویتی کارکنان (نام، کد پرسنلی خام و یادداشت‌های شخصی) هرگز ارسال نمی‌شود. تنها آمارهای تجمیعی، درصد شیوع و خلاصه واحدها پس از تأیید شما به سرویس هوش مصنوعی ارسال می‌گردد.",
      authorizeCheckbox: "ارسال آمارهای تجمیعی و کاملاً ناشناس (بدون اطلاعات هویتی) را برای تولید گزارش هوشمند تأیید می‌کنم.",
      inspectPayload: "مشاهده بسته آماری ناشناس",
      hidePayload: "بستن پیش‌نمایش بسته",
      generateAiReport: "تولید گزارش تخصصی هوشمند",
      generateLocalReport: "تحلیل آفلاین با موتور قواعد بالینی",
      generating: "در حال تحلیل شاخص‌های بالینی ناشناس...",
      sourceAi: "تولید شده توسط تحلیلگر هوشمند پزشکی (آمار تجمیعی ناشناس)",
      sourceLocal: "تولید شده توسط موتور قواعد بالینی داخلی (آفلاین)",
      sections: {
        a: "الف. ارزیابی کلی سلامت نیروی کار",
        b: "ب. یافته‌های کلیدی پزشکی",
        c: "ج. تحلیل ریسک به تفکیک واحدها",
        d: "د. ارزیابی ریسک سلامت شغلی و مواجهات",
        e: "هـ. یافته‌های اولویت‌دار و سطح‌بندی پیگیری",
        f: "و. توصیه‌های اجرایی طب کار و HSE",
        g: "ز. خلاصه مدیریتی (Executive Summary)",
      },
      recLabels: {
        employeeFollowUp: "پیگیری پزشکی کارکنان",
        periodicExams: "برنامه معاینات ادواری",
        workplaceInterventions: "مداخلات بهداشت محیط کار",
        ergonomicImprovements: "بهبودهای ارگونومیک",
        noiseMonitoring: "پایش و کنترل مواجهه با صدا",
        respiratoryProtection: "برنامه حفاظت تنفسی",
        healthPromotion: "ارتقای سلامت در محیط کار",
        preventivePrograms: "برنامه‌های پیشگیرانه طب کار",
      },
    },
    reports: {
      title: "مرکز گزارش‌گیری حرفه‌ای و خروجی‌ها",
      subtitle: "تولید گزارش‌های مدیریتی و تفصیلی طب کار در قالب PDF، اکسل (.xlsx) و CSV به دو زبان فارسی و انگلیسی.",
      formatLabel: "قالب گزارش",
      detailedFormat: "گزارش تفصیلی سلامت شغلی (پزشکی)",
      executiveFormat: "گزارش خلاصه مدیریتی (HSE / مدیریت)",
      reportLang: "زبان گزارش",
      anonymizeIds: "ناشناس‌سازی شناسه کارکنان (پیش‌فرض گزارش‌های مدیریتی)",
      anonymizeDesc: "کد پرسنلی را به شناسه کدگذاری‌شده تبدیل کرده و نام و نام خانوادگی را حذف می‌کند.",
      previewTitle: "پیش‌نمایش سند گزارش",
      generatedOn: "تاریخ تولید گزارش",
      confidentialNotice: "محرمانه — گزارش تحلیلی سلامت شغلی. نتایج غربالگری نیازمند تأیید پزشک متخصص طب کار است.",
    },
    settings: {
      title: "تنظیمات بازه‌های مرجع بالینی و امنیت داده",
      subtitle: "پیکربندی آستانه‌های غربالگری آزمایشگاهی و بالینی، مدیریت سطح دسترسی (RBAC) و پاک‌سازی ایمن داده‌ها.",
      referenceRangesTitle: "بازه‌های مرجع بالینی قابل تنظیم",
      referenceRangesDesc: "تغییر هر یک از بازه‌ها بلافاصله تمامی محاسبات، نمودارها و اولویت‌بندی یافته‌ها را به‌روزرسانی می‌کند.",
      resetDefaults: "بازگشت به استانداردهای بالینی",
      saveRanges: "ذخیره و اعمال بازه‌ها",
      savedNotice: "بازه‌های مرجع بالینی با موفقیت ذخیره و در کل داشبورد اعمال شد.",
      privacyTitle: "حریم خصوصی، دسترسی و مدیریت حافظه",
      privacyDesc: "تمامی اطلاعات معاینات به صورت محلی نگهداری می‌شود و بدون مجوز صریح کاربر ارسال نمی‌گردد.",
      activeRoleLabel: "نقش کاربری فعال (RBAC)",
      deleteAllData: "پاک‌سازی دائمی کل داده‌های ذخیره‌شده",
      deleteAllConfirm: "برای تأیید حذف کامل تمامی رکوردها دوباره کلیک کنید",
      backupJson: "دریافت نسخه پشتیبان JSON",
    },
  },
};
