import {
  FBAR_THRESHOLD_CENTS,
  FEIE_2026_MAX_CENTS,
  formatLocalCurrency,
  formatUsdExact,
} from "./engine.mjs";

function csvCell(v) {
  const s = v === null || v === undefined ? "" : String(v);
  if (/[",\r\n]/.test(s)) {
    return `"${s.replaceAll('"', '""')}"`;
  }
  return s;
}

function toCsv(headers, rows) {
  const lines = [headers.map(csvCell).join(",")];
  for (const row of rows) {
    lines.push(row.map(csvCell).join(","));
  }
  return lines.join("\n") + "\n";
}

function centsToDecimal(cents) {
  return (cents / 100).toFixed(2);
}

// ============================================================================
// MARKDOWN FORMATTERS
// ============================================================================

export function formatFbarMarkdown(profile, fbar) {
  const status = fbar.requiresFbarFiling
    ? "**FILING REQUIRED (Aggregate Peak > $10,000.00)**"
    : "**NOT REQUIRED (Aggregate Peak <= $10,000.00)**";
  const box14a = fbar.triggers25AccountRule
    ? "**YES (>= 25 reportable accounts — FinCEN Box 14a special reporting rule)**"
    : "No";

  const lines = [
    `## 1. FinCEN Form 114 (FBAR) — ${profile.taxpayerLabel}`,
    "",
    `- **Filing Status:** ${status}`,
    `- **Aggregate Peak USD Value:** **${formatUsdExact(fbar.aggregatePeakUsdCents)}** (Threshold: ${formatUsdExact(FBAR_THRESHOLD_CENTS)} · Delta: ${formatUsdExact(fbar.distanceFromThresholdCents)})`,
    `- **Aggregate Year-End USD Value:** ${formatUsdExact(fbar.aggregateYearEndUsdCents)}`,
    `- **Accounts:** ${fbar.fbarAccountCount} FBAR-reportable / ${fbar.totalAccountsEntered} entered (Joint: ${fbar.jointAccountCount} · Signature-Only: ${fbar.signatureOnlyAccountCount})`,
    `- **FinCEN Box 14a (25+ Accounts Rule):** ${box14a}`,
    `- **Statutory Penalty Exposure (if unfiled):** Non-Willful **${formatUsdExact(fbar.nonWillfulPenaltyPerFormCents)}**/form (Bittner rule) | Willful Max **${formatUsdExact(fbar.willfulPenaltyMaxCents)}** (max of $165,353 or 50% peak)`,
    "",
    "| Institution | Country | Type | Ownership | Currency | FX Rate | Peak Local | Peak USD | Year-End USD | FBAR | 8938 |",
    "| --- | --- | --- | --- | :---: | ---: | ---: | ---: | ---: | :---: | :---: |",
  ];

  for (const a of fbar.accounts) {
    const fxLabel = a.isCustomFx
      ? `${a.effectiveFxRatePerUsd} (custom)`
      : String(a.effectiveFxRatePerUsd);
    lines.push(
      `| ${a.input.institutionName} | ${a.input.country} | ${a.input.accountType} | ${a.input.ownershipType} | ${a.input.currency} | ${fxLabel} | ${formatLocalCurrency(a.input.peakBalanceLocal, a.input.currency)} | ${formatUsdExact(a.peakUsdCents)} | ${formatUsdExact(a.yearEndUsdCents)} | ${a.fbarReportable ? "YES" : "NO"} | ${a.form8938Reportable ? "YES" : "NO"} |`
    );
  }

  return lines.join("\n");
}

export function formatForm8938Markdown(profile, form8938) {
  const status = form8938.requiresForm8938Filing
    ? "**FILING REQUIRED (IRS Form 8938 attached to Form 1040)**"
    : "**NOT REQUIRED (Below Year-End & Peak Thresholds)**";

  const lines = [
    `## 2. IRS Form 8938 (FATCA) — ${profile.taxpayerLabel}`,
    "",
    `- **Active Filing Tier:** **${form8938.activeTier.label}** (Year-End > ${formatUsdExact(form8938.activeTier.yearEndThresholdCents)} OR Peak > ${formatUsdExact(form8938.activeTier.peakThresholdCents)})`,
    `- **Filing Verdict:** ${status}`,
    `- **Form 8938 Reportable Assets:** ${form8938.reportableAssetCount} (Excluded Signature-Only: ${form8938.excludedSignatureCount} · Direct Foreign Stock Part VI: ${form8938.directForeignStockCount})`,
    `- **Aggregate Year-End Value:** **${formatUsdExact(form8938.aggregateYearEndUsdCents)}** (${form8938.exceedsYearEndThreshold ? "EXCEEDS" : "Within"} ${formatUsdExact(form8938.activeTier.yearEndThresholdCents)})`,
    `- **Aggregate Peak Value:** **${formatUsdExact(form8938.aggregatePeakUsdCents)}** (${form8938.exceedsPeakThreshold ? "EXCEEDS" : "Within"} ${formatUsdExact(form8938.activeTier.peakThresholdCents)})`,
    `- **Penalty Exposure (IRC §6038D):** Initial **${formatUsdExact(form8938.failureToFileInitialPenaltyCents)}** + up to **${formatUsdExact(form8938.failureToFileMaxContinuationPenaltyCents)}** continuation`,
    "",
    "| Tier | Residency | Filing Group | Year-End Threshold | Peak Threshold | Active |",
    "| --- | --- | --- | ---: | ---: | :---: |",
  ];

  for (const tier of form8938.allTiers) {
    const isActive = tier.id === form8938.activeTier.id ? "**ACTIVE**" : "";
    lines.push(
      `| ${tier.label} | ${tier.residencyStatus.toUpperCase()} | ${tier.filingStatusGroup} | ${formatUsdExact(tier.yearEndThresholdCents)} | ${formatUsdExact(tier.peakThresholdCents)} | ${isActive} |`
    );
  }

  return lines.join("\n");
}

export function formatPptMarkdown(profile, ppt) {
  const lines = [
    `## 3. 2026 Form 2555 Physical Presence Test (330-Day PPT) & Foreign Housing Exclusion`,
    "",
    `- **Qualification Basis:** **${ppt.qualificationBasis}** (Qualifies for FEIE: **${ppt.qualifiesForFeie ? "YES" : "NO"}**)`,
    `- **Calendar ${ppt.taxYear} Full Foreign Days:** **${ppt.calendarYearFullForeignDays}** / 365 (Disqualified US/Travel Days: ${ppt.calendarYearDisqualifiedDays} · Passes Calendar PPT: ${ppt.passesCalendarYearPpt ? "YES" : "NO"})`,
    `- **Optimal 365-Day Sliding Window:** \`${ppt.optimalWindow.startDate}\` to \`${ppt.optimalWindow.endDate}\` (${ppt.optimalWindow.fullForeignDaysInWindow} foreign days · Margin: ${ppt.optimalWindow.marginDays >= 0 ? "+" : ""}${ppt.optimalWindow.marginDays}d · ${ppt.taxYear} Overlap: ${ppt.optimalWindow.qualifyingDaysIn2026}d)`,
    `- **2026 Prorated FEIE Cap (Rev. Proc. 2025-32 max ${formatUsdExact(FEIE_2026_MAX_CENTS)}):** **${formatUsdExact(ppt.proratedFeieCapCents)}** (${ppt.effectiveQualifyingDaysIn2026}/365 days)`,
    `- **Foreign Housing Exclusion (${ppt.housingCityLabel}):** Cap **${formatUsdExact(ppt.proratedHousingCapCents)}** | Base (16%) **${formatUsdExact(ppt.proratedHousingBaseCents)}** | Eligible Exclusion **${formatUsdExact(ppt.eligibleHousingExclusionCents)}**`,
  ];

  if (ppt.trips.length > 0) {
    lines.push(
      "",
      "| Trip | Depart to US | Return Abroad | Span | Disq. in 2026 | Travel Days | Note |",
      "| --- | :---: | :---: | ---: | ---: | ---: | --- |"
    );
    for (const t of ppt.trips) {
      lines.push(
        `| ${t.trip.label} | ${t.trip.departureToUsDate} | ${t.trip.returnAbroadDate} | ${t.totalCalendarDaysSpan} | ${t.disqualifiedDaysIn2026} | ${t.travelDaysDisqualified} | ${t.note} |`
      );
    }
  } else {
    lines.push("", "_No US trips recorded._");
  }

  return lines.join("\n");
}

export function formatFeieVsFtcMarkdown(profile, comp) {
  const verdict =
    comp.recommendedStrategy === "FTC"
      ? `**FORM 1116 FTC WINS** (Annual Advantage: **${formatUsdExact(comp.annualSavingsCents)}**)`
      : comp.recommendedStrategy === "FEIE"
      ? `**FORM 2555 FEIE WINS** (Annual Advantage: **${formatUsdExact(comp.annualSavingsCents)}**)`
      : "**TIE (Current-Year Net US Tax Equal)**";

  const lines = [
    `## 4. IRC §911(f) FEIE Stacking vs. Form 1116 Foreign Tax Credit (FTC) Optimizer`,
    "",
    `- **Recommended Strategy:** ${verdict}`,
    `- **Worldwide Gross / Taxable Income:** ${formatUsdExact(comp.worldwideGrossIncomeCents)} gross · ${formatUsdExact(comp.standardDeductionCents)} std. ded. (${profile.filingStatus.toUpperCase()}) · **${formatUsdExact(comp.worldwideTaxableIncomeCents)}** taxable`,
    `- **Pre-Credit US Ordinary Tax:** **${formatUsdExact(comp.preCreditUsTaxCents)}**`,
    `- **IRC §911(f) Stacking Surtax:** **+${formatUsdExact(comp.feieStackingSurtaxCents)}** (Stacked ${formatUsdExact(comp.feieStackedTaxBeforePartialFtcCents)} vs. Naive ${formatUsdExact(comp.feieNaiveNoStackingTaxCents)})`,
  ];

  if (comp.revocationLockWarning) {
    lines.push(
      `- **WARNING (IRC §911(e)(2) 5-Year Revocation Lock):** Taxpayer previously claimed FEIE; switching to Form 1116 FTC revokes FEIE for 5 tax years without IRS consent.`
    );
  }

  lines.push(
    "",
    "| Metric | Path A: Form 2555 FEIE + Housing | Path B: Form 1116 FTC Only |",
    "| --- | ---: | ---: |",
    `| Form 2555 FEIE Exclusion Applied | ${formatUsdExact(comp.feieExclusionAppliedCents)} | $0.00 |`,
    `| Foreign Housing Exclusion Applied | ${formatUsdExact(comp.housingExclusionAppliedCents)} | $0.00 |`,
    `| Total Form 2555 Exclusion | ${formatUsdExact(comp.totalForm2555ExclusionCents)} | $0.00 |`,
    `| Remaining Taxable Income | ${formatUsdExact(comp.feieRemainingTaxableIncomeCents)} | ${formatUsdExact(comp.worldwideTaxableIncomeCents)} |`,
    `| Stacked US Tax Before FTC | ${formatUsdExact(comp.feieStackedTaxBeforePartialFtcCents)} | ${formatUsdExact(comp.preCreditUsTaxCents)} |`,
    `| General Basket FTC Limit / Allowed | — | ${formatUsdExact(comp.ftcGeneralLimitationCents)} / ${formatUsdExact(comp.ftcGeneralAllowedCents)} |`,
    `| Passive Basket FTC Limit / Allowed | — | ${formatUsdExact(comp.ftcPassiveLimitationCents)} / ${formatUsdExact(comp.ftcPassiveAllowedCents)} |`,
    `| Total Foreign Tax Credit Applied | ${formatUsdExact(comp.feieAllowedPartialFtcCents)} (scaled) | ${formatUsdExact(comp.ftcTotalCreditAppliedCents)} |`,
    `| 10-Yr General FTC Carryforward | $0.00 | ${formatUsdExact(comp.ftcGeneralExcessCarryforwardCents)} |`,
    `| 10-Yr Passive FTC Carryforward | $0.00 | ${formatUsdExact(comp.ftcPassiveExcessCarryforwardCents)} |`,
    `| CTC / Refundable ACTC Benefit | ${formatUsdExact(comp.feieActcAllowedCents)} (ACTC barred) | ${formatUsdExact(comp.ftcCtcAndActcBenefitCents)} |`,
    `| **Net US Tax Owed / (Refund)** | **${formatUsdExact(comp.feieNetUsTaxCents)}** | **${formatUsdExact(comp.ftcNetUsTaxOrRefundCents)}** |`,
    `| Roth IRA Eligible Earned Income | ${formatUsdExact(comp.feieRothIraEligibleEarnedIncomeCents)} | ${formatUsdExact(comp.ftcRothIraEligibleEarnedIncomeCents)} |`
  );

  return lines.join("\n");
}

export function formatFullReportMarkdown(analysis) {
  const { profile, fbar, form8938, ppt, feieVsFtc } = analysis;
  const header = [
    `# 2026 Foreign Tax & Expat Compliance Report — ${profile.taxpayerLabel}`,
    "",
    `- **Tax Year:** ${profile.taxYear} | **Filing Status:** ${profile.filingStatus.toUpperCase()} | **Residency:** ${profile.residencyStatus.toUpperCase()}`,
    `- **Executive Verdict:** FBAR **${fbar.requiresFbarFiling ? "REQUIRED" : "NOT REQUIRED"}** (${formatUsdExact(fbar.aggregatePeakUsdCents)}) · Form 8938 **${form8938.requiresForm8938Filing ? "REQUIRED" : "NOT REQUIRED"}** · FEIE PPT **${ppt.qualificationBasis}** (${ppt.effectiveQualifyingDaysIn2026}d) · Strategy **${feieVsFtc.recommendedStrategy}**`,
    "",
  ].join("\n");

  return [
    header,
    formatFbarMarkdown(profile, fbar),
    "",
    formatForm8938Markdown(profile, form8938),
    "",
    formatPptMarkdown(profile, ppt),
    "",
    formatFeieVsFtcMarkdown(profile, feieVsFtc),
    "",
    "> _Offline calculation utility only — not CPA, tax, or legal advice. Interactive browser-local workbench: https://fbar8938.hanzilla.co_",
    "",
  ].join("\n");
}

// ============================================================================
// CSV FORMATTERS (RFC-4180)
// ============================================================================

export function formatFbarCsv(fbar) {
  const headers = [
    "id",
    "institution_name",
    "country",
    "account_number_masked",
    "account_type",
    "ownership_type",
    "currency",
    "fx_rate_per_usd",
    "is_custom_fx",
    "peak_balance_local",
    "year_end_balance_local",
    "peak_usd",
    "year_end_usd",
    "fbar_reportable",
    "fbar_counted_peak_usd",
    "form8938_reportable",
    "form8938_counted_peak_usd",
    "form8938_counted_year_end_usd",
  ];
  const rows = fbar.accounts.map((a) => [
    a.input.id,
    a.input.institutionName,
    a.input.country,
    a.input.accountNumberMasked,
    a.input.accountType,
    a.input.ownershipType,
    a.input.currency,
    a.effectiveFxRatePerUsd,
    a.isCustomFx,
    a.input.peakBalanceLocal,
    a.input.yearEndBalanceLocal,
    centsToDecimal(a.peakUsdCents),
    centsToDecimal(a.yearEndUsdCents),
    a.fbarReportable,
    centsToDecimal(a.fbarCountedPeakCents),
    a.form8938Reportable,
    centsToDecimal(a.form8938CountedPeakCents),
    centsToDecimal(a.form8938CountedYearEndCents),
  ]);
  return toCsv(headers, rows);
}

export function formatForm8938Csv(form8938) {
  const headers = [
    "tier_id",
    "tier_label",
    "residency_status",
    "filing_status_group",
    "year_end_threshold_usd",
    "peak_threshold_usd",
    "is_active_tier",
    "aggregate_year_end_usd",
    "aggregate_peak_usd",
    "requires_form_8938",
  ];
  const rows = form8938.allTiers.map((t) => {
    const active = t.id === form8938.activeTier.id;
    return [
      t.id,
      t.label,
      t.residencyStatus,
      t.filingStatusGroup,
      centsToDecimal(t.yearEndThresholdCents),
      centsToDecimal(t.peakThresholdCents),
      active,
      active ? centsToDecimal(form8938.aggregateYearEndUsdCents) : "",
      active ? centsToDecimal(form8938.aggregatePeakUsdCents) : "",
      active ? form8938.requiresForm8938Filing : "",
    ];
  });
  return toCsv(headers, rows);
}

export function formatPptCsv(ppt) {
  const headers = [
    "trip_id",
    "label",
    "departure_to_us_date",
    "return_abroad_date",
    "is_airspace_transit_only",
    "total_calendar_days_span",
    "disqualified_days_in_tax_year",
    "travel_days_disqualified",
    "note",
  ];
  const rows = ppt.trips.map((t) => [
    t.trip.id,
    t.trip.label,
    t.trip.departureToUsDate,
    t.trip.returnAbroadDate,
    Boolean(t.trip.isAirspaceTransitOnly),
    t.totalCalendarDaysSpan,
    t.disqualifiedDaysIn2026,
    t.travelDaysDisqualified,
    t.note,
  ]);
  return toCsv(headers, rows);
}

export function formatFeieVsFtcCsv(comp) {
  const headers = ["metric", "feie_form_2555_usd", "ftc_form_1116_usd"];
  const rows = [
    ["worldwide_gross_income", centsToDecimal(comp.worldwideGrossIncomeCents), centsToDecimal(comp.worldwideGrossIncomeCents)],
    ["standard_deduction", centsToDecimal(comp.standardDeductionCents), centsToDecimal(comp.standardDeductionCents)],
    ["worldwide_taxable_income", centsToDecimal(comp.worldwideTaxableIncomeCents), centsToDecimal(comp.worldwideTaxableIncomeCents)],
    ["pre_credit_us_tax", centsToDecimal(comp.preCreditUsTaxCents), centsToDecimal(comp.preCreditUsTaxCents)],
    ["feie_exclusion_applied", centsToDecimal(comp.feieExclusionAppliedCents), "0.00"],
    ["housing_exclusion_applied", centsToDecimal(comp.housingExclusionAppliedCents), "0.00"],
    ["total_form_2555_exclusion", centsToDecimal(comp.totalForm2555ExclusionCents), "0.00"],
    ["feie_naive_no_stacking_tax", centsToDecimal(comp.feieNaiveNoStackingTaxCents), ""],
    ["feie_stacked_tax_before_ftc", centsToDecimal(comp.feieStackedTaxBeforePartialFtcCents), centsToDecimal(comp.preCreditUsTaxCents)],
    ["feie_stacking_surtax", centsToDecimal(comp.feieStackingSurtaxCents), "0.00"],
    ["ftc_general_limitation", "", centsToDecimal(comp.ftcGeneralLimitationCents)],
    ["ftc_general_allowed", "", centsToDecimal(comp.ftcGeneralAllowedCents)],
    ["ftc_general_carryforward", "0.00", centsToDecimal(comp.ftcGeneralExcessCarryforwardCents)],
    ["ftc_passive_limitation", "", centsToDecimal(comp.ftcPassiveLimitationCents)],
    ["ftc_passive_allowed", "", centsToDecimal(comp.ftcPassiveAllowedCents)],
    ["ftc_passive_carryforward", "0.00", centsToDecimal(comp.ftcPassiveExcessCarryforwardCents)],
    ["total_ftc_applied", centsToDecimal(comp.feieAllowedPartialFtcCents), centsToDecimal(comp.ftcTotalCreditAppliedCents)],
    ["ctc_and_actc_benefit", centsToDecimal(comp.feieActcAllowedCents), centsToDecimal(comp.ftcCtcAndActcBenefitCents)],
    ["net_us_tax_or_refund", centsToDecimal(comp.feieNetUsTaxCents), centsToDecimal(comp.ftcNetUsTaxOrRefundCents)],
    ["roth_ira_eligible_earned_income", centsToDecimal(comp.feieRothIraEligibleEarnedIncomeCents), centsToDecimal(comp.ftcRothIraEligibleEarnedIncomeCents)],
    ["recommended_strategy", comp.recommendedStrategy, comp.recommendedStrategy],
    ["annual_savings", centsToDecimal(comp.annualSavingsCents), centsToDecimal(comp.annualSavingsCents)],
  ];
  return toCsv(headers, rows);
}

export function formatFullSummaryCsv(analysis) {
  const { profile, fbar, form8938, ppt, feieVsFtc } = analysis;
  const headers = ["section", "metric", "value"];
  const rows = [
    ["profile", "taxpayer_label", profile.taxpayerLabel],
    ["profile", "tax_year", profile.taxYear],
    ["profile", "filing_status", profile.filingStatus],
    ["profile", "residency_status", profile.residencyStatus],
    ["fbar", "fbar_account_count", fbar.fbarAccountCount],
    ["fbar", "aggregate_peak_usd", centsToDecimal(fbar.aggregatePeakUsdCents)],
    ["fbar", "aggregate_year_end_usd", centsToDecimal(fbar.aggregateYearEndUsdCents)],
    ["fbar", "requires_fbar_filing", fbar.requiresFbarFiling],
    ["fbar", "triggers_25_account_box_14a", fbar.triggers25AccountRule],
    ["fbar", "non_willful_penalty_per_form_usd", centsToDecimal(fbar.nonWillfulPenaltyPerFormCents)],
    ["fbar", "willful_penalty_max_usd", centsToDecimal(fbar.willfulPenaltyMaxCents)],
    ["form8938", "active_tier_id", form8938.activeTier.id],
    ["form8938", "reportable_asset_count", form8938.reportableAssetCount],
    ["form8938", "excluded_signature_only_count", form8938.excludedSignatureCount],
    ["form8938", "aggregate_year_end_usd", centsToDecimal(form8938.aggregateYearEndUsdCents)],
    ["form8938", "aggregate_peak_usd", centsToDecimal(form8938.aggregatePeakUsdCents)],
    ["form8938", "requires_form_8938_filing", form8938.requiresForm8938Filing],
    ["form8938", "initial_penalty_usd", centsToDecimal(form8938.failureToFileInitialPenaltyCents)],
    ["ppt_2555", "qualification_basis", ppt.qualificationBasis],
    ["ppt_2555", "calendar_year_full_foreign_days", ppt.calendarYearFullForeignDays],
    ["ppt_2555", "optimal_window_start", ppt.optimalWindow.startDate],
    ["ppt_2555", "optimal_window_end", ppt.optimalWindow.endDate],
    ["ppt_2555", "effective_qualifying_days_in_year", ppt.effectiveQualifyingDaysIn2026],
    ["ppt_2555", "prorated_feie_cap_usd", centsToDecimal(ppt.proratedFeieCapCents)],
    ["ppt_2555", "eligible_housing_exclusion_usd", centsToDecimal(ppt.eligibleHousingExclusionCents)],
    ["feie_vs_ftc", "pre_credit_us_tax_usd", centsToDecimal(feieVsFtc.preCreditUsTaxCents)],
    ["feie_vs_ftc", "feie_stacking_surtax_usd", centsToDecimal(feieVsFtc.feieStackingSurtaxCents)],
    ["feie_vs_ftc", "feie_net_us_tax_usd", centsToDecimal(feieVsFtc.feieNetUsTaxCents)],
    ["feie_vs_ftc", "ftc_general_allowed_usd", centsToDecimal(feieVsFtc.ftcGeneralAllowedCents)],
    ["feie_vs_ftc", "ftc_passive_allowed_usd", centsToDecimal(feieVsFtc.ftcPassiveAllowedCents)],
    ["feie_vs_ftc", "ftc_general_carryforward_usd", centsToDecimal(feieVsFtc.ftcGeneralExcessCarryforwardCents)],
    ["feie_vs_ftc", "ftc_net_us_tax_or_refund_usd", centsToDecimal(feieVsFtc.ftcNetUsTaxOrRefundCents)],
    ["feie_vs_ftc", "recommended_strategy", feieVsFtc.recommendedStrategy],
    ["feie_vs_ftc", "annual_savings_usd", centsToDecimal(feieVsFtc.annualSavingsCents)],
    ["feie_vs_ftc", "revocation_lock_warning", feieVsFtc.revocationLockWarning],
  ];
  return toCsv(headers, rows);
}
