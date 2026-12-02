# fbar114-form8938-feie2555-cli

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Node.js >= 18](https://img.shields.io/badge/Node.js-%3E%3D18-339933.svg)](https://nodejs.org/)
[![Zero Dependencies](https://img.shields.io/badge/Dependencies-0-brightgreen.svg)](package.json)
[![Tests: 36 Passing](https://img.shields.io/badge/Tests-36%20passing-brightgreen.svg)](test/engine.test.mjs)

A zero-dependency, 100% offline Node.js CLI & ESM library (`fbar8938`) for U.S. expats, international founders, dual citizens, green card holders, and cross-border tax preparers modeling **2026 FinCEN Form 114 (FBAR)**, **IRS Form 8938 (FATCA)**, **2026 Form 2555 (`$132,900` FEIE & 330-Day PPT Sliding-Window Optimizer)**, and **IRC §911(f) FEIE Stacking vs. Form 1116 Foreign Tax Credit (FTC)** — with **zero foreign IBANs, bank balances, passport travel logs, or payroll statements ever leaving your machine**.

> **Try it Free in Your Browser (100% Local, Zero Upload):** Run multi-currency FinCEN Form 114 (FBAR) Treasury FX peak checks, all 4 IRS Form 8938 FATCA tiers, interactive 330-full-day PPT sliding-window optimization, and Form 2555 FEIE Stacking vs. Form 1116 FTC comparisons strictly inside browser RAM — zero IBANs or bank statements uploaded. Launch **[ForeignTaxSheet (`https://fbar8938.hanzilla.co`)](https://fbar8938.hanzilla.co)**

> **Need 6-sheet CPA Excel workpapers & clean PDFs for your team?** This CLI is **100% free & MIT-licensed forever**.
> For expats and cross-border CPAs wanting browser-local 6-sheet FBAR/8938/2555/1116 `.xlsx` binders & zero-watermark CPA Packet PDFs (0 bytes uploaded): **[ForeignTaxSheet Free Demo](https://fbar8938.hanzilla.co)** · **[Free 7-Day Firm Trial (No Card)](https://fbar8938.hanzilla.co/?trial=1)** · **[One-Time Pack ($29, 25 exports, No Subscription)](https://buy.stripe.com/dRm9AVfixaYB6ra2q7gQE0m)** · **[Cross-Border CPA Annual Unlimited ($249/yr, Stripe PDF Invoice)](https://buy.stripe.com/5kQ3cxdap7Mp7ve9SzgQE0n)** · Use code **`HN20`** or **`FIRM20`** at checkout for **20% off**.

**More Local-First Finance Tools:** [All Tools (`tools.hanzilla.co`)](https://tools.hanzilla.co) · [StatementSheet (Bank PDF → Excel)](https://statements.hanzilla.co) · [BookBridge (CSV → QuickBooks `.qbo`)](https://qboconvert.hanzilla.co) · [SuperbillLocal (Zero-PHI Superbills)](https://superbill.hanzilla.co) · [RentRollSheet](https://rentroll.hanzilla.co) · [ASC842Sheet](https://asc842.hanzilla.co) · [CashFlow13Week](https://cashflow13.hanzilla.co) · [CapSheet](https://capsheet.hanzilla.co) · [CostSegSheet](https://costseg.hanzilla.co)

### What It Computes

1. **FinCEN Form 114 (FBAR) Aggregate Peak Engine (`fbar`):** Exact integer-cent conversion across **17 U.S. Treasury Bureau of the Fiscal Service Dec 31 FX rates** (`USD`, `EUR`, `GBP`, `CAD`, `AUD`, `JPY`, `CHF`, `SGD`, `HKD`, `CNY`, `MXN`, `INR`, `BRL`, `KRW`, `NZD`, `AED`, `THB`) plus per-account custom Treasury FX overrides. Enforces the strict **`> $10,000.00`** aggregate peak trigger (`$10,000.00` NO vs. `$10,000.01` YES), **100% joint** and **100% signature-authority** attribution, **direct foreign stock** exclusion from FBAR, the **`>= 25` accounts FinCEN Box 14a** special reporting flag, and statutory **Bittner `$16,536`/form** non-willful & willful (`max($165,353, 50% peak)`) penalty exposure.
2. **IRS Form 8938 (FATCA) 4-Tier Matrix (`fatca`):** Evaluates all four statutory filing tiers — **Living in U.S. Single/MFS/HOH (`$50K` Year-End / `$75K` Peak)**, **Living in U.S. MFJ (`$100K` / `$150K`)**, **Living Abroad Single/MFS/HOH (`$200K` / `$300K`)**, and **Living Abroad MFJ (`$400K` / `$600K`)** — automatically excluding signature-authority-only corporate accounts while including direct foreign stock/private equity held outside a financial account (Part VI), plus IRC §6038D `$10,000` initial / `$50,000` continuation penalty flags.
3. **2026 Form 2555 (`$132,900` Cap) 330-Full-Day PPT Optimizer & Foreign Housing Exclusion (`ppt`):** Enforces strict **IRS Pub. 54** partial travel-day disqualification (both arrival and departure days touching U.S. soil are disqualified) with the **`<24h` international airspace transit exception**, scans every overlapping 365-day window in $O(N)$ prefix sums to maximize 2026 overlap days and prorated **`$132,900`** FEIE (Rev. Proc. 2025-32), supports Bona Fide Residence (BFR), and computes the **2026 Foreign Housing Exclusion** (`$21,264` 16% base / `$39,870` 30% standard cap + 10 IRS high-cost city overrides + custom city override).
4. **IRC §911(f) FEIE Stacking Rule vs. Form 1116 FTC Optimizer (`feie-ftc`):** Computes exact **IRC §911(f) stacking surtax** (`Tax(RemainingTaxable + Exclusion) - Tax(Exclusion)`), **IRC §911(d)(6)** scaled partial FTC on unexcluded wages, strict **IRC §904 General vs. Passive basket separation** (excess General foreign tax never offsets Passive U.S. tax), **10-year FTC carryforward**, **refundable Additional Child Tax Credit (`$1,700`/child)** preservation under Form 1116 vs. barred under Form 2555 (IRC §24(d)(1)(B)), Roth IRA eligible earned income, and the **IRC §911(e)(2) 5-year FEIE revocation lock-in warning**.
5. **Built-In Synthetic Presets (`sample`):** Ships 4 synthetic 2026 test scenarios (`london-europe-expat`, `dubai-zero-tax-nomad`, `us-resident-fatca-50k`, `cpa-25-plus-accounts`) ready for `--demo`, `--preset`, or `--input`.

## Quickstart

Requires Node.js `>= 18.0.0` (zero external dependencies — no `npm install` needed).

```bash
# 1. Run built-in 2026 demo scenario (Markdown report)
node bin/cli.mjs --demo

# 2. Structured JSON (exact integer cents) or RFC-4180 CSV summary
node bin/cli.mjs --demo --json
node bin/cli.mjs --demo --csv

# 3. Run against a local JSON file (or '-' for stdin)
node bin/cli.mjs --input samples/london-europe-expat.json
node bin/cli.mjs --input samples/dubai-zero-tax-nomad.json --json
node bin/cli.mjs --input samples/us-resident-fatca-50k.json --csv -o out/summary.csv

# 4. Run individual compliance modules
node bin/cli.mjs fbar --input samples/cpa-25-plus-accounts.json --csv
node bin/cli.mjs fatca --preset us-resident-fatca-50k --json
node bin/cli.mjs ppt --preset london-europe-expat
node bin/cli.mjs feie-ftc --preset dubai-zero-tax-nomad

# 5. Profile overrides & CI compliance guardrails (exit code 2 on trigger)
node bin/cli.mjs --input samples/london-europe-expat.json --residency us --filing-status single
node bin/cli.mjs --input samples/us-resident-fatca-50k.json --fail-on-fbar --fail-on-8938

# 6. Export a starter JSON template & print full help
node bin/cli.mjs sample --preset london-europe-expat > my-2026-foreign-tax.json
node bin/cli.mjs --help
```

## Verified Example Output (`node bin/cli.mjs --demo`)

```markdown
# 2026 Foreign Tax & Expat Compliance Report — US Expat — London, UK (Single)

- **Tax Year:** 2026 | **Filing Status:** SINGLE | **Residency:** ABROAD
- **Executive Verdict:** FBAR **REQUIRED** ($164,820.00) · Form 8938 **NOT REQUIRED** · FEIE PPT **PPT_330_CALENDAR** (365d) · Strategy **FTC**

## 1. FinCEN Form 114 (FBAR) — US Expat — London, UK (Single)

- **Filing Status:** **FILING REQUIRED (Aggregate Peak > $10,000.00)**
- **Aggregate Peak USD Value:** **$164,820.00** (Threshold: $10,000.00 · Delta: $154,820.00)
- **Aggregate Year-End USD Value:** $136,000.00
- **Accounts:** 5 FBAR-reportable / 5 entered (Joint: 1 · Signature-Only: 0)
- **FinCEN Box 14a (25+ Accounts Rule):** No
- **Statutory Penalty Exposure (if unfiled):** Non-Willful **$16,536.00**/form (Bittner rule) | Willful Max **$165,353.00** (max of $165,353 or 50% peak)

| Institution | Country | Type | Ownership | Currency | FX Rate | Peak Local | Peak USD | Year-End USD | FBAR | 8938 |
| --- | --- | --- | --- | :---: | ---: | ---: | ---: | ---: | :---: | :---: |
| Barclays UK Premier Current | United Kingdom | bank | sole | GBP | 0.798 | GBP 39,900.00 | $50,000.00 | $36,000.00 | YES | YES |
| Hargreaves Lansdown Stocks & Shares ISA | United Kingdom | securities | joint | GBP | 0.798 | GBP 34,713.00 | $43,500.00 | $40,000.00 | YES | YES |
| Aviva UK Workplace Pension (SIPP) | United Kingdom | pension | sole | GBP | 0.798 | GBP 25,536.00 | $32,000.00 | $31,000.00 | YES | YES |
| Wise Europe EUR Multi-Currency | Belgium | bank | sole | EUR | 0.961 | EUR 23,544.50 | $24,500.00 | $16,000.00 | YES | YES |
| UBS Switzerland Savings Account | Switzerland | bank | sole | CHF | 0.904 | CHF 13,397.28 | $14,820.00 | $13,000.00 | YES | YES |

## 2. IRS Form 8938 (FATCA) — US Expat — London, UK (Single)

- **Active Filing Tier:** **Living Abroad — Single / MFS / HOH** (Year-End > $200,000.00 OR Peak > $300,000.00)
- **Filing Verdict:** **NOT REQUIRED (Below Year-End & Peak Thresholds)**
- **Aggregate Year-End Value:** **$136,000.00** (Within $200,000.00) | **Aggregate Peak Value:** **$164,820.00** (Within $300,000.00)

## 3. 2026 Form 2555 Physical Presence Test (330-Day PPT) & Foreign Housing Exclusion

- **Qualification Basis:** **PPT_330_CALENDAR** (Qualifies for FEIE: **YES**)
- **Calendar 2026 Full Foreign Days:** **336** / 365 (Disqualified US/Travel Days: 29 · Passes Calendar PPT: YES)
- **2026 Prorated FEIE Cap (Rev. Proc. 2025-32 max $132,900.00):** **$132,900.00** (365/365 days)
- **Foreign Housing Exclusion (London, United Kingdom):** Cap **$86,600.00** | Base (16%) **$21,264.00** | Eligible Exclusion **$30,736.00**

## 4. IRC §911(f) FEIE Stacking vs. Form 1116 Foreign Tax Credit (FTC) Optimizer

- **Recommended Strategy:** **FORM 1116 FTC WINS** (Annual Advantage: **$4,505.10**)
- **Pre-Credit US Ordinary Tax:** **$64,739.25** | **IRC §911(f) Stacking Surtax:** **+$13,597.25**
- **Path A (Form 2555 FEIE + Housing):** Net US Tax **$31,659.95** (Roth IRA Eligible Earned Income: $1,364.00)
- **Path B (Form 1116 FTC Only):** Net US Tax **$27,154.85** (10-Yr General FTC Carryforward: **$25,665.60** · Roth IRA Eligible: $165,000.00)
```

## Programmatic ESM Library API

```js
import fs from "node:fs";
import {
  calculateFbarSummary,
  calculateFeieVsFtc,
  calculateForm8938Summary,
  calculatePptAndFeieCap,
  runFullAnalysis,
} from "./src/engine.mjs";

const input = JSON.parse(fs.readFileSync("samples/london-europe-expat.json", "utf8"));
const result = runFullAnalysis(input);

console.log({
  fbarPeakUsdCents: result.fbar.aggregatePeakUsdCents,       // 16482000 ($164,820.00)
  requiresFbar: result.fbar.requiresFbarFiling,              // true
  requiresForm8938: result.form8938.requiresForm8938Filing,  // false
  fullForeignDays: result.ppt.calendarYearFullForeignDays,   // 336
  proratedFeieCapCents: result.ppt.proratedFeieCapCents,     // 13290000 ($132,900.00)
  recommended: result.feieVsFtc.recommendedStrategy,         // "FTC"
  annualSavingsCents: result.feieVsFtc.annualSavingsCents,   // 450510 ($4,505.10)
});
```

## Important Non-CPA, Non-Tax & Non-Legal Disclaimer

`fbar114-form8938-feie2555-cli` is an **offline mathematical compliance preparation and scenario-modeling utility** — it is **not** a Certified Public Accountant (CPA), Enrolled Agent (EA), tax attorney, law firm, or authorized IRS/FinCEN e-filing provider, and nothing produced by this tool constitutes tax, legal, accounting, or immigration advice.

- **Official FX Rates & Asset Scope:** Always verify final year-end foreign exchange rates published by the **U.S. Treasury Bureau of the Fiscal Service** (December 31 rates for FBAR / Form 8938) and confirm edge-case classifications (foreign pensions, PFIC / Form 8621, Form 3520 / 3520-A foreign trusts, Form 5471 CFCs, hybrid crypto-fiat exchanges under FinCEN Notice 2020-2, and community-property or non-spouse joint ownership).
- **Residency, Treaties & Special Elections:** Form 2555 Bona Fide Residence, Physical Presence Test waivers (IRC §911(d)(4)), totalization agreements (self-employment tax), Net Investment Income Tax (3.8% NIIT), Alternative Minimum Tax (AMT), state residency conformity (e.g., California does not conform to FEIE), and IRC §911(e)(2) 5-year FEIE revocation rules require individualized review with a qualified international tax advisor.
- **No Warranty:** All records in `samples/` and built-in presets are 100% synthetic fictional test data. Verify all calculations before filing FinCEN Form 114 (BSA E-Filing) or IRS Forms 1040, 8938, 2555, and 1116.

## Running Tests

```bash
npm test
# or
node --test
```

## Related Tools

- **[ForeignTaxSheet Web Workbench (`https://fbar8938.hanzilla.co`)](https://fbar8938.hanzilla.co)** — Interactive 100% browser-local FBAR, Form 8938, 330-day PPT optimizer, and FEIE vs. Form 1116 FTC workbench with Excel (`.xlsx`) & PDF exports.
- **[Hanzilla Offline Finance & Dev Tools (`https://tools.hanzilla.co`)](https://tools.hanzilla.co)** — Complete directory of zero-upload local-first B2B finance, tax, and engineering tools.

## License

MIT — see [LICENSE](LICENSE).
