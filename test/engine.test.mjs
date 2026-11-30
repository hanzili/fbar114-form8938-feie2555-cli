import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { describe, it } from "node:test";
import { fileURLToPath } from "node:url";

import {
  FBAR_NON_WILLFUL_PENALTY_CENTS,
  FBAR_THRESHOLD_CENTS,
  FBAR_WILLFUL_MIN_PENALTY_CENTS,
  FEIE_2026_MAX_CENTS,
  FORM_8938_INITIAL_PENALTY_CENTS,
  FORM_8938_MAX_CONTINUATION_PENALTY_CENTS,
  HOUSING_BASE_2026_CENTS,
  HOUSING_STANDARD_CAP_2026_CENTS,
  TREASURY_FX_RATES,
  calculateFbarSummary,
  calculateFederalOrdinaryTaxCents,
  calculateFeieVsFtc,
  calculateForm8938Summary,
  calculatePptAndFeieCap,
  convertLocalToUsdCents,
  normalizeWorkspaceInput,
  runFullAnalysis,
} from "../src/engine.mjs";
import { FOREIGN_TAX_PRESETS, getPresetById } from "../src/presets.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const CLI_PATH = path.join(ROOT, "bin", "cli.mjs");

const baseProfile = {
  taxYear: 2026,
  taxpayerLabel: "Test Expat",
  filingStatus: "single",
  residencyStatus: "abroad",
  foreignEarnedIncomeUsd: 165000,
  usSourceIncomeUsd: 120000,
  foreignPassiveIncomeUsd: 5000,
  foreignTaxPaidGeneralUsd: 62500,
  foreignTaxPaidPassiveUsd: 750,
  priorYearFtcCarryoverGeneralUsd: 0,
  qualifyingChildrenCount: 0,
  actualHousingExpensesUsd: 52000,
  housingCityCode: "LONDON",
  qualifiesBonaFideResidence: false,
  previouslyClaimedFeie: false,
};

function runCli(args, options = {}) {
  return spawnSync(process.execPath, [CLI_PATH, ...args], {
    cwd: ROOT,
    encoding: "utf8",
    ...options,
  });
}

describe("Module 1: FinCEN Form 114 (FBAR) Engine", () => {
  it("1. exposes all 17 Treasury FX currencies and converts local balances to exact cents", () => {
    assert.equal(Object.keys(TREASURY_FX_RATES).length, 17);
    assert.equal(convertLocalToUsdCents(7980, TREASURY_FX_RATES.GBP.ratePerUsd), 1_000_000);
    assert.equal(convertLocalToUsdCents(9610, TREASURY_FX_RATES.EUR.ratePerUsd), 1_000_000);
    assert.equal(convertLocalToUsdCents(1_572_000, TREASURY_FX_RATES.JPY.ratePerUsd), 1_000_000);
    assert.equal(convertLocalToUsdCents(36725, TREASURY_FX_RATES.AED.ratePerUsd), 1_000_000);
    assert.equal(convertLocalToUsdCents(14380, TREASURY_FX_RATES.CAD.ratePerUsd), 1_000_000);
    assert.equal(convertLocalToUsdCents(14725000, TREASURY_FX_RATES.KRW.ratePerUsd), 1_000_000);
  });

  it("2. applies custom Treasury FX override per account when supplied", () => {
    const res = calculateFbarSummary([
      {
        id: "fx-1",
        institutionName: "Custom FX Bank",
        country: "UK",
        accountNumberMasked: "****1111",
        accountType: "bank",
        ownershipType: "sole",
        currency: "GBP",
        peakBalanceLocal: 10000,
        yearEndBalanceLocal: 8000,
        customFxRatePerUsd: 0.8,
      },
    ]);
    assert.equal(res.accounts[0].isCustomFx, true);
    assert.equal(res.aggregatePeakUsdCents, 1_250_000);
    assert.equal(res.aggregateYearEndUsdCents, 1_000_000);
  });

  it("3. enforces strict > $10,000.00 FBAR trigger ($10,000.00 NO vs $10,000.01 YES)", () => {
    const exact10k = [
      {
        id: "b1",
        institutionName: "Edge Bank",
        country: "UK",
        accountNumberMasked: "****0001",
        accountType: "bank",
        ownershipType: "sole",
        currency: "USD",
        peakBalanceLocal: 10000,
        yearEndBalanceLocal: 5000,
      },
    ];
    const eqRes = calculateFbarSummary(exact10k);
    assert.equal(eqRes.aggregatePeakUsdCents, FBAR_THRESHOLD_CENTS);
    assert.equal(eqRes.requiresFbarFiling, false);
    assert.equal(eqRes.nonWillfulPenaltyPerFormCents, 0);
    assert.equal(eqRes.willfulPenaltyMaxCents, 0);

    const overRes = calculateFbarSummary([{ ...exact10k[0], peakBalanceLocal: 10000.01 }]);
    assert.equal(overRes.requiresFbarFiling, true);
    assert.equal(overRes.distanceFromThresholdCents, 1);
    assert.equal(overRes.nonWillfulPenaltyPerFormCents, FBAR_NON_WILLFUL_PENALTY_CENTS);
  });

  it("4. catches mid-year bank transfer peak-aggregation trap ($6K -> $6K = $12K FBAR)", () => {
    const res = calculateFbarSummary([
      {
        id: "tr-a",
        institutionName: "Foreign Bank A",
        country: "Germany",
        accountNumberMasked: "****0101",
        accountType: "bank",
        ownershipType: "sole",
        currency: "USD",
        peakBalanceLocal: 6000,
        yearEndBalanceLocal: 0,
      },
      {
        id: "tr-b",
        institutionName: "Foreign Bank B",
        country: "France",
        accountNumberMasked: "****0202",
        accountType: "bank",
        ownershipType: "sole",
        currency: "USD",
        peakBalanceLocal: 6000,
        yearEndBalanceLocal: 6000,
      },
    ]);
    assert.equal(res.aggregatePeakUsdCents, 1_200_000);
    assert.equal(res.aggregateYearEndUsdCents, 600_000);
    assert.equal(res.requiresFbarFiling, true);
  });

  it("5. counts 100% of joint accounts toward FBAR (never 50/50 split)", () => {
    const res = calculateFbarSummary([
      {
        id: "j1",
        institutionName: "Joint Euro Bank",
        country: "France",
        accountNumberMasked: "****2222",
        accountType: "bank",
        ownershipType: "joint",
        currency: "USD",
        peakBalanceLocal: 16000,
        yearEndBalanceLocal: 12000,
      },
    ]);
    assert.equal(res.aggregatePeakUsdCents, 1_600_000);
    assert.equal(res.requiresFbarFiling, true);
    assert.equal(res.jointAccountCount, 1);
  });

  it("6. includes signature-authority-only accounts in FBAR but excludes them from Form 8938", () => {
    const sigOnly = [
      {
        id: "s1",
        institutionName: "Corporate Operating UK",
        country: "UK",
        accountNumberMasked: "****3333",
        accountType: "bank",
        ownershipType: "signature_only",
        currency: "USD",
        peakBalanceLocal: 250000,
        yearEndBalanceLocal: 200000,
      },
    ];
    const fbar = calculateFbarSummary(sigOnly);
    const fatca = calculateForm8938Summary(sigOnly, {
      residencyStatus: "us",
      filingStatus: "single",
    });

    assert.equal(fbar.requiresFbarFiling, true);
    assert.equal(fbar.signatureOnlyAccountCount, 1);
    assert.equal(fbar.aggregatePeakUsdCents, 25_000_000);
    assert.equal(fatca.aggregatePeakUsdCents, 0);
    assert.equal(fatca.aggregateYearEndUsdCents, 0);
    assert.equal(fatca.requiresForm8938Filing, false);
    assert.equal(fatca.excludedSignatureCount, 1);
  });

  it("7. excludes direct foreign stock outside an account from FBAR while including it on Form 8938", () => {
    const directStock = [
      {
        id: "d1",
        institutionName: "Berlin GmbH Cap Table Shares",
        country: "Germany",
        accountNumberMasked: "CERT-1",
        accountType: "direct_foreign_stock",
        ownershipType: "sole",
        currency: "USD",
        peakBalanceLocal: 90000,
        yearEndBalanceLocal: 85000,
      },
    ];
    const fbar = calculateFbarSummary(directStock);
    const fatca = calculateForm8938Summary(directStock, {
      residencyStatus: "us",
      filingStatus: "single",
    });

    assert.equal(fbar.fbarAccountCount, 0);
    assert.equal(fbar.requiresFbarFiling, false);
    assert.equal(fatca.reportableAssetCount, 1);
    assert.equal(fatca.directForeignStockCount, 1);
    assert.equal(fatca.requiresForm8938Filing, true);
    assert.equal(fatca.failureToFileInitialPenaltyCents, FORM_8938_INITIAL_PENALTY_CENTS);
    assert.equal(
      fatca.failureToFileMaxContinuationPenaltyCents,
      FORM_8938_MAX_CONTINUATION_PENALTY_CENTS
    );
  });

  it("8. triggers FinCEN Box 14a special reporting rule at >= 25 reportable accounts", () => {
    const preset26 = getPresetById("cpa-25-plus-accounts");
    const fbar = calculateFbarSummary(preset26.accounts);
    assert.equal(fbar.fbarAccountCount, 26);
    assert.equal(fbar.triggers25AccountRule, true);
    assert.equal(fbar.requiresFbarFiling, true);

    const fbar24 = calculateFbarSummary(preset26.accounts.slice(0, 24));
    assert.equal(fbar24.fbarAccountCount, 24);
    assert.equal(fbar24.triggers25AccountRule, false);
  });

  it("9. computes Bittner $16,536 non-willful & willful penalty max($165,353, 50% peak)", () => {
    const smallAcct = [
      {
        id: "w1",
        institutionName: "Small Account",
        country: "UK",
        accountNumberMasked: "****1",
        accountType: "bank",
        ownershipType: "sole",
        currency: "USD",
        peakBalanceLocal: 20000,
        yearEndBalanceLocal: 20000,
      },
    ];
    const smallRes = calculateFbarSummary(smallAcct);
    assert.equal(smallRes.nonWillfulPenaltyPerFormCents, 1_653_600);
    assert.equal(smallRes.willfulPenaltyMaxCents, FBAR_WILLFUL_MIN_PENALTY_CENTS);

    const bigRes = calculateFbarSummary([{ ...smallAcct[0], peakBalanceLocal: 500000 }]);
    assert.equal(bigRes.willfulPenaltyMaxCents, 25_000_000);
  });
});

describe("Module 2: IRS Form 8938 (FATCA) 4-Tier Matrix", () => {
  const makeAcct = (peak, ye) => [
    {
      id: "t1",
      institutionName: "Foreign Bank",
      country: "Canada",
      accountNumberMasked: "****1",
      accountType: "bank",
      ownershipType: "sole",
      currency: "USD",
      peakBalanceLocal: peak,
      yearEndBalanceLocal: ye,
    },
  ];

  it("10. enforces Tier 1: Living in US Single/MFS/HOH ($50K year-end / $75K peak)", () => {
    assert.equal(
      calculateForm8938Summary(makeAcct(75000, 50000), {
        residencyStatus: "us",
        filingStatus: "single",
      }).requiresForm8938Filing,
      false
    );
    assert.equal(
      calculateForm8938Summary(makeAcct(75001, 20000), {
        residencyStatus: "us",
        filingStatus: "hoh",
      }).requiresForm8938Filing,
      true
    );
    assert.equal(
      calculateForm8938Summary(makeAcct(51000, 50001), {
        residencyStatus: "us",
        filingStatus: "mfs",
      }).requiresForm8938Filing,
      true
    );
  });

  it("11. enforces Tier 2: Living in US MFJ ($100K year-end / $150K peak)", () => {
    assert.equal(
      calculateForm8938Summary(makeAcct(150000, 100000), {
        residencyStatus: "us",
        filingStatus: "mfj",
      }).requiresForm8938Filing,
      false
    );
    assert.equal(
      calculateForm8938Summary(makeAcct(150001, 80000), {
        residencyStatus: "us",
        filingStatus: "mfj",
      }).requiresForm8938Filing,
      true
    );
    assert.equal(
      calculateForm8938Summary(makeAcct(105000, 100001), {
        residencyStatus: "us",
        filingStatus: "mfj",
      }).requiresForm8938Filing,
      true
    );
  });

  it("12. enforces Tier 3: Living Abroad Single/MFS/HOH ($200K year-end / $300K peak)", () => {
    assert.equal(
      calculateForm8938Summary(makeAcct(300000, 200000), {
        residencyStatus: "abroad",
        filingStatus: "single",
      }).requiresForm8938Filing,
      false
    );
    assert.equal(
      calculateForm8938Summary(makeAcct(250000, 200001), {
        residencyStatus: "abroad",
        filingStatus: "single",
      }).requiresForm8938Filing,
      true
    );
    assert.equal(
      calculateForm8938Summary(makeAcct(300001, 120000), {
        residencyStatus: "abroad",
        filingStatus: "single",
      }).requiresForm8938Filing,
      true
    );
  });

  it("13. enforces Tier 4: Living Abroad MFJ ($400K year-end / $600K peak)", () => {
    assert.equal(
      calculateForm8938Summary(makeAcct(600000, 400000), {
        residencyStatus: "abroad",
        filingStatus: "mfj",
      }).requiresForm8938Filing,
      false
    );
    assert.equal(
      calculateForm8938Summary(makeAcct(600001, 200000), {
        residencyStatus: "abroad",
        filingStatus: "mfj",
      }).requiresForm8938Filing,
      true
    );
    assert.equal(
      calculateForm8938Summary(makeAcct(450000, 400001), {
        residencyStatus: "abroad",
        filingStatus: "mfj",
      }).requiresForm8938Filing,
      true
    );
  });
});

describe("Module 3: 2026 Form 2555 330-Day PPT Optimizer & Foreign Housing Exclusion", () => {
  it("14. strictly disqualifies arrival & departure travel days per IRS Pub. 54", () => {
    const trips = [
      { id: "tr1", label: "1-day touch", departureToUsDate: "2026-05-10", returnAbroadDate: "2026-05-10" },
      { id: "tr2", label: "5-day span", departureToUsDate: "2026-06-01", returnAbroadDate: "2026-06-05" },
    ];
    const ppt = calculatePptAndFeieCap(trips, baseProfile);
    assert.equal(ppt.calendarYearDisqualifiedDays, 6);
    assert.equal(ppt.calendarYearFullForeignDays, 359);
    assert.equal(ppt.passesCalendarYearPpt, true);
    assert.equal(ppt.proratedFeieCapCents, FEIE_2026_MAX_CENTS);
  });

  it("15. honors <24h international airspace transit exception (0 days disqualified)", () => {
    const trips = [
      {
        id: "tr-air",
        label: "Miami Airport Transit (<24h)",
        departureToUsDate: "2026-08-14",
        returnAbroadDate: "2026-08-14",
        isAirspaceTransitOnly: true,
      },
    ];
    const ppt = calculatePptAndFeieCap(trips, baseProfile);
    assert.equal(ppt.calendarYearDisqualifiedDays, 0);
    assert.equal(ppt.calendarYearFullForeignDays, 365);
  });

  it("16. slides 365-day window backward to rescue partial-year expat & maximize prorated $132,900 cap", () => {
    const trips = [
      {
        id: "move-abroad",
        label: "In US before moving abroad Feb 20",
        departureToUsDate: "2026-01-01",
        returnAbroadDate: "2026-02-19",
      },
    ];
    const ppt = calculatePptAndFeieCap(trips, baseProfile);
    assert.equal(ppt.calendarYearFullForeignDays, 315);
    assert.equal(ppt.passesCalendarYearPpt, false);
    assert.equal(ppt.qualifiesForFeie, true);
    assert.equal(ppt.qualificationBasis, "PPT_330_SLIDING");
    assert.equal(ppt.optimalWindow.passesPpt, true);
    assert.equal(ppt.optimalWindow.startDate, "2026-01-16");
    assert.equal(ppt.optimalWindow.endDate, "2027-01-15");
    assert.equal(ppt.effectiveQualifyingDaysIn2026, 350);
    assert.equal(ppt.proratedFeieCapCents, Math.round((FEIE_2026_MAX_CENTS * 350) / 365));
  });

  it("17. computes 2026 Foreign Housing Exclusion for standard 30% cap, London cap & custom city override", () => {
    const stdPpt = calculatePptAndFeieCap([], {
      ...baseProfile,
      housingCityCode: "STANDARD",
      actualHousingExpensesUsd: 55000,
    });
    assert.equal(stdPpt.proratedHousingBaseCents, HOUSING_BASE_2026_CENTS);
    assert.equal(stdPpt.proratedHousingCapCents, HOUSING_STANDARD_CAP_2026_CENTS);
    assert.equal(
      stdPpt.eligibleHousingExclusionCents,
      HOUSING_STANDARD_CAP_2026_CENTS - HOUSING_BASE_2026_CENTS
    );

    const londonPpt = calculatePptAndFeieCap([], {
      ...baseProfile,
      housingCityCode: "LONDON",
      actualHousingExpensesUsd: 52000,
    });
    assert.equal(londonPpt.eligibleHousingExclusionCents, 5_200_000 - HOUSING_BASE_2026_CENTS);

    const customPpt = calculatePptAndFeieCap([], {
      ...baseProfile,
      housingCityCode: "CUSTOM",
      customHousingCapUsd: 65000,
      actualHousingExpensesUsd: 70000,
    });
    assert.equal(customPpt.proratedHousingCapCents, 6_500_000);
    assert.equal(customPpt.eligibleHousingExclusionCents, 6_500_000 - HOUSING_BASE_2026_CENTS);
  });

  it("18. grants full-year FEIE cap under Bona Fide Residence test when living abroad", () => {
    const trips = [
      { id: "long-us", label: "60-day US sabbatical", departureToUsDate: "2026-04-01", returnAbroadDate: "2026-05-30" },
    ];
    const ppt = calculatePptAndFeieCap(trips, {
      ...baseProfile,
      qualifiesBonaFideResidence: true,
    });
    assert.equal(ppt.qualificationBasis, "BONA_FIDE_RESIDENCE");
    assert.equal(ppt.qualifiesForFeie, true);
    assert.equal(ppt.effectiveQualifyingDaysIn2026, 365);
    assert.equal(ppt.proratedFeieCapCents, FEIE_2026_MAX_CENTS);
  });

  it("19. returns NOT_QUALIFIED with $0 FEIE & $0 Housing Exclusion when residencyStatus is us", () => {
    const ppt = calculatePptAndFeieCap([], {
      ...baseProfile,
      residencyStatus: "us",
      qualifiesBonaFideResidence: false,
    });
    assert.equal(ppt.qualificationBasis, "NOT_QUALIFIED");
    assert.equal(ppt.qualifiesForFeie, false);
    assert.equal(ppt.proratedFeieCapCents, 0);
    assert.equal(ppt.eligibleHousingExclusionCents, 0);
  });
});

describe("Module 4: IRC §911(f) FEIE Stacking vs. Form 1116 FTC Optimizer", () => {
  it("20. applies IRC §911(f) FEIE Stacking Rule so remaining income is taxed at top brackets", () => {
    const p = {
      ...baseProfile,
      foreignEarnedIncomeUsd: 132900,
      usSourceIncomeUsd: 50000,
      foreignPassiveIncomeUsd: 0,
      foreignTaxPaidGeneralUsd: 0,
      foreignTaxPaidPassiveUsd: 0,
      actualHousingExpensesUsd: 0,
    };
    const ppt = calculatePptAndFeieCap([], p);
    const res = calculateFeieVsFtc(p, ppt);

    const expectedStacked =
      calculateFederalOrdinaryTaxCents(3_390_000 + 13_290_000, "single") -
      calculateFederalOrdinaryTaxCents(13_290_000, "single");
    const expectedNaive = calculateFederalOrdinaryTaxCents(3_390_000, "single");

    assert.equal(res.feieStackedTaxBeforePartialFtcCents, expectedStacked);
    assert.equal(res.feieNaiveNoStackingTaxCents, expectedNaive);
    assert.equal(res.feieStackingSurtaxCents, expectedStacked - expectedNaive);
    assert.ok(res.feieStackingSurtaxCents > 400_000);
  });

  it("21. enforces strict IRC §904 basket separation (excess General tax never offsets Passive US tax)", () => {
    const p = {
      ...baseProfile,
      foreignEarnedIncomeUsd: 100000,
      usSourceIncomeUsd: 0,
      foreignPassiveIncomeUsd: 50000,
      foreignTaxPaidGeneralUsd: 45000,
      foreignTaxPaidPassiveUsd: 0,
      actualHousingExpensesUsd: 0,
    };
    const ppt = calculatePptAndFeieCap([], p);
    const res = calculateFeieVsFtc(p, ppt);

    assert.equal(res.ftcPassiveAllowedCents, 0);
    assert.ok(res.ftcGeneralExcessCarryforwardCents > 0);
    assert.equal(res.ftcUsTaxBeforeCtcCents, res.preCreditUsTaxCents - res.ftcGeneralAllowedCents);
    assert.ok(res.ftcUsTaxBeforeCtcCents > 700_000);
  });

  it("22. applies prior-year General FTC carryforward and rolls excess forward for 10 years", () => {
    const p = {
      ...baseProfile,
      foreignEarnedIncomeUsd: 160000,
      usSourceIncomeUsd: 0,
      foreignPassiveIncomeUsd: 0,
      foreignTaxPaidGeneralUsd: 25000,
      priorYearFtcCarryoverGeneralUsd: 15000,
      foreignTaxPaidPassiveUsd: 0,
      actualHousingExpensesUsd: 0,
    };
    const ppt = calculatePptAndFeieCap([], p);
    const res = calculateFeieVsFtc(p, ppt);

    assert.equal(res.ftcGeneralAllowedCents, res.preCreditUsTaxCents);
    assert.equal(res.ftcNetUsTaxOrRefundCents, 0);
    assert.equal(
      res.ftcGeneralExcessCarryforwardCents,
      4_000_000 - res.preCreditUsTaxCents
    );
  });

  it("23. preserves refundable ACTC ($1,700/child) under Form 1116 FTC while barring it under FEIE", () => {
    const p = {
      ...baseProfile,
      filingStatus: "mfj",
      foreignEarnedIncomeUsd: 120000,
      usSourceIncomeUsd: 0,
      foreignPassiveIncomeUsd: 0,
      foreignTaxPaidGeneralUsd: 35000,
      foreignTaxPaidPassiveUsd: 0,
      qualifyingChildrenCount: 2,
      actualHousingExpensesUsd: 0,
    };
    const ppt = calculatePptAndFeieCap([], p);
    const res = calculateFeieVsFtc(p, ppt);

    assert.equal(res.feieNetUsTaxCents, 0);
    assert.equal(res.feieActcAllowedCents, 0);
    assert.equal(res.ftcNetUsTaxOrRefundCents, -340_000);
    assert.equal(res.recommendedStrategy, "FTC");
    assert.equal(res.annualSavingsCents, 340_000);
  });

  it("24. flags IRC §911(e)(2) 5-year FEIE revocation lock-in warning when switching to FTC", () => {
    const p = { ...baseProfile, previouslyClaimedFeie: true };
    const ppt = calculatePptAndFeieCap([], p);
    const res = calculateFeieVsFtc(p, ppt);

    assert.equal(res.recommendedStrategy, "FTC");
    assert.equal(res.revocationLockWarning, true);
  });
});

describe("Built-In Synthetic Presets & End-to-End Engine", () => {
  it("25. verifies London/Europe Expat preset ($164,820 FBAR, 336 foreign days, FTC wins by $4,505.10)", () => {
    const out = runFullAnalysis(getPresetById("london-europe-expat"));
    assert.equal(out.fbar.fbarAccountCount, 5);
    assert.equal(out.fbar.aggregatePeakUsdCents, 16_482_000);
    assert.equal(out.fbar.requiresFbarFiling, true);
    assert.equal(out.form8938.requiresForm8938Filing, false);
    assert.equal(out.ppt.calendarYearFullForeignDays, 336);
    assert.equal(out.ppt.passesCalendarYearPpt, true);
    assert.equal(out.feieVsFtc.recommendedStrategy, "FTC");
    assert.ok(out.feieVsFtc.annualSavingsCents >= 420_000);
  });

  it("26. verifies Dubai 0%-Tax Nomad preset (FEIE + Housing beats FTC by >$25,000)", () => {
    const out = runFullAnalysis(getPresetById("dubai-zero-tax-nomad"));
    assert.equal(out.fbar.requiresFbarFiling, true);
    assert.equal(out.form8938.requiresForm8938Filing, false);
    assert.equal(out.ppt.calendarYearFullForeignDays, 344);
    assert.equal(out.feieVsFtc.recommendedStrategy, "FEIE");
    assert.ok(out.feieVsFtc.annualSavingsCents > 2_500_000);
  });

  it("27. verifies US Resident ($50K FATCA) preset triggers FBAR + Form 8938 and routes direct stock", () => {
    const out = runFullAnalysis(getPresetById("us-resident-fatca-50k"));
    assert.equal(out.fbar.requiresFbarFiling, true);
    assert.equal(out.fbar.fbarAccountCount, 3);
    assert.equal(out.form8938.requiresForm8938Filing, true);
    assert.equal(out.form8938.reportableAssetCount, 4);
    assert.equal(out.form8938.directForeignStockCount, 1);
    assert.equal(out.ppt.qualifiesForFeie, false);
  });

  it("28. verifies CPA 25+ Account preset triggers Box 14a, excludes 3 signature accounts from 8938, and uses BFR", () => {
    const out = runFullAnalysis(getPresetById("cpa-25-plus-accounts"));
    assert.equal(out.fbar.fbarAccountCount, 26);
    assert.equal(out.fbar.triggers25AccountRule, true);
    assert.equal(out.fbar.signatureOnlyAccountCount, 3);
    assert.equal(out.form8938.excludedSignatureCount, 3);
    assert.equal(out.form8938.reportableAssetCount, 23);
    assert.equal(out.form8938.requiresForm8938Filing, true);
    assert.equal(out.ppt.qualificationBasis, "BONA_FIDE_RESIDENCE");
    assert.equal(FOREIGN_TAX_PRESETS.length, 4);
  });

  it("29. rejects invalid filingStatus or accountType during input normalization", () => {
    assert.throws(
      () => normalizeWorkspaceInput({ profile: { filingStatus: "invalid" }, accounts: [], trips: [] }),
      /Invalid filingStatus/
    );
    assert.throws(
      () =>
        normalizeWorkspaceInput({
          profile: {},
          accounts: [{ accountType: "gold_bars" }],
          trips: [],
        }),
      /Invalid accountType/
    );
  });
});

describe("CLI Integration Tests (bin/cli.mjs)", () => {
  it("30. prints usage and disclaimer with --help and version with --version", () => {
    const help = runCli(["--help"]);
    assert.equal(help.status, 0);
    assert.match(help.stdout, /FinCEN Form 114/);
    assert.match(help.stdout, /https:\/\/fbar8938\.hanzilla\.co/);
    assert.match(help.stdout, /NOT CPA, tax, or legal advice/i);

    const ver = runCli(["--version"]);
    assert.equal(ver.status, 0);
    assert.equal(ver.stdout.trim(), "1.0.0");
  });

  it("31. runs --demo in Markdown, --json, and --csv modes cleanly", () => {
    const md = runCli(["--demo"]);
    assert.equal(md.status, 0);
    assert.match(md.stdout, /\$164,820\.00/);
    assert.match(md.stdout, /FORM 1116 FTC WINS/);

    const js = runCli(["--demo", "--json"]);
    assert.equal(js.status, 0);
    const parsed = JSON.parse(js.stdout);
    assert.equal(parsed.fbar.aggregatePeakUsdCents, 16_482_000);
    assert.equal(parsed.ppt.calendarYearFullForeignDays, 336);
    assert.equal(parsed.feieVsFtc.recommendedStrategy, "FTC");

    const csv = runCli(["--demo", "--csv"]);
    assert.equal(csv.status, 0);
    assert.match(csv.stdout, /^section,metric,value\n/);
    assert.match(csv.stdout, /fbar,aggregate_peak_usd,164820\.00/);
  });

  it("32. runs --input <file.json> against samples/ and supports stdin '-'", () => {
    const res = runCli(["--input", "samples/dubai-zero-tax-nomad.json", "--json"]);
    assert.equal(res.status, 0);
    const parsed = JSON.parse(res.stdout);
    assert.equal(parsed.feieVsFtc.recommendedStrategy, "FEIE");
    assert.equal(parsed.ppt.calendarYearFullForeignDays, 344);

    const sampleJson = fs.readFileSync(path.join(ROOT, "samples/us-resident-fatca-50k.json"), "utf8");
    const stdinRes = runCli(["--input", "-", "--json"], { input: sampleJson });
    assert.equal(stdinRes.status, 0);
    const stdinParsed = JSON.parse(stdinRes.stdout);
    assert.equal(stdinParsed.form8938.requiresForm8938Filing, true);
    assert.equal(stdinParsed.fbar.fbarAccountCount, 3);
  });

  it("33. supports module subcommands (fbar, fatca, ppt, feie-ftc) with CSV & JSON output", () => {
    const fbarCsv = runCli(["fbar", "--input", "samples/cpa-25-plus-accounts.json", "--csv"]);
    assert.equal(fbarCsv.status, 0);
    const lines = fbarCsv.stdout.trim().split("\n");
    assert.equal(lines.length, 27); // 1 header + 26 accounts

    const fatcaJson = runCli(["fatca", "--preset", "us-resident-fatca-50k", "--json"]);
    assert.equal(fatcaJson.status, 0);
    assert.equal(JSON.parse(fatcaJson.stdout).form8938.activeTier.id, "us_single");

    const pptCsv = runCli(["ppt", "--preset", "london-europe-expat", "--csv"]);
    assert.equal(pptCsv.status, 0);
    assert.match(pptCsv.stdout, /Spring NYC Client Summit/);

    const feieCsv = runCli(["feie-ftc", "--preset", "dubai-zero-tax-nomad", "--csv"]);
    assert.equal(feieCsv.status, 0);
    assert.match(feieCsv.stdout, /recommended_strategy,FEIE,FEIE/);
  });

  it("34. applies CLI overrides (--residency, --filing-status, --housing-city, --custom-housing-cap)", () => {
    const res = runCli([
      "--input",
      "samples/london-europe-expat.json",
      "--residency",
      "us",
      "--filing-status",
      "single",
      "--json",
    ]);
    assert.equal(res.status, 0);
    const parsed = JSON.parse(res.stdout);
    assert.equal(parsed.form8938.activeTier.id, "us_single");
    assert.equal(parsed.form8938.requiresForm8938Filing, true);

    const hRes = runCli([
      "ppt",
      "--preset",
      "london-europe-expat",
      "--housing-city",
      "CUSTOM",
      "--custom-housing-cap",
      "45000",
      "--json",
    ]);
    assert.equal(hRes.status, 0);
    assert.equal(JSON.parse(hRes.stdout).ppt.proratedHousingCapCents, 4_500_000);
  });

  it("35. writes output to disk with -o and enforces exit code 2 CI guardrails", () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "fbar8938-cli-test-"));
    const outPath = path.join(tmpDir, "report.json");
    try {
      const writeRes = runCli(["--demo", "--json", "-o", outPath]);
      assert.equal(writeRes.status, 0);
      assert.equal(JSON.parse(fs.readFileSync(outPath, "utf8")).fbar.requiresFbarFiling, true);
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }

    const failFbar = runCli(["--demo", "--fail-on-fbar"]);
    assert.equal(failFbar.status, 2);

    const pass8938 = runCli(["--demo", "--fail-on-8938"]);
    assert.equal(pass8938.status, 0);

    const fail8938 = runCli(["--preset", "us-resident-fatca-50k", "--fail-on-8938"]);
    assert.equal(fail8938.status, 2);

    const failPpt = runCli(["--preset", "us-resident-fatca-50k", "--fail-on-ppt-miss"]);
    assert.equal(failPpt.status, 2);
  });

  it("36. exits non-zero on missing input file or invalid arguments", () => {
    const missing = runCli(["--input", "samples/does-not-exist.json"]);
    assert.equal(missing.status, 1);
    assert.match(missing.stderr, /Input file not found/);

    const badFmt = runCli(["--demo", "--format", "xml"]);
    assert.equal(badFmt.status, 1);
    assert.match(badFmt.stderr, /Unsupported --format/);
  });
});
