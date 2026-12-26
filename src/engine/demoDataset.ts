import type { ExamRecord } from "../types/occupationalHealth";
import { computeBmi } from "./medicalAnalytics";

// Clearly labeled DEMO DATA for immediate exploration of all analytical modules.
// Deterministic generator so metrics remain consistent across reloads and reflect realistic occupational epidemiology.
function seededRand(seed: number): () => number {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

export function generateDemoDataset(): ExamRecord[] {
  const rand = seededRand(20260419);

  const departments = [
    {
      name: "Welding & Fabrication",
      unit: "Assembly Hall A",
      company: "Caspian Heavy Industries",
      jobs: ["MIG/TIG Welder", "Metal Fabricator", "Grinding Technician"],
      exposures: "Noise (>85 dBA), Welding Fumes, Ergonomic Load",
      audioRisk: 0.42,
      spiroRisk: 0.34,
      bpRisk: 0.30,
      mskRisk: 0.35,
      liverRisk: 0.14,
    },
    {
      name: "Chemical Processing",
      unit: "Reactor Plant B",
      company: "Caspian Heavy Industries",
      jobs: ["Process Operator", "Chemical Lab Analyst", "HazMat Technician"],
      exposures: "Organic Solvents, Chemical Vapors, Shift Work",
      audioRisk: 0.14,
      spiroRisk: 0.32,
      bpRisk: 0.28,
      mskRisk: 0.16,
      liverRisk: 0.34,
    },
    {
      name: "Heavy Machining",
      unit: "CNC Floor 1",
      company: "Caspian Heavy Industries",
      jobs: ["CNC Machinist", "Lathe Operator", "Tooling Specialist"],
      exposures: "Noise (>85 dBA), Metal Working Fluids, Vibration",
      audioRisk: 0.48,
      spiroRisk: 0.16,
      bpRisk: 0.25,
      mskRisk: 0.28,
      liverRisk: 0.12,
    },
    {
      name: "Packaging & Logistics",
      unit: "Warehouse North",
      company: "Caspian Logistics Co.",
      jobs: ["Forklift Operator", "Warehouse Handler", "Dispatch Coordinator"],
      exposures: "Manual Material Handling, Whole-Body Vibration, Shift Work",
      audioRisk: 0.18,
      spiroRisk: 0.10,
      bpRisk: 0.26,
      mskRisk: 0.42,
      liverRisk: 0.15,
    },
    {
      name: "Electrical Maintenance",
      unit: "Utilities Substation",
      company: "Caspian Heavy Industries",
      jobs: ["High-Voltage Electrician", "Instrumentation Tech", "PLC Engineer"],
      exposures: "Working at Heights, Electrical Hazards, Heat Stress",
      audioRisk: 0.20,
      spiroRisk: 0.08,
      bpRisk: 0.22,
      mskRisk: 0.20,
      liverRisk: 0.14,
    },
    {
      name: "Administration & HSE",
      unit: "Headquarters",
      company: "Caspian Logistics Co.",
      jobs: ["HSE Specialist", "HR Coordinator", "Operations Accountant", "Supply Planner"],
      exposures: "Prolonged VDU / Sedentary Work",
      audioRisk: 0.05,
      spiroRisk: 0.05,
      bpRisk: 0.20,
      mskRisk: 0.24,
      liverRisk: 0.16,
    },
  ];

  const firstNamesMale = [
    "Amir", "Reza", "Mehdi", "Hossein", "Saeed", "Ali", "Farhad", "Navid", "Kaveh", "Babak",
    "Omid", "Pouya", "Dariush", "Vahid", "Shahram", "Hamed", "Ehsan", "Morteza", "Behnam", "Sina",
  ];
  const firstNamesFemale = [
    "Sara", "Negin", "Maryam", "Leila", "Parisa", "Shirin", "Azadeh", "Mahsa", "Niloufar", "Roya",
  ];
  const lastNames = [
    "Mohammadi", "Hosseini", "Karimi", "Ahmadi", "Moradi", "Jafari", "Rahimi", "Hashemi",
    "Ghasemi", "Soleimani", "Kazemi", "Nazari", "Tehrani", "Shirazi", "Khorasani", "Bagheri",
  ];

  const dates = [
    "2024-03-14", "2024-06-20", "2024-09-12", "2024-11-18",
    "2025-02-10", "2025-04-22", "2025-06-15", "2025-08-19", "2025-10-14", "2025-12-08",
    "2026-01-18", "2026-02-24", "2026-03-19", "2026-04-11", "2026-05-07", "2026-06-16",
  ];

  const records: ExamRecord[] = [];
  const totalCount = 66;

  for (let i = 0; i < totalCount; i++) {
    const dept = departments[i % departments.length];
    const isFemale = dept.name === "Administration & HSE" ? rand() < 0.55 : dept.name === "Chemical Processing" ? rand() < 0.28 : rand() < 0.1;
    const fName = isFemale
      ? firstNamesFemale[Math.floor(rand() * firstNamesFemale.length)]
      : firstNamesMale[Math.floor(rand() * firstNamesMale.length)];
    const lName = lastNames[Math.floor(rand() * lastNames.length)];

    const age = Math.floor(23 + rand() * 36);
    const tenure = Math.min(age - 20, Math.max(1, Math.floor(1 + rand() * 22)));
    const heightCm = isFemale ? Math.round(156 + rand() * 16) : Math.round(168 + rand() * 19);
    const baseBmi = 20 + rand() * 13 + (age > 42 ? 1.8 : 0);
    const weightKg = Number(((baseBmi * (heightCm / 100) ** 2)).toFixed(1));
    const bmi = computeBmi(heightCm, weightKg);

    // Blood Pressure
    const hasHighBp = rand() < dept.bpRisk + (age > 45 ? 0.16 : 0);
    const isCrisis = hasHighBp && rand() < 0.08;
    const systolicBP = isCrisis
      ? Math.round(182 + rand() * 12)
      : hasHighBp
        ? Math.round(132 + rand() * 28)
        : Math.round(108 + rand() * 18);
    const diastolicBP = isCrisis
      ? Math.round(112 + rand() * 12)
      : hasHighBp
        ? Math.round(84 + rand() * 16)
        : Math.round(68 + rand() * 11);

    // Metabolic
    const fbsRoll = rand();
    const fbs =
      fbsRoll < 0.11 + (age > 45 ? 0.06 : 0)
        ? Math.round(128 + rand() * 68)
        : fbsRoll < 0.30
          ? Math.round(101 + rand() * 23)
          : Math.round(78 + rand() * 19);

    // Labs (occasionally missing to test real-world missing value handling!)
    const missingLab = rand() < 0.06;
    const hemoglobin = missingLab
      ? undefined
      : Number(((isFemale ? 11.4 + rand() * 3.8 : 13.0 + rand() * 4.4)).toFixed(1));
    const hematocrit = hemoglobin ? Number((hemoglobin * 3.0).toFixed(1)) : undefined;
    const wbc = missingLab ? undefined : Number((4.1 + rand() * 7.6).toFixed(1));
    const platelets = missingLab ? undefined : Math.round(145 + rand() * 270);

    const hasLiver = rand() < dept.liverRisk;
    const ast = hasLiver ? Math.round(44 + rand() * 45) : Math.round(16 + rand() * 20);
    const alt = hasLiver ? Math.round(48 + rand() * 64) : Math.round(15 + rand() * 22);

    const hasKidney = rand() < 0.08;
    const creatinine = Number((hasKidney ? 1.38 + rand() * 0.55 : isFemale ? 0.65 + rand() * 0.35 : 0.78 + rand() * 0.42).toFixed(2));
    const bun = hasKidney ? Math.round(22 + rand() * 10) : Math.round(10 + rand() * 9);

    const hasLipid = rand() < 0.34;
    const cholesterol = hasLipid ? Math.round(206 + rand() * 68) : Math.round(150 + rand() * 44);
    const ldl = hasLipid ? Math.round(134 + rand() * 54) : Math.round(82 + rand() * 40);
    const hdl = isFemale ? Math.round(45 + rand() * 24) : Math.round(35 + rand() * 22);
    const triglycerides = hasLipid ? Math.round(158 + rand() * 165) : Math.round(80 + rand() * 64);

    // Audiometry
    const audioAbn = rand() < dept.audioRisk;
    const audioBorder = !audioAbn && rand() < 0.14;
    const audiometryLeftDb = audioAbn ? Math.round(28 + rand() * 26) : audioBorder ? Math.round(22 + rand() * 3) : Math.round(10 + rand() * 11);
    const audiometryRightDb = audioAbn ? Math.round(27 + rand() * 25) : audioBorder ? Math.round(21 + rand() * 4) : Math.round(10 + rand() * 11);
    const audiometryStatus = audioAbn ? "Abnormal" : audioBorder ? "Borderline" : "Normal";

    // Spirometry
    const spiroAbn = rand() < dept.spiroRisk;
    const isRestrictive = spiroAbn && rand() < 0.35;
    const fvcPercent = isRestrictive ? Math.round(68 + rand() * 10) : Math.round(84 + rand() * 19);
    const fev1FvcRatio = spiroAbn && !isRestrictive ? Math.round(58 + rand() * 10) : Math.round(74 + rand() * 13);
    const fev1Percent = spiroAbn ? Math.round(62 + rand() * 16) : Math.round(84 + rand() * 18);
    const spirometryPattern = spiroAbn ? (isRestrictive ? "Restrictive" : "Obstructive") : "Normal";
    const spirometryStatus = spiroAbn ? "Abnormal" : "Normal";

    // Other clinical screenings
    const visionStatus = rand() < 0.15 ? "Abnormal" : "Normal";
    const musculoskeletalStatus = rand() < dept.mskRisk ? "Abnormal" : "Normal";
    const ecgStatus = rand() < 0.06 ? "Abnormal" : "Normal";
    const chestXrayStatus = rand() < 0.04 ? "Abnormal" : "Normal";

    // Fitness determination
    const severeFlags = (isCrisis ? 1 : 0) + (ecgStatus === "Abnormal" ? 1 : 0) + (fbs > 180 ? 1 : 0);
    const modFlags = (audioAbn ? 1 : 0) + (spiroAbn ? 1 : 0) + (hasHighBp ? 1 : 0) + (musculoskeletalStatus === "Abnormal" ? 1 : 0);

    let fitnessStatus: ExamRecord["fitnessStatus"] = "Fit for Work";
    if (severeFlags >= 1) {
      fitnessStatus = rand() < 0.65 ? "Pending Specialist Review" : "Temporarily Unfit";
    } else if (modFlags >= 2) {
      fitnessStatus = "Fit with Restrictions";
    } else if (modFlags === 1 && rand() < 0.3) {
      fitnessStatus = "Fit with Restrictions";
    }

    const empNumber = 1001 + (i % 56); // Create 10 longitudinal repeat annual exams across 2024-2026!
    const dateStr = dates[i % dates.length];

    records.push({
      id: `demo_${1000 + i}`,
      isDemo: true,
      employeeId: `CHI-${empNumber}`,
      fullName: `${fName} ${lName}`,
      age,
      gender: isFemale ? "Female" : "Male",
      jobTitle: dept.jobs[i % dept.jobs.length],
      department: dept.name,
      workUnit: dept.unit,
      company: dept.company,
      yearsOfEmployment: tenure,
      occupationalExposure: dept.exposures,
      examDate: dateStr,
      examType: i % 9 === 0 ? "Pre-employment" : i % 11 === 0 ? "Special Surveillance" : "Periodic",
      heightCm,
      weightKg,
      bmi,
      systolicBP,
      diastolicBP,
      fbs,
      hemoglobin,
      hematocrit,
      wbc,
      platelets,
      ast,
      alt,
      creatinine,
      bun,
      cholesterol,
      ldl,
      hdl,
      triglycerides,
      audiometryStatus,
      audiometryLeftDb,
      audiometryRightDb,
      audiometryNotes: audioAbn ? "4 kHz bilateral high-frequency notch observed" : undefined,
      spirometryStatus,
      fvcPercent,
      fev1Percent,
      fev1FvcRatio,
      spirometryPattern,
      visionStatus,
      visionNotes: visionStatus === "Abnormal" ? "Mild uncorrected refractive error" : undefined,
      musculoskeletalStatus,
      musculoskeletalNotes: musculoskeletalStatus === "Abnormal" ? "Intermittent lumbar/shoulder strain reported" : undefined,
      ecgStatus,
      ecgNotes: ecgStatus === "Abnormal" ? "Non-specific ST-T changes; cardiology evaluation advised" : undefined,
      chestXrayStatus,
      chestXrayNotes: chestXrayStatus === "Abnormal" ? "Increased bronchovascular markings" : undefined,
      finalAssessment:
        fitnessStatus === "Fit for Work"
          ? "Cleared for routine occupational duties."
          : fitnessStatus === "Fit with Restrictions"
            ? "Cleared with workplace exposure/ergonomic precautions and 6-month follow-up."
            : "Specialist medical evaluation required prior to full clearance.",
      fitnessStatus,
      requiresFollowUp: fitnessStatus !== "Fit for Work" || modFlags > 0,
      requiresSpecialistReferral: severeFlags > 0 || (audioAbn && audiometryLeftDb > 40),
    });
  }

  return records;
}
