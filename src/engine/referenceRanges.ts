import type { ClinicalReferenceRanges } from "../types/occupationalHealth";

export const DEFAULT_REFERENCE_RANGES: ClinicalReferenceRanges = {
  bmi: {
    underweightMax: 18.5,
    normalMax: 24.9,
    overweightMax: 29.9,
    obese1Max: 34.9,
  },
  bp: {
    normalSysMax: 119,
    normalDiaMax: 79,
    elevatedSysMax: 129,
    stage1SysMax: 139,
    stage1DiaMax: 89,
    urgentSysMin: 180,
    urgentDiaMin: 120,
  },
  fbs: {
    normalMax: 99,
    prediabetesMax: 125,
    urgentMin: 250,
  },
  cbc: {
    hbMaleMin: 13.5,
    hbMaleMax: 17.5,
    hbFemaleMin: 12.0,
    hbFemaleMax: 15.5,
    hctMaleMin: 41,
    hctMaleMax: 53,
    hctFemaleMin: 36,
    hctFemaleMax: 46,
    wbcMin: 4.0,
    wbcMax: 11.0,
    plateletsMin: 150,
    plateletsMax: 450,
  },
  liver: {
    astMax: 40,
    altMax: 41,
  },
  kidney: {
    creatinineMaleMax: 1.3,
    creatinineFemaleMax: 1.1,
    bunMax: 20,
  },
  lipids: {
    cholesterolMax: 200,
    ldlMax: 130,
    hdlMinMale: 40,
    hdlMinFemale: 50,
    triglyceridesMax: 150,
  },
  audiometry: {
    normalMaxDb: 25,
    mildMaxDb: 40,
  },
  spirometry: {
    fvcMinPercent: 80,
    fev1MinPercent: 80,
    fev1FvcMinRatio: 70,
  },
};
