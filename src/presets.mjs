function build26AccountCpaClientPortfolio() {
  const base = [
    {
      id: "cpa-1",
      institutionName: "UBS Switzerland AG (Private Bank)",
      country: "Switzerland",
      accountNumberMasked: "****8812",
      accountType: "bank",
      ownershipType: "joint",
      currency: "CHF",
      peakBalanceLocal: 112000,
      yearEndBalanceLocal: 94000,
    },
    {
      id: "cpa-2",
      institutionName: "HSBC UK Private Wealth",
      country: "United Kingdom",
      accountNumberMasked: "****4109",
      accountType: "securities",
      ownershipType: "joint",
      currency: "GBP",
      peakBalanceLocal: 88500,
      yearEndBalanceLocal: 79200,
    },
    {
      id: "cpa-3",
      institutionName: "Deutsche Bank Corporate Operating (CFO Signer)",
      country: "Germany",
      accountNumberMasked: "****9920",
      accountType: "bank",
      ownershipType: "signature_only",
      currency: "EUR",
      peakBalanceLocal: 145000,
      yearEndBalanceLocal: 118000,
    },
    {
      id: "cpa-4",
      institutionName: "DBS Bank Singapore (Treasury Signer)",
      country: "Singapore",
      accountNumberMasked: "****5531",
      accountType: "bank",
      ownershipType: "signature_only",
      currency: "SGD",
      peakBalanceLocal: 68000,
      yearEndBalanceLocal: 52000,
    },
    {
      id: "cpa-5",
      institutionName: "BNP Paribas Personal Checking",
      country: "France",
      accountNumberMasked: "****2014",
      accountType: "bank",
      ownershipType: "sole",
      currency: "EUR",
      peakBalanceLocal: 28400,
      yearEndBalanceLocal: 19600,
    },
    {
      id: "cpa-6",
      institutionName: "Zurich Pillar 2 Pension Vested",
      country: "Switzerland",
      accountNumberMasked: "****7741",
      accountType: "pension",
      ownershipType: "sole",
      currency: "CHF",
      peakBalanceLocal: 62000,
      yearEndBalanceLocal: 61500,
    },
  ];

  const extraInstitutions = [
    { inst: "Revolut Ltd EUR Vault", country: "United Kingdom", curr: "EUR", type: "bank", own: "sole", peak: 14200, end: 9800 },
    { inst: "Wise Multi-Currency GBP", country: "United Kingdom", curr: "GBP", type: "bank", own: "sole", peak: 9400, end: 6100 },
    { inst: "Wise Multi-Currency EUR", country: "Belgium", curr: "EUR", type: "bank", own: "sole", peak: 11800, end: 7200 },
    { inst: "HSBC Hong Kong Multi-Currency", country: "Hong Kong", curr: "HKD", type: "bank", own: "joint", peak: 148000, end: 112000 },
    { inst: "RBC Royal Bank Canada Checking", country: "Canada", curr: "CAD", type: "bank", own: "sole", peak: 19500, end: 14200 },
    { inst: "TD Direct Investing RRSP", country: "Canada", curr: "CAD", type: "pension", own: "sole", peak: 42000, end: 40800 },
    { inst: "Commonwealth Bank Australia", country: "Australia", curr: "AUD", type: "bank", own: "sole", peak: 16800, end: 12100 },
    { inst: "MUFG Bank Tokyo Savings", country: "Japan", curr: "JPY", type: "bank", own: "sole", peak: 1850000, end: 1420000 },
    { inst: "Interactive Brokers Ireland", country: "Ireland", curr: "EUR", type: "securities", own: "joint", peak: 34500, end: 31000 },
    { inst: "ING Netherlands Savings", country: "Netherlands", curr: "EUR", type: "bank", own: "sole", peak: 15200, end: 11400 },
    { inst: "Santander Spain Mortgage Escrow", country: "Spain", curr: "EUR", type: "bank", own: "joint", peak: 18400, end: 12900 },
    { inst: "Credit Agricole Livret A", country: "France", curr: "EUR", type: "bank", own: "sole", peak: 22950, end: 22950 },
    { inst: "Julius Baer Advisory Custody", country: "Switzerland", curr: "CHF", type: "securities", own: "joint", peak: 44000, end: 41200 },
    { inst: "OCBC Singapore Checking", country: "Singapore", curr: "SGD", type: "bank", own: "sole", peak: 12400, end: 8800 },
    { inst: "Monzo UK Joint Bills", country: "United Kingdom", curr: "GBP", type: "bank", own: "joint", peak: 6200, end: 3800 },
    { inst: "Starling Bank UK Business (Signer)", country: "United Kingdom", curr: "GBP", type: "bank", own: "signature_only", peak: 24000, end: 18500 },
    { inst: "N26 Germany Personal", country: "Germany", curr: "EUR", type: "bank", own: "sole", peak: 8700, end: 5400 },
    { inst: "Degiro EU Brokerage", country: "Netherlands", curr: "EUR", type: "securities", own: "sole", peak: 19600, end: 17900 },
    { inst: "Vanguard UK SIPP", country: "United Kingdom", curr: "GBP", type: "pension", own: "sole", peak: 21500, end: 20900 },
    { inst: "Kraken Europe Fiat/Crypto Hub", country: "Ireland", curr: "EUR", type: "crypto_exchange", own: "sole", peak: 13500, end: 8900 },
  ];

  extraInstitutions.forEach((item, idx) => {
    base.push({
      id: `cpa-${idx + 7}`,
      institutionName: item.inst,
      country: item.country,
      accountNumberMasked: `****${3100 + idx * 17}`,
      accountType: item.type,
      ownershipType: item.own,
      currency: item.curr,
      peakBalanceLocal: item.peak,
      yearEndBalanceLocal: item.end,
    });
  });

  return base;
}

export const FOREIGN_TAX_PRESETS = [
  {
    id: "london-europe-expat",
    label: "London / Europe Expat (FTC Wins)",
    badge: "DEFAULT · $164.8K FBAR",
    description:
      "5 GBP/EUR/CHF accounts totaling $164,820 peak (FBAR YES, 8938 Abroad NO), 4 US trips leaving 336 full foreign days, high-tax UK PAYE where Form 1116 FTC beats FEIE by $4,500+.",
    profile: {
      taxYear: 2026,
      taxpayerLabel: "US Expat — London, UK (Single)",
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
    },
    accounts: [
      {
        id: "uk-1",
        institutionName: "Barclays UK Premier Current",
        country: "United Kingdom",
        accountNumberMasked: "****4821",
        accountType: "bank",
        ownershipType: "sole",
        currency: "GBP",
        peakBalanceLocal: 39900, // 39900 / 0.798 = $50,000.00
        yearEndBalanceLocal: 28728, // $36,000.00
      },
      {
        id: "uk-2",
        institutionName: "Hargreaves Lansdown Stocks & Shares ISA",
        country: "United Kingdom",
        accountNumberMasked: "****9104",
        accountType: "securities",
        ownershipType: "joint",
        currency: "GBP",
        peakBalanceLocal: 34713, // 34713 / 0.798 = $43,500.00 (100% FBAR joint rule!)
        yearEndBalanceLocal: 31920, // $40,000.00
      },
      {
        id: "uk-3",
        institutionName: "Aviva UK Workplace Pension (SIPP)",
        country: "United Kingdom",
        accountNumberMasked: "****6318",
        accountType: "pension",
        ownershipType: "sole",
        currency: "GBP",
        peakBalanceLocal: 25536, // 25536 / 0.798 = $32,000.00
        yearEndBalanceLocal: 24738, // $31,000.00
      },
      {
        id: "eu-4",
        institutionName: "Wise Europe EUR Multi-Currency",
        country: "Belgium",
        accountNumberMasked: "****2755",
        accountType: "bank",
        ownershipType: "sole",
        currency: "EUR",
        peakBalanceLocal: 23544.5, // 23544.5 / 0.961 = $24,500.00
        yearEndBalanceLocal: 15376, // $16,000.00
      },
      {
        id: "ch-5",
        institutionName: "UBS Switzerland Savings Account",
        country: "Switzerland",
        accountNumberMasked: "****7049",
        accountType: "bank",
        ownershipType: "sole",
        currency: "CHF",
        peakBalanceLocal: 13397.28, // 13397.28 / 0.904 = $14,820.00
        yearEndBalanceLocal: 11752, // $13,000.00
      },
    ],
    // 4 US trips totaling 29 disqualified days -> 365 - 29 = 336 full foreign days!
    trips: [
      {
        id: "trip-1",
        label: "Spring NYC Client Summit",
        departureToUsDate: "2026-03-10",
        returnAbroadDate: "2026-03-16",
      },
      {
        id: "trip-2",
        label: "July Family Visit (Boston)",
        departureToUsDate: "2026-07-02",
        returnAbroadDate: "2026-07-10",
      },
      {
        id: "trip-3",
        label: "October Board Offsite (San Francisco)",
        departureToUsDate: "2026-10-05",
        returnAbroadDate: "2026-10-09",
      },
      {
        id: "trip-4",
        label: "Thanksgiving Week (Chicago)",
        departureToUsDate: "2026-11-22",
        returnAbroadDate: "2026-11-29",
      },
    ],
  },
  {
    id: "dubai-zero-tax-nomad",
    label: "Dubai 0%-Tax Nomad (FEIE Wins)",
    badge: "0% TAX · FEIE + HOUSING",
    description:
      "UAE/Singapore accounts ($92,400 peak -> FBAR YES, 8938 NO), 344 full foreign days, $0 foreign tax where Form 2555 FEIE + Dubai Housing Exclusion saves $29,000+ vs FTC.",
    profile: {
      taxYear: 2026,
      taxpayerLabel: "US Founder / Nomad — Dubai, UAE (Single)",
      filingStatus: "single",
      residencyStatus: "abroad",
      foreignEarnedIncomeUsd: 162000,
      usSourceIncomeUsd: 8000,
      foreignPassiveIncomeUsd: 2400,
      foreignTaxPaidGeneralUsd: 0,
      foreignTaxPaidPassiveUsd: 0,
      priorYearFtcCarryoverGeneralUsd: 0,
      qualifyingChildrenCount: 0,
      actualHousingExpensesUsd: 46000,
      housingCityCode: "DUBAI",
      qualifiesBonaFideResidence: false,
      previouslyClaimedFeie: true,
    },
    accounts: [
      {
        id: "ae-1",
        institutionName: "Emirates NBD Priority Banking",
        country: "United Arab Emirates",
        accountNumberMasked: "****8830",
        accountType: "bank",
        ownershipType: "sole",
        currency: "AED",
        peakBalanceLocal: 214474,
        yearEndBalanceLocal: 168935,
      },
      {
        id: "ae-2",
        institutionName: "Wio Business UAE Operating (100% Owner)",
        country: "United Arab Emirates",
        accountNumberMasked: "****1924",
        accountType: "bank",
        ownershipType: "sole",
        currency: "AED",
        peakBalanceLocal: 80795,
        yearEndBalanceLocal: 51415,
      },
      {
        id: "sg-3",
        institutionName: "Wise Singapore SGD Reserve",
        country: "Singapore",
        accountNumberMasked: "****4410",
        accountType: "bank",
        ownershipType: "sole",
        currency: "SGD",
        peakBalanceLocal: 16332,
        yearEndBalanceLocal: 12249,
      },
    ],
    trips: [
      {
        id: "dxb-1",
        label: "Miami Tech Conference",
        departureToUsDate: "2026-04-12",
        returnAbroadDate: "2026-04-21",
      },
      {
        id: "dxb-2",
        label: "December Holiday Visit (Austin)",
        departureToUsDate: "2026-12-18",
        returnAbroadDate: "2026-12-28",
      },
    ],
  },
  {
    id: "us-resident-fatca-50k",
    label: "US Resident w/ Foreign Accounts ($50K FATCA)",
    badge: "US TIER · FBAR + 8938",
    description:
      "Living in US (Single $50K/$75K FATCA tier). Includes direct foreign private stock (Form 8938 YES / FBAR NO) and triggers both FBAR and Form 8938 filings.",
    profile: {
      taxYear: 2026,
      taxpayerLabel: "US Resident / Green Card Holder — Seattle, WA (Single)",
      filingStatus: "single",
      residencyStatus: "us",
      foreignEarnedIncomeUsd: 0,
      usSourceIncomeUsd: 195000,
      foreignPassiveIncomeUsd: 6400,
      foreignTaxPaidGeneralUsd: 0,
      foreignTaxPaidPassiveUsd: 960,
      priorYearFtcCarryoverGeneralUsd: 0,
      qualifyingChildrenCount: 0,
      actualHousingExpensesUsd: 0,
      housingCityCode: "STANDARD",
      qualifiesBonaFideResidence: false,
      previouslyClaimedFeie: false,
    },
    accounts: [
      {
        id: "us-1",
        institutionName: "TD Canada Trust Checking",
        country: "Canada",
        accountNumberMasked: "****5502",
        accountType: "bank",
        ownershipType: "sole",
        currency: "CAD",
        peakBalanceLocal: 34512,
        yearEndBalanceLocal: 25884,
      },
      {
        id: "us-2",
        institutionName: "Deutsche Bank Berlin Savings",
        country: "Germany",
        accountNumberMasked: "****3319",
        accountType: "bank",
        ownershipType: "joint",
        currency: "EUR",
        peakBalanceLocal: 22103,
        yearEndBalanceLocal: 17298,
      },
      {
        id: "us-3",
        institutionName: "SMBC Tokyo Family Account",
        country: "Japan",
        accountNumberMasked: "****7790",
        accountType: "bank",
        ownershipType: "sole",
        currency: "JPY",
        peakBalanceLocal: 2436600,
        yearEndBalanceLocal: 1414800,
      },
      {
        id: "us-4",
        institutionName: "Berlin GmbH Direct Private Equity Shares (No Brokerage)",
        country: "Germany",
        accountNumberMasked: "CERT-042",
        accountType: "direct_foreign_stock",
        ownershipType: "sole",
        currency: "EUR",
        peakBalanceLocal: 19220,
        yearEndBalanceLocal: 19220,
      },
    ],
    trips: [],
  },
  {
    id: "cpa-25-plus-accounts",
    label: "Cross-Border CPA 25+ Account Client",
    badge: "26 ACCTS · BOX 14a",
    description:
      "MFJ Living Abroad with 26 foreign financial accounts across 8 currencies, corporate signature-authority accounts (FBAR YES / 8938 NO), triggering FinCEN Box 14a & Form 8938 MFJ.",
    profile: {
      taxYear: 2026,
      taxpayerLabel: "Executive Household — Zurich / London (MFJ)",
      filingStatus: "mfj",
      residencyStatus: "abroad",
      foreignEarnedIncomeUsd: 310000,
      usSourceIncomeUsd: 45000,
      foreignPassiveIncomeUsd: 18500,
      foreignTaxPaidGeneralUsd: 96000,
      foreignTaxPaidPassiveUsd: 2775,
      priorYearFtcCarryoverGeneralUsd: 4200,
      qualifyingChildrenCount: 2,
      actualHousingExpensesUsd: 68000,
      housingCityCode: "ZURICH",
      qualifiesBonaFideResidence: true,
      previouslyClaimedFeie: false,
    },
    accounts: build26AccountCpaClientPortfolio(),
    trips: [
      {
        id: "cpa-t1",
        label: "Q1 US Investor Roadshow",
        departureToUsDate: "2026-02-08",
        returnAbroadDate: "2026-02-15",
      },
      {
        id: "cpa-t2",
        label: "Summer Lake House (Michigan)",
        departureToUsDate: "2026-08-01",
        returnAbroadDate: "2026-08-14",
      },
    ],
  },
];

export function getPresetById(id) {
  const target = String(id || "london-europe-expat").trim().toLowerCase();
  const found = FOREIGN_TAX_PRESETS.find((p) => p.id === target);
  if (!found) {
    const valid = FOREIGN_TAX_PRESETS.map((p) => p.id).join(", ");
    throw new Error(`Unknown preset "${id}". Valid presets: ${valid}`);
  }
  return structuredClone(found);
}
