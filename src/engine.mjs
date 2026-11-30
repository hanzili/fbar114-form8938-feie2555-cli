// ============================================================================
// 2026 STATUTORY CONSTANTS (EXACT INTEGER CENTS)
// Mirrors ForeignTaxSheet (https://fbar8938.hanzilla.co) foreignTaxEngine.ts
// ============================================================================

export const FBAR_THRESHOLD_CENTS = 1_000_000; // $10,000.00 aggregate peak > $10,000 triggers FinCEN 114
export const FBAR_25_ACCOUNT_THRESHOLD = 25; // FinCEN Box 14a special reporting rule
export const FBAR_NON_WILLFUL_PENALTY_CENTS = 1_653_600; // $16,536 per form (Bittner Supreme Court rule, inflation-adjusted)
export const FBAR_WILLFUL_MIN_PENALTY_CENTS = 16_535_300; // $165,353 statutory floor or 50% of balance

export const FORM_8938_INITIAL_PENALTY_CENTS = 1_000_000; // $10,000 initial failure-to-file
export const FORM_8938_MAX_CONTINUATION_PENALTY_CENTS = 5_000_000; // up to $50,000 additional continuation penalty

export const FEIE_2026_MAX_CENTS = 13_290_000; // $132,900 for Tax Year 2026 (Rev. Proc. 2025-32)
export const HOUSING_BASE_2026_CENTS = 2_126_400; // 16% of $132,900 = $21,264.00
export const HOUSING_STANDARD_CAP_2026_CENTS = 3_987_000; // 30% of $132,900 = $39,870.00

export const CTC_PER_CHILD_CENTS = 200_000; // $2,000 Child Tax Credit
export const ACTC_REFUNDABLE_PER_CHILD_CENTS = 170_000; // $1,700 refundable Additional Child Tax Credit (disallowed if FEIE claimed)

export const TREASURY_FX_RATES = {
  USD: { code: "USD", name: "US Dollar", ratePerUsd: 1.0 },
  EUR: { code: "EUR", name: "Euro", ratePerUsd: 0.961 },
  GBP: { code: "GBP", name: "British Pound", ratePerUsd: 0.798 },
  CAD: { code: "CAD", name: "Canadian Dollar", ratePerUsd: 1.438 },
  AUD: { code: "AUD", name: "Australian Dollar", ratePerUsd: 1.609 },
  JPY: { code: "JPY", name: "Japanese Yen", ratePerUsd: 157.2 },
  CHF: { code: "CHF", name: "Swiss Franc", ratePerUsd: 0.904 },
  SGD: { code: "SGD", name: "Singapore Dollar", ratePerUsd: 1.361 },
  HKD: { code: "HKD", name: "Hong Kong Dollar", ratePerUsd: 7.768 },
  CNY: { code: "CNY", name: "Chinese Yuan Renminbi", ratePerUsd: 7.299 },
  MXN: { code: "MXN", name: "Mexican Peso", ratePerUsd: 20.68 },
  INR: { code: "INR", name: "Indian Rupee", ratePerUsd: 85.62 },
  BRL: { code: "BRL", name: "Brazilian Real", ratePerUsd: 6.185 },
  KRW: { code: "KRW", name: "South Korean Won", ratePerUsd: 1472.5 },
  NZD: { code: "NZD", name: "New Zealand Dollar", ratePerUsd: 1.778 },
  AED: { code: "AED", name: "UAE Dirham", ratePerUsd: 3.6725 },
  THB: { code: "THB", name: "Thai Baht", ratePerUsd: 34.26 },
};

export const HIGH_COST_HOUSING_CITIES = [
  { code: "STANDARD", label: "Standard (Non-High-Cost Location · 30% Cap)", capUsd: 39870 },
  { code: "LONDON", label: "London, United Kingdom", capUsd: 86600 },
  { code: "HONG_KONG", label: "Hong Kong", capUsd: 114300 },
  { code: "GENEVA", label: "Geneva, Switzerland", capUsd: 99700 },
  { code: "SINGAPORE", label: "Singapore", capUsd: 97000 },
  { code: "TOKYO", label: "Tokyo, Japan", capUsd: 87500 },
  { code: "PARIS", label: "Paris, France", capUsd: 72400 },
  { code: "ZURICH", label: "Zurich, Switzerland", capUsd: 71384 },
  { code: "DUBAI", label: "Dubai, United Arab Emirates", capUsd: 57174 },
  { code: "SYDNEY", label: "Sydney, Australia", capUsd: 55600 },
  { code: "TORONTO", label: "Toronto, Canada", capUsd: 51900 },
  { code: "CUSTOM", label: "Custom IRS Notice City Override", capUsd: 39870 },
];

export const FORM_8938_TIERS = [
  {
    id: "us_single",
    label: "Living in US — Single / MFS / HOH",
    residencyStatus: "us",
    filingStatusGroup: "single_mfs_hoh",
    yearEndThresholdCents: 5_000_000, // $50,000
    peakThresholdCents: 7_500_000, // $75,000
  },
  {
    id: "us_mfj",
    label: "Living in US — Married Filing Jointly (MFJ)",
    residencyStatus: "us",
    filingStatusGroup: "mfj",
    yearEndThresholdCents: 10_000_000, // $100,000
    peakThresholdCents: 15_000_000, // $150,000
  },
  {
    id: "abroad_single",
    label: "Living Abroad — Single / MFS / HOH",
    residencyStatus: "abroad",
    filingStatusGroup: "single_mfs_hoh",
    yearEndThresholdCents: 20_000_000, // $200,000
    peakThresholdCents: 30_000_000, // $300,000
  },
  {
    id: "abroad_mfj",
    label: "Living Abroad — Married Filing Jointly (MFJ)",
    residencyStatus: "abroad",
    filingStatusGroup: "mfj",
    yearEndThresholdCents: 40_000_000, // $400,000
    peakThresholdCents: 60_000_000, // $600,000
  },
];

// 2026 Federal Standard Deduction (exact cents)
export const STANDARD_DEDUCTION_2026_CENTS = {
  single: 1_610_000, // $16,100
  mfs: 1_610_000, // $16,100
  hoh: 2_415_000, // $24,150
  mfj: 3_220_000, // $32,200
};

// 2026 Federal Ordinary Income Tax Brackets (inflation-adjusted)
export const FEDERAL_BRACKETS_2026 = {
  single: [
    { upToCents: 1_215_000, rate: 0.1 },
    { upToCents: 4_940_000, rate: 0.12 },
    { upToCents: 10_570_000, rate: 0.22 },
    { upToCents: 20_177_500, rate: 0.24 },
    { upToCents: 25_622_500, rate: 0.32 },
    { upToCents: 64_060_000, rate: 0.35 },
    { upToCents: Number.POSITIVE_INFINITY, rate: 0.37 },
  ],
  mfs: [
    { upToCents: 1_215_000, rate: 0.1 },
    { upToCents: 4_940_000, rate: 0.12 },
    { upToCents: 10_570_000, rate: 0.22 },
    { upToCents: 20_177_500, rate: 0.24 },
    { upToCents: 25_622_500, rate: 0.32 },
    { upToCents: 38_435_000, rate: 0.35 },
    { upToCents: Number.POSITIVE_INFINITY, rate: 0.37 },
  ],
  hoh: [
    { upToCents: 1_735_000, rate: 0.1 },
    { upToCents: 6_615_000, rate: 0.12 },
    { upToCents: 10_570_000, rate: 0.22 },
    { upToCents: 20_175_000, rate: 0.24 },
    { upToCents: 25_620_000, rate: 0.32 },
    { upToCents: 64_060_000, rate: 0.35 },
    { upToCents: Number.POSITIVE_INFINITY, rate: 0.37 },
  ],
  mfj: [
    { upToCents: 2_430_000, rate: 0.1 },
    { upToCents: 9_880_000, rate: 0.12 },
    { upToCents: 21_140_000, rate: 0.22 },
    { upToCents: 40_355_000, rate: 0.24 },
    { upToCents: 51_245_000, rate: 0.32 },
    { upToCents: 76_870_000, rate: 0.35 },
    { upToCents: Number.POSITIVE_INFINITY, rate: 0.37 },
  ],
};

// ============================================================================
// FORMATTING & MATH UTILITIES
// ============================================================================

export function dollarsToCents(usd) {
  if (!Number.isFinite(usd)) return 0;
  return Math.round(usd * 100);
}

export function formatUsd(cents, showDecimals = false) {
  const neg = cents < 0;
  const absDollars = Math.abs(cents) / 100;
  const formatted = absDollars.toLocaleString("en-US", {
    minimumFractionDigits: showDecimals ? 2 : 0,
    maximumFractionDigits: showDecimals ? 2 : 0,
  });
  return `${neg ? "-" : ""}$${formatted}`;
}

export function formatUsdExact(cents) {
  return formatUsd(cents, true);
}

export function formatLocalCurrency(amount, currency) {
  const safe = Number.isFinite(amount) ? amount : 0;
  const decimals = currency === "JPY" || currency === "KRW" ? 0 : 2;
  return `${currency} ${safe.toLocaleString("en-US", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })}`;
}

export function convertLocalToUsdCents(localAmount, ratePerUsd) {
  if (
    !Number.isFinite(localAmount) ||
    localAmount <= 0 ||
    !Number.isFinite(ratePerUsd) ||
    ratePerUsd <= 0
  ) {
    return 0;
  }
  return Math.round((localAmount / ratePerUsd) * 100);
}

export function calculateFederalOrdinaryTaxCents(taxableIncomeCents, filingStatus) {
  if (!Number.isFinite(taxableIncomeCents) || taxableIncomeCents <= 0) return 0;
  const brackets = FEDERAL_BRACKETS_2026[filingStatus] || FEDERAL_BRACKETS_2026.single;
  let tax = 0;
  let prevCap = 0;
  for (const b of brackets) {
    if (taxableIncomeCents <= prevCap) break;
    const upper = Math.min(taxableIncomeCents, b.upToCents);
    const slice = upper - prevCap;
    if (slice > 0) {
      tax += slice * b.rate;
    }
    prevCap = b.upToCents;
  }
  return Math.round(tax);
}

// ============================================================================
// INPUT NORMALIZATION
// ============================================================================

const VALID_FILING_STATUSES = new Set(["single", "mfj", "mfs", "hoh"]);
const VALID_RESIDENCY_STATUSES = new Set(["abroad", "us"]);
const VALID_ACCOUNT_TYPES = new Set([
  "bank",
  "securities",
  "pension",
  "crypto_exchange",
  "direct_foreign_stock",
  "other",
]);
const VALID_OWNERSHIP_TYPES = new Set(["sole", "joint", "signature_only"]);

export function normalizeFilingStatus(raw) {
  const s = String(raw || "single").trim().toLowerCase();
  if (!VALID_FILING_STATUSES.has(s)) {
    throw new Error(`Invalid filingStatus "${raw}". Expected one of: single, mfj, mfs, hoh.`);
  }
  return s;
}

export function normalizeResidencyStatus(raw) {
  const s = String(raw || "abroad").trim().toLowerCase();
  if (!VALID_RESIDENCY_STATUSES.has(s)) {
    throw new Error(`Invalid residencyStatus "${raw}". Expected one of: abroad, us.`);
  }
  return s;
}

export function normalizeWorkspaceInput(raw) {
  if (!raw || typeof raw !== "object") {
    throw new Error("Input payload must be a JSON object with profile, accounts, and trips.");
  }

  const p = raw.profile || {};
  const profile = {
    taxYear: Number.isFinite(Number(p.taxYear)) && Number(p.taxYear) >= 2000 ? Math.trunc(Number(p.taxYear)) : 2026,
    taxpayerLabel: String(p.taxpayerLabel || raw.label || "US Taxpayer (2026)"),
    filingStatus: normalizeFilingStatus(p.filingStatus || "single"),
    residencyStatus: normalizeResidencyStatus(p.residencyStatus || "abroad"),
    foreignEarnedIncomeUsd: Number.isFinite(Number(p.foreignEarnedIncomeUsd)) ? Number(p.foreignEarnedIncomeUsd) : 0,
    usSourceIncomeUsd: Number.isFinite(Number(p.usSourceIncomeUsd)) ? Number(p.usSourceIncomeUsd) : 0,
    foreignPassiveIncomeUsd: Number.isFinite(Number(p.foreignPassiveIncomeUsd)) ? Number(p.foreignPassiveIncomeUsd) : 0,
    foreignTaxPaidGeneralUsd: Number.isFinite(Number(p.foreignTaxPaidGeneralUsd)) ? Number(p.foreignTaxPaidGeneralUsd) : 0,
    foreignTaxPaidPassiveUsd: Number.isFinite(Number(p.foreignTaxPaidPassiveUsd)) ? Number(p.foreignTaxPaidPassiveUsd) : 0,
    priorYearFtcCarryoverGeneralUsd: Number.isFinite(Number(p.priorYearFtcCarryoverGeneralUsd)) ? Number(p.priorYearFtcCarryoverGeneralUsd) : 0,
    qualifyingChildrenCount: Number.isFinite(Number(p.qualifyingChildrenCount)) ? Math.max(0, Math.floor(Number(p.qualifyingChildrenCount))) : 0,
    actualHousingExpensesUsd: Number.isFinite(Number(p.actualHousingExpensesUsd)) ? Number(p.actualHousingExpensesUsd) : 0,
    housingCityCode: String(p.housingCityCode || "STANDARD").trim().toUpperCase(),
    customHousingCapUsd: p.customHousingCapUsd !== undefined && p.customHousingCapUsd !== null ? Number(p.customHousingCapUsd) : undefined,
    qualifiesBonaFideResidence: Boolean(p.qualifiesBonaFideResidence),
    previouslyClaimedFeie: Boolean(p.previouslyClaimedFeie),
  };

  const accounts = Array.isArray(raw.accounts)
    ? raw.accounts.map((a, idx) => {
        const currency = String(a.currency || "USD").trim().toUpperCase();
        const accountType = String(a.accountType || "bank").trim().toLowerCase();
        const ownershipType = String(a.ownershipType || "sole").trim().toLowerCase();
        if (!VALID_ACCOUNT_TYPES.has(accountType)) {
          throw new Error(`Invalid accountType "${a.accountType}" on account #${idx + 1}.`);
        }
        if (!VALID_OWNERSHIP_TYPES.has(ownershipType)) {
          throw new Error(`Invalid ownershipType "${a.ownershipType}" on account #${idx + 1}.`);
        }
        return {
          id: String(a.id || `acct-${idx + 1}`),
          institutionName: String(a.institutionName || `Foreign Account ${idx + 1}`),
          country: String(a.country || "Unknown"),
          accountNumberMasked: String(a.accountNumberMasked || "****0000"),
          accountType,
          ownershipType,
          currency,
          peakBalanceLocal: Number.isFinite(Number(a.peakBalanceLocal)) ? Number(a.peakBalanceLocal) : 0,
          yearEndBalanceLocal: Number.isFinite(Number(a.yearEndBalanceLocal)) ? Number(a.yearEndBalanceLocal) : 0,
          customFxRatePerUsd:
            a.customFxRatePerUsd !== undefined && a.customFxRatePerUsd !== null
              ? Number(a.customFxRatePerUsd)
              : undefined,
        };
      })
    : [];

  const trips = Array.isArray(raw.trips)
    ? raw.trips.map((t, idx) => ({
        id: String(t.id || `trip-${idx + 1}`),
        label: String(t.label || `US Trip ${idx + 1}`),
        departureToUsDate: String(t.departureToUsDate || ""),
        returnAbroadDate: String(t.returnAbroadDate || ""),
        isAirspaceTransitOnly: Boolean(t.isAirspaceTransitOnly),
      }))
    : [];

  return { profile, accounts, trips };
}

// ============================================================================
// MODULE 1: FINCEN FORM 114 (FBAR) ENGINE
// ============================================================================

export function evaluateForeignAccounts(accounts) {
  return accounts.map((acc) => {
    const defaultRate = TREASURY_FX_RATES[acc.currency]?.ratePerUsd ?? 1.0;
    const hasCustom =
      typeof acc.customFxRatePerUsd === "number" &&
      Number.isFinite(acc.customFxRatePerUsd) &&
      acc.customFxRatePerUsd > 0;
    const effectiveFxRatePerUsd = hasCustom ? acc.customFxRatePerUsd : defaultRate;

    const peakUsdCents = convertLocalToUsdCents(
      acc.peakBalanceLocal,
      effectiveFxRatePerUsd
    );
    const yearEndUsdCents = convertLocalToUsdCents(
      acc.yearEndBalanceLocal,
      effectiveFxRatePerUsd
    );

    // FinCEN 114 (FBAR) rules:
    // - Direct foreign stocks held outside a financial account: FBAR NO, Form 8938 YES
    // - Joint accounts: 100% of maximum value counted on FBAR
    // - Signature authority only: 100% of maximum value counted on FBAR (Part IV), excluded from Form 8938
    const fbarReportable = acc.accountType !== "direct_foreign_stock";
    let fbarInclusionReason = "100% max value included (Financial Interest)";
    if (!fbarReportable) {
      fbarInclusionReason =
        "Excluded from FBAR — direct foreign stock held outside a financial account (Form 8938 only)";
    } else if (acc.ownershipType === "joint") {
      fbarInclusionReason =
        "100% max value included (FinCEN prohibits splitting joint accounts 50/50)";
    } else if (acc.ownershipType === "signature_only") {
      fbarInclusionReason =
        "100% max value included (FBAR Part IV Signature Authority — excluded from Form 8938)";
    } else if (acc.accountType === "crypto_exchange") {
      fbarInclusionReason =
        "Included (Hybrid fiat/crypto exchange account per FinCEN Notice 2020-2 guidance)";
    }

    // IRS Form 8938 (FATCA) rules:
    // - Signature authority only (no financial interest): Form 8938 NO
    // - Direct foreign stock / private equity outside an account: Form 8938 YES
    const form8938Reportable = acc.ownershipType !== "signature_only";
    let form8938InclusionReason = "Included in Form 8938 (Specified Foreign Financial Asset)";
    if (!form8938Reportable) {
      form8938InclusionReason =
        "Excluded from Form 8938 — signature authority only without financial interest";
    } else if (acc.accountType === "direct_foreign_stock") {
      form8938InclusionReason =
        "Included in Form 8938 Part VI — foreign stock/security held directly outside an account";
    } else if (acc.ownershipType === "joint") {
      form8938InclusionReason =
        "Included in Form 8938 at 100% value (MFJ counted once; non-spouse joint reported at 100%)";
    }

    return {
      input: acc,
      effectiveFxRatePerUsd,
      isCustomFx: hasCustom,
      peakUsdCents,
      yearEndUsdCents,
      fbarReportable,
      fbarInclusionReason,
      fbarCountedPeakCents: fbarReportable ? peakUsdCents : 0,
      form8938Reportable,
      form8938InclusionReason,
      form8938CountedPeakCents: form8938Reportable ? peakUsdCents : 0,
      form8938CountedYearEndCents: form8938Reportable ? yearEndUsdCents : 0,
    };
  });
}

export function calculateFbarSummary(accounts) {
  const evaluated = evaluateForeignAccounts(accounts);
  const fbarAccounts = evaluated.filter((a) => a.fbarReportable);

  const aggregatePeakUsdCents = fbarAccounts.reduce(
    (sum, a) => sum + a.fbarCountedPeakCents,
    0
  );
  const aggregateYearEndUsdCents = fbarAccounts.reduce(
    (sum, a) => sum + a.yearEndUsdCents,
    0
  );

  // Statutory trigger: STRICTLY greater than $10,000.00 ($10,000.01 triggers!)
  const requiresFbarFiling = aggregatePeakUsdCents > FBAR_THRESHOLD_CENTS;
  const distanceFromThresholdCents = aggregatePeakUsdCents - FBAR_THRESHOLD_CENTS;
  const triggers25AccountRule = fbarAccounts.length >= FBAR_25_ACCOUNT_THRESHOLD;

  const jointAccountCount = fbarAccounts.filter(
    (a) => a.input.ownershipType === "joint"
  ).length;
  const signatureOnlyAccountCount = fbarAccounts.filter(
    (a) => a.input.ownershipType === "signature_only"
  ).length;

  const willfulFiftyPctCents = Math.round(aggregatePeakUsdCents * 0.5);
  const willfulPenaltyMaxCents = requiresFbarFiling
    ? Math.max(FBAR_WILLFUL_MIN_PENALTY_CENTS, willfulFiftyPctCents)
    : 0;

  return {
    accounts: evaluated,
    fbarAccountCount: fbarAccounts.length,
    totalAccountsEntered: accounts.length,
    aggregatePeakUsdCents,
    aggregateYearEndUsdCents,
    requiresFbarFiling,
    distanceFromThresholdCents,
    triggers25AccountRule,
    jointAccountCount,
    signatureOnlyAccountCount,
    nonWillfulPenaltyPerFormCents: requiresFbarFiling
      ? FBAR_NON_WILLFUL_PENALTY_CENTS
      : 0,
    willfulPenaltyMaxCents,
  };
}

// ============================================================================
// MODULE 2: IRS FORM 8938 (FATCA) THRESHOLD MATRIX ENGINE
// ============================================================================

export function getForm8938Tier(residencyStatus, filingStatus) {
  const group = filingStatus === "mfj" ? "mfj" : "single_mfs_hoh";
  return (
    FORM_8938_TIERS.find(
      (t) =>
        t.residencyStatus === residencyStatus && t.filingStatusGroup === group
    ) || FORM_8938_TIERS[0]
  );
}

export function calculateForm8938Summary(accounts, profile) {
  const evaluated = evaluateForeignAccounts(accounts);
  const activeTier = getForm8938Tier(
    profile.residencyStatus,
    profile.filingStatus
  );

  const reportableAssets = evaluated.filter((a) => a.form8938Reportable);
  const excludedSignatureCount = evaluated.filter(
    (a) => a.input.ownershipType === "signature_only"
  ).length;
  const directForeignStockCount = reportableAssets.filter(
    (a) => a.input.accountType === "direct_foreign_stock"
  ).length;

  const aggregateYearEndUsdCents = reportableAssets.reduce(
    (sum, a) => sum + a.form8938CountedYearEndCents,
    0
  );
  const aggregatePeakUsdCents = reportableAssets.reduce(
    (sum, a) => sum + a.form8938CountedPeakCents,
    0
  );

  // Statutory trigger: STRICTLY greater than Year-End threshold OR STRICTLY greater than Peak threshold
  const exceedsYearEndThreshold =
    aggregateYearEndUsdCents > activeTier.yearEndThresholdCents;
  const exceedsPeakThreshold =
    aggregatePeakUsdCents > activeTier.peakThresholdCents;
  const requiresForm8938Filing =
    exceedsYearEndThreshold || exceedsPeakThreshold;

  return {
    activeTier,
    allTiers: FORM_8938_TIERS,
    reportableAssetCount: reportableAssets.length,
    excludedSignatureCount,
    directForeignStockCount,
    aggregateYearEndUsdCents,
    aggregatePeakUsdCents,
    exceedsYearEndThreshold,
    exceedsPeakThreshold,
    requiresForm8938Filing,
    failureToFileInitialPenaltyCents: requiresForm8938Filing
      ? FORM_8938_INITIAL_PENALTY_CENTS
      : 0,
    failureToFileMaxContinuationPenaltyCents: requiresForm8938Filing
      ? FORM_8938_MAX_CONTINUATION_PENALTY_CENTS
      : 0,
  };
}

// ============================================================================
// MODULE 3: 330-FULL-DAY PHYSICAL PRESENCE TEST (PPT) & FEIE/HOUSING CAP
// ============================================================================

const MS_PER_DAY = 86_400_000;

function parseIsoDateUtc(iso) {
  if (typeof iso !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return null;
  const [y, m, d] = iso.split("-").map(Number);
  const ms = Date.UTC(y, m - 1, d);
  const dt = new Date(ms);
  if (
    dt.getUTCFullYear() !== y ||
    dt.getUTCMonth() !== m - 1 ||
    dt.getUTCDate() !== d
  ) {
    return null;
  }
  return Math.floor(ms / MS_PER_DAY);
}

function formatDayIndexIso(dayIdx) {
  const dt = new Date(dayIdx * MS_PER_DAY);
  const y = dt.getUTCFullYear();
  const m = String(dt.getUTCMonth() + 1).padStart(2, "0");
  const d = String(dt.getUTCDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function getHousingCityOption(cityCode, customCapUsd) {
  if (
    cityCode === "CUSTOM" &&
    typeof customCapUsd === "number" &&
    Number.isFinite(customCapUsd) &&
    customCapUsd > 0
  ) {
    return {
      label: `Custom City Cap ($${Math.round(customCapUsd).toLocaleString("en-US")})`,
      capCents: dollarsToCents(customCapUsd),
    };
  }
  const found =
    HIGH_COST_HOUSING_CITIES.find((c) => c.code === cityCode) ||
    HIGH_COST_HOUSING_CITIES[0];
  return {
    label: found.label,
    capCents: dollarsToCents(found.capUsd),
  };
}

export function calculatePptAndFeieCap(trips, profile) {
  const taxYear = profile.taxYear || 2026;
  const yearStart = parseIsoDateUtc(`${taxYear}-01-01`);
  const yearEnd = parseIsoDateUtc(`${taxYear}-12-31`);
  const daysInTaxYear = yearEnd - yearStart + 1; // 365 for 2026

  // Horizon for sliding 365-day window overlapping taxYear:
  // Earliest 365-day window overlapping taxYear starts on (yearStart - 364)
  // Latest 365-day window overlapping taxYear ends on (yearEnd + 364)
  const horizonStart = yearStart - 364;
  const horizonEnd = yearEnd + 364;
  const horizonLen = horizonEnd - horizonStart + 1;

  // By default, if residencyStatus === "us", every day is a US day (0 full foreign days)
  // unless user switches to "abroad".
  const isForeignDay = new Uint8Array(horizonLen);
  if (profile.residencyStatus === "abroad") {
    isForeignDay.fill(1);
  } else {
    isForeignDay.fill(0);
  }

  const evaluatedTrips = [];

  for (const trip of trips) {
    const startIdx = parseIsoDateUtc(trip.departureToUsDate);
    const endIdx = parseIsoDateUtc(trip.returnAbroadDate);

    if (startIdx === null || endIdx === null) {
      evaluatedTrips.push({
        trip,
        totalCalendarDaysSpan: 0,
        disqualifiedDaysIn2026: 0,
        disqualifiedDaysTotal: 0,
        travelDaysDisqualified: 0,
        note: "Invalid date format (use YYYY-MM-DD)",
      });
      continue;
    }

    const lo = Math.min(startIdx, endIdx);
    const hi = Math.max(startIdx, endIdx);
    const span = hi - lo + 1;

    if (trip.isAirspaceTransitOnly) {
      evaluatedTrips.push({
        trip,
        totalCalendarDaysSpan: span,
        disqualifiedDaysIn2026: 0,
        disqualifiedDaysTotal: 0,
        travelDaysDisqualified: 0,
        note: "IRS Pub. 54 <24h international transit exception — 0 full foreign days lost",
      });
      continue;
    }

    let disqInYear = 0;
    for (let d = lo; d <= hi; d++) {
      if (d >= horizonStart && d <= horizonEnd) {
        isForeignDay[d - horizonStart] = 0;
      }
      if (d >= yearStart && d <= yearEnd) {
        disqInYear++;
      }
    }

    const travelDays = span === 1 ? 1 : 2;
    evaluatedTrips.push({
      trip,
      totalCalendarDaysSpan: span,
      disqualifiedDaysIn2026: disqInYear,
      disqualifiedDaysTotal: span,
      travelDaysDisqualified: travelDays,
      note:
        span === 1
          ? "1 partial US touch day disqualifies full 24-hr foreign day (IRS Pub. 54)"
          : `Includes ${travelDays} partial travel days (arrival & departure) + ${
              span - 2
            } full US days`,
    });
  }

  // Calendar year count
  let calendarYearFullForeignDays = 0;
  for (let d = yearStart; d <= yearEnd; d++) {
    calendarYearFullForeignDays += isForeignDay[d - horizonStart];
  }
  const calendarYearDisqualifiedDays =
    daysInTaxYear - calendarYearFullForeignDays;
  const passesCalendarYearPpt = calendarYearFullForeignDays >= 330;

  // Prefix sums for O(N) sliding 365-day window scan
  const prefix = new Int32Array(horizonLen + 1);
  for (let i = 0; i < horizonLen; i++) {
    prefix[i + 1] = prefix[i] + isForeignDay[i];
  }

  // Evaluate every 365-day window overlapping [yearStart, yearEnd]
  let bestWindow = {
    startDate: `${taxYear}-01-01`,
    endDate: `${taxYear}-12-31`,
    fullForeignDaysInWindow: calendarYearFullForeignDays,
    qualifyingDaysIn2026: daysInTaxYear,
    passesPpt: passesCalendarYearPpt,
    marginDays: calendarYearFullForeignDays - 330,
  };

  if (!passesCalendarYearPpt) {
    let foundPassing = false;
    for (let wStart = yearStart - 364; wStart <= yearEnd; wStart++) {
      const wEnd = wStart + 364; // exactly 365 calendar days inclusive
      const foreignDays =
        prefix[wEnd - horizonStart + 1] - prefix[wStart - horizonStart];
      const overlapStart = Math.max(wStart, yearStart);
      const overlapEnd = Math.min(wEnd, yearEnd);
      const daysIn2026 = Math.max(0, overlapEnd - overlapStart + 1);
      if (daysIn2026 === 0) continue;

      const passes = foreignDays >= 330;
      const candidate = {
        startDate: formatDayIndexIso(wStart),
        endDate: formatDayIndexIso(wEnd),
        fullForeignDaysInWindow: foreignDays,
        qualifyingDaysIn2026: daysIn2026,
        passesPpt: passes,
        marginDays: foreignDays - 330,
      };

      if (passes) {
        if (
          !foundPassing ||
          candidate.qualifyingDaysIn2026 > bestWindow.qualifyingDaysIn2026 ||
          (candidate.qualifyingDaysIn2026 === bestWindow.qualifyingDaysIn2026 &&
            candidate.fullForeignDaysInWindow >
              bestWindow.fullForeignDaysInWindow)
        ) {
          bestWindow = candidate;
          foundPassing = true;
        }
      } else if (!foundPassing) {
        if (
          candidate.fullForeignDaysInWindow >
            bestWindow.fullForeignDaysInWindow ||
          (candidate.fullForeignDaysInWindow ===
            bestWindow.fullForeignDaysInWindow &&
            candidate.qualifyingDaysIn2026 > bestWindow.qualifyingDaysIn2026)
        ) {
          bestWindow = candidate;
        }
      }
    }
  }

  let qualificationBasis = "NOT_QUALIFIED";
  let effectiveQualifyingDaysIn2026 = 0;

  if (profile.residencyStatus === "abroad" && profile.qualifiesBonaFideResidence) {
    qualificationBasis = "BONA_FIDE_RESIDENCE";
    effectiveQualifyingDaysIn2026 = daysInTaxYear;
  } else if (passesCalendarYearPpt) {
    qualificationBasis = "PPT_330_CALENDAR";
    effectiveQualifyingDaysIn2026 = daysInTaxYear;
  } else if (bestWindow.passesPpt) {
    qualificationBasis = "PPT_330_SLIDING";
    effectiveQualifyingDaysIn2026 = bestWindow.qualifyingDaysIn2026;
  }

  const qualifiesForFeie = qualificationBasis !== "NOT_QUALIFIED";
  const prorationRatio = qualifiesForFeie
    ? effectiveQualifyingDaysIn2026 / daysInTaxYear
    : 0;

  const proratedFeieCapCents = Math.round(FEIE_2026_MAX_CENTS * prorationRatio);

  const housingCity = getHousingCityOption(
    profile.housingCityCode,
    profile.customHousingCapUsd
  );
  const proratedHousingBaseCents = Math.round(
    HOUSING_BASE_2026_CENTS * prorationRatio
  );
  const proratedHousingCapCents = Math.round(
    housingCity.capCents * prorationRatio
  );
  const actualHousingCents = dollarsToCents(
    Math.max(0, profile.actualHousingExpensesUsd)
  );
  const cappedHousingCents = Math.min(
    actualHousingCents,
    proratedHousingCapCents
  );
  const eligibleHousingExclusionCents = qualifiesForFeie
    ? Math.max(0, cappedHousingCents - proratedHousingBaseCents)
    : 0;

  return {
    taxYear,
    calendarYearFullForeignDays,
    calendarYearDisqualifiedDays,
    passesCalendarYearPpt,
    optimalWindow: bestWindow,
    effectiveQualifyingDaysIn2026,
    qualifiesForFeie,
    qualificationBasis,
    proratedFeieCapCents,
    housingCityLabel: housingCity.label,
    housingCapFullYearCents: housingCity.capCents,
    proratedHousingBaseCents,
    proratedHousingCapCents,
    eligibleHousingExclusionCents,
    trips: evaluatedTrips,
  };
}

// ============================================================================
// MODULE 4: FEIE (FORM 2555 STACKING) VS. FOREIGN TAX CREDIT (FORM 1116)
// ============================================================================

export function calculateFeieVsFtc(profile, ppt) {
  const foreignEarnedCents = dollarsToCents(
    Math.max(0, profile.foreignEarnedIncomeUsd)
  );
  const usSourceCents = dollarsToCents(Math.max(0, profile.usSourceIncomeUsd));
  const foreignPassiveCents = dollarsToCents(
    Math.max(0, profile.foreignPassiveIncomeUsd)
  );
  const foreignTaxPaidGeneralCents = dollarsToCents(
    Math.max(0, profile.foreignTaxPaidGeneralUsd)
  );
  const foreignTaxPaidPassiveCents = dollarsToCents(
    Math.max(0, profile.foreignTaxPaidPassiveUsd)
  );
  const priorFtcCarryoverCents = dollarsToCents(
    Math.max(0, profile.priorYearFtcCarryoverGeneralUsd)
  );
  const childrenCount = Math.max(
    0,
    Math.floor(profile.qualifyingChildrenCount || 0)
  );

  const worldwideGrossIncomeCents =
    foreignEarnedCents + usSourceCents + foreignPassiveCents;
  const standardDeductionCents =
    STANDARD_DEDUCTION_2026_CENTS[profile.filingStatus];
  const worldwideTaxableIncomeCents = Math.max(
    0,
    worldwideGrossIncomeCents - standardDeductionCents
  );

  const preCreditUsTaxCents = calculateFederalOrdinaryTaxCents(
    worldwideTaxableIncomeCents,
    profile.filingStatus
  );

  // -------------------------------------------------------------------------
  // PATH A: FORM 2555 FEIE + HOUSING EXCLUSION (WITH IRC §911(f) STACKING)
  // -------------------------------------------------------------------------
  const feieExclusionAppliedCents = ppt.qualifiesForFeie
    ? Math.min(foreignEarnedCents, ppt.proratedFeieCapCents)
    : 0;
  const remainingFeiAfterFeie = Math.max(
    0,
    foreignEarnedCents - feieExclusionAppliedCents
  );
  const housingExclusionAppliedCents = ppt.qualifiesForFeie
    ? Math.min(remainingFeiAfterFeie, ppt.eligibleHousingExclusionCents)
    : 0;
  const totalForm2555ExclusionCents =
    feieExclusionAppliedCents + housingExclusionAppliedCents;

  const feieRemainingTaxableIncomeCents = Math.max(
    0,
    worldwideTaxableIncomeCents - totalForm2555ExclusionCents
  );

  // Naive (WRONG) tax starting at 10% bracket
  const feieNaiveNoStackingTaxCents = calculateFederalOrdinaryTaxCents(
    feieRemainingTaxableIncomeCents,
    profile.filingStatus
  );

  // IRS Form 2555 Foreign Earned Income Tax Worksheet (Statutory Stacking Rule):
  // Tax = Tax(RemainingTaxable + Exclusion) - Tax(Exclusion)
  // Note: when RemainingTaxable == 0, Tax = 0.
  const feieStackedTaxBeforePartialFtcCents =
    feieRemainingTaxableIncomeCents > 0
      ? Math.max(
          0,
          calculateFederalOrdinaryTaxCents(
            feieRemainingTaxableIncomeCents + totalForm2555ExclusionCents,
            profile.filingStatus
          ) -
            calculateFederalOrdinaryTaxCents(
              totalForm2555ExclusionCents,
              profile.filingStatus
            )
        )
      : 0;

  const feieStackingSurtaxCents = Math.max(
    0,
    feieStackedTaxBeforePartialFtcCents - feieNaiveNoStackingTaxCents
  );

  // Partial FTC allowed ONLY on unexcluded foreign income (IRC §911(d)(6) scale-down)
  const unexcludedForeignGeneralCents = Math.max(
    0,
    foreignEarnedCents - totalForm2555ExclusionCents
  );
  const remainingGrossAfterFeieCents =
    unexcludedForeignGeneralCents + usSourceCents + foreignPassiveCents;

  let feiePartialGeneralFtcCents = 0;
  if (
    foreignEarnedCents > 0 &&
    unexcludedForeignGeneralCents > 0 &&
    remainingGrossAfterFeieCents > 0
  ) {
    const unexcludedForeignRatio =
      unexcludedForeignGeneralCents / foreignEarnedCents;
    const unexcludedGeneralTaxPaid = Math.round(
      foreignTaxPaidGeneralCents * unexcludedForeignRatio
    );
    const partialGeneralLimit = Math.round(
      feieStackedTaxBeforePartialFtcCents *
        (unexcludedForeignGeneralCents / remainingGrossAfterFeieCents)
    );
    feiePartialGeneralFtcCents = Math.min(
      unexcludedGeneralTaxPaid + priorFtcCarryoverCents,
      partialGeneralLimit
    );
  }

  let feiePartialPassiveFtcCents = 0;
  if (foreignPassiveCents > 0 && remainingGrossAfterFeieCents > 0) {
    const partialPassiveLimit = Math.round(
      feieStackedTaxBeforePartialFtcCents *
        (foreignPassiveCents / remainingGrossAfterFeieCents)
    );
    feiePartialPassiveFtcCents = Math.min(
      foreignTaxPaidPassiveCents,
      partialPassiveLimit
    );
  }

  const feieAllowedPartialFtcCents = Math.min(
    feieStackedTaxBeforePartialFtcCents,
    feiePartialGeneralFtcCents + feiePartialPassiveFtcCents
  );

  const feieTaxBeforeNonRefundableCtc = Math.max(
    0,
    feieStackedTaxBeforePartialFtcCents - feieAllowedPartialFtcCents
  );

  // Under IRC §24(d)(1)(B), claiming Form 2555 bars refundable ACTC ($0),
  // though non-refundable CTC ($2,000/child) can still reduce remaining positive tax to $0.
  const feieNonRefundableCtcUsed = Math.min(
    feieTaxBeforeNonRefundableCtc,
    childrenCount * CTC_PER_CHILD_CENTS
  );
  const feieNetUsTaxCents =
    feieTaxBeforeNonRefundableCtc - feieNonRefundableCtcUsed;
  const feieActcAllowedCents = 0; // Barred whenever Form 2555 FEIE is elected!

  // Roth IRA eligible earned income under FEIE: only UNEXCLUDED foreign earned income counts
  const feieRothIraEligibleEarnedIncomeCents = unexcludedForeignGeneralCents;

  // -------------------------------------------------------------------------
  // PATH B: FORM 1116 FOREIGN TAX CREDIT ONLY (GENERAL & PASSIVE BASKETS)
  // Strict IRC §904 Basket Separation — General & Passive NEVER net!
  // -------------------------------------------------------------------------
  const ftcGeneralLimitationCents =
    worldwideGrossIncomeCents > 0 && foreignEarnedCents > 0
      ? Math.min(
          preCreditUsTaxCents,
          Math.round(
            preCreditUsTaxCents *
              (foreignEarnedCents / worldwideGrossIncomeCents)
          )
        )
      : 0;
  const totalAvailableGeneralFtcCents =
    foreignTaxPaidGeneralCents + priorFtcCarryoverCents;
  const ftcGeneralAllowedCents = Math.min(
    totalAvailableGeneralFtcCents,
    ftcGeneralLimitationCents
  );
  const ftcGeneralExcessCarryforwardCents = Math.max(
    0,
    totalAvailableGeneralFtcCents - ftcGeneralLimitationCents
  );

  const ftcPassiveLimitationCents =
    worldwideGrossIncomeCents > 0 && foreignPassiveCents > 0
      ? Math.min(
          preCreditUsTaxCents,
          Math.round(
            preCreditUsTaxCents *
              (foreignPassiveCents / worldwideGrossIncomeCents)
          )
        )
      : 0;
  const ftcPassiveAllowedCents = Math.min(
    foreignTaxPaidPassiveCents,
    ftcPassiveLimitationCents
  );
  const ftcPassiveExcessCarryforwardCents = Math.max(
    0,
    foreignTaxPaidPassiveCents - ftcPassiveLimitationCents
  );

  const ftcTotalCreditAppliedCents = Math.min(
    preCreditUsTaxCents,
    ftcGeneralAllowedCents + ftcPassiveAllowedCents
  );
  const ftcUsTaxBeforeCtcCents = Math.max(
    0,
    preCreditUsTaxCents - ftcTotalCreditAppliedCents
  );

  // Under Form 1116 FTC (no Form 2555), taxpayer preserves BOTH:
  // 1) Non-refundable CTC ($2,000/child) against remaining US tax, AND
  // 2) Refundable Additional Child Tax Credit (up to $1,700/child, subject to 15% of earned income over $2,500)
  let ftcCtcAndActcBenefitCents = 0;
  if (childrenCount > 0) {
    const maxTotalCtc = childrenCount * CTC_PER_CHILD_CENTS;
    const nonRefundableUsed = Math.min(ftcUsTaxBeforeCtcCents, maxTotalCtc);
    const unusedCtc = maxTotalCtc - nonRefundableUsed;
    const earnedIncomeOver2500 = Math.max(0, foreignEarnedCents - 250_000);
    const actcEarnedCap = Math.round(earnedIncomeOver2500 * 0.15);
    const maxRefundableActc = Math.min(
      unusedCtc,
      childrenCount * ACTC_REFUNDABLE_PER_CHILD_CENTS,
      actcEarnedCap
    );
    ftcCtcAndActcBenefitCents = nonRefundableUsed + maxRefundableActc;
  }

  const ftcNetUsTaxOrRefundCents =
    ftcUsTaxBeforeCtcCents - ftcCtcAndActcBenefitCents;
  const ftcRothIraEligibleEarnedIncomeCents = foreignEarnedCents;

  // -------------------------------------------------------------------------
  // COMPARISON VERDICT
  // -------------------------------------------------------------------------
  let recommendedStrategy = "TIE";
  let annualSavingsCents = 0;

  if (!ppt.qualifiesForFeie) {
    recommendedStrategy = "FTC";
    annualSavingsCents = Math.max(0, feieNetUsTaxCents - ftcNetUsTaxOrRefundCents);
  } else if (ftcNetUsTaxOrRefundCents < feieNetUsTaxCents) {
    recommendedStrategy = "FTC";
    annualSavingsCents = feieNetUsTaxCents - ftcNetUsTaxOrRefundCents;
  } else if (feieNetUsTaxCents < ftcNetUsTaxOrRefundCents) {
    recommendedStrategy = "FEIE";
    annualSavingsCents = ftcNetUsTaxOrRefundCents - feieNetUsTaxCents;
  } else {
    // Exact tie on current-year cash tax: FTC is preferred if it generates carryforward or preserves Roth IRA
    if (
      ftcGeneralExcessCarryforwardCents > 0 ||
      ftcRothIraEligibleEarnedIncomeCents > feieRothIraEligibleEarnedIncomeCents
    ) {
      recommendedStrategy = "FTC";
    } else {
      recommendedStrategy = "TIE";
    }
  }

  const revocationLockWarning =
    profile.previouslyClaimedFeie && recommendedStrategy === "FTC";

  return {
    worldwideGrossIncomeCents,
    standardDeductionCents,
    worldwideTaxableIncomeCents,
    preCreditUsTaxCents,
    feieExclusionAppliedCents,
    housingExclusionAppliedCents,
    totalForm2555ExclusionCents,
    feieRemainingTaxableIncomeCents,
    feieNaiveNoStackingTaxCents,
    feieStackedTaxBeforePartialFtcCents,
    feieStackingSurtaxCents,
    feieAllowedPartialFtcCents,
    feieNetUsTaxCents,
    feieActcAllowedCents,
    feieRothIraEligibleEarnedIncomeCents,
    ftcGeneralLimitationCents,
    ftcGeneralAllowedCents,
    ftcGeneralExcessCarryforwardCents,
    ftcPassiveLimitationCents,
    ftcPassiveAllowedCents,
    ftcPassiveExcessCarryforwardCents,
    ftcTotalCreditAppliedCents,
    ftcUsTaxBeforeCtcCents,
    ftcCtcAndActcBenefitCents,
    ftcNetUsTaxOrRefundCents,
    ftcRothIraEligibleEarnedIncomeCents,
    recommendedStrategy,
    annualSavingsCents,
    revocationLockWarning,
  };
}

// ============================================================================
// UNIFIED FULL ANALYSIS RUNNER
// ============================================================================

export function runFullAnalysis(rawInput) {
  const workspace = normalizeWorkspaceInput(rawInput);
  const fbar = calculateFbarSummary(workspace.accounts);
  const form8938 = calculateForm8938Summary(workspace.accounts, workspace.profile);
  const ppt = calculatePptAndFeieCap(workspace.trips, workspace.profile);
  const feieVsFtc = calculateFeieVsFtc(workspace.profile, ppt);
  return {
    profile: workspace.profile,
    fbar,
    form8938,
    ppt,
    feieVsFtc,
  };
}
