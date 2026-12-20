# Phase 3 quality audit

Scope: documentation and reporting only. No model was retrained, no experiment rerun, no prediction changed, and the hold-out was not evaluated again. Checks were done by reading the saved tables (T14, T20–T29), the executed notebook (cells and stored outputs) and the Phase 3 report, and by scripts that compare report numbers with the tables. Backups of the pre-audit notebook and report were kept outside the project in `/tmp` (not deliverables).

## 1. Checks passed
| # | Check | How it was done | Result |
|---|---|---|---|
| 1 | Headline metrics match tables | Script compared 153 report values with T20 (83 cells of the section 3 table), T26 (validation and hold-out values, 7 hold-out CIs), T28/T29 (tier, tenure, handset, revenue figures), T21 (paired differences, p-values), T23 and T27 (scenario figures) | 148 matched at the stated precision; 5 differed (see 2.1) and were corrected |
| 2 | Hold-out was used once | Searched all Phase 3 code cells for hold-out references: `hold` is created in the Phase 2 split cell (46); within Phase 3 it is referenced only in cell 75 (`HOLD`, `final_holdout_eval`, called once, guarded by `HOLD_USED`); cells 76 and 78 reuse the stored hold-out scores of that single call (static search; not re-run) | Passed |
| 3 | Preprocessing fit on training rows only | Read `make_pipeline` and `fit_predict`: all steps sit inside the pipeline fitted on training indices (static reading; no re-run) | Passed |
| 4 | F2 = 105 features and policy-compliant | Rebuilt F2 from T14 (83 permitted raw excluding `eqpdays` + 22 permitted engineered = 105, no duplicates) and compared with the printed notebook count; checked zero overlap with excluded or conditional features, `churn` and `Customer_ID`; confirmed `iwylis_vce_Mean` is conditional and absent from F1/F2 (notebook assertion in cell 55) | Passed. Note: the rebuild uses T14, not the in-memory list; the notebook's own assertions and the printed 105 agree |
| 5 | Conditional engineered features not in F2 | Read `FeatureBuilder`: conditional raw columns are used only by `care_per_100min`, `active_sub_ratio`, `adj_rev_ratio` | Passed |
| 6 | Prior-adjusted scenarios are labelled hypothetical with assumptions | Read report section 5, searched the Phase 3 notebook cells and T23 (status column present) | Passed (T27 lacks a status column; see 2.5) |
| 7 | Segment tier counts | T28: tier n sums to 80,000; top-decile size = 8,000 | Passed |
| 8 | Selection rule applied as declared | Read the rule in notebook markdown cell 54 (placed before the results) and confirmed T24 marks HG-F2 as the single selected run; did not independently recompute the selection | Passed |

## 2. Issues identified and corrections made
1. **Four small numeric errors in the report** (rounding or transcription): hold-out F1 at 0.5 was 0.639, table value 0.63846, corrected to 0.638; share of customers with handsets of 301–400 days was 20.9%, table 20.848, corrected to 20.8%; top-5% high-revenue churn share was 77.1%, table 77.15, corrected to 77.2%. Hold-out precision@10 0.7605 and its CI upper bound 0.7785 were first left as 0.761 and 0.779; superseded in the follow-up audit (section A), where they are quoted as 0.7605 and 0.7785. The baseline revenue "about 58" was made precise: 58.7.
2. **Validation protocol was ambiguous.** The report and notebook said "10-fold CV". The actual design is `RepeatedStratifiedKFold(n_splits=5, n_repeats=2, random_state=42)`: 10 train/test splits of 64,000/16,000 rows, each row tested once per repeat, estimates not independent. Report intro, section 3 and table headers, and notebook markdown cell 59 now say this. Printed output strings in code cells that say "10 folds" were not changed because outputs are not edited; they refer to these 10 splits.
3. **Hold-out CI method was not documented.** Now stated in report section 7 and notebook cell 74: 1,000 bootstrap resamples of the 20,000 hold-out rows with replacement, seed 42, percentile 2.5/97.5, for ROC-AUC, PR-AUC, Brier and precision/lift at top 5/10/20% only; fixed fitted model, so training variability is not included; no CI for ECE, slope, recall, F1 or 0.5-threshold metrics.
4. **Calibration scope.** The report did not say that ECE, slope and decile calibration are sample-based. Now stated in report section 7 and notebook cell 74: they hold on the 49.6% case-balanced sample and are not population calibration.
5. **Segment denominators and overlap were not explicit.** Added to report section 8 and notebook cell 77: tiers disjoint over 80,000; "share of top-decile" uses 8,000; tenure, handset and revenue segments are overlapping partitions of the same customers and must not be added; revenue tertiles cover 79,707 customers (293 missing `rev_Mean`) and handset bands 79,999 (one missing `eqpdays`). The "52% in low revenue" statement now reads 52.2% (2,015 of 3,862 customers with revenue). "Flat across revenue tertiles" was softened to "varies little (1.0–3.9 points)", the actual spread in T29. Hold-out tier shares come from notebook output only; the report now says so.
6. **Scenario labelling inconsistent across tables.** T23 has a status column, T27 does not. Tables were not rewritten (they are generated by the notebook and a manual edit would diverge from it); the report now says all T27 values are hypothetical.
7. **F2 composition and Holm families** were not stated. The report now gives 84 − 1 + 22 = 105, and names the two Holm families (5 comparisons for selection, 24 per metric in T21).

Not changed: any model result, any CSV, any figure, any code cell.

## 3. Remaining limitations
- Corrected t-tests on repeated CV are approximate, and the Holm p-values printed as 0.0000 mean below 0.00005; the report says "p < 0.001".
- `completion_rate` and `fail_rate` are built from the excluded columns `complete_Mean` and `drop_blk_Mean`. This follows the Phase 2 policy ("replaced by"), so the excluded columns never enter F2 directly, but their information does enter indirectly.
- The notebook re-ran Phase 1 and Phase 2 cells during Phase 3, and the audit did not re-verify those earlier phases beyond the items above.
- The F2 rebuild in check 4 comes from T14; the audit did not execute the notebook to print the list.
- Hold-out tier churn shares exist only in notebook output, not in a saved table; saving them would need the hold-out predictions, which are not stored, and re-scoring was out of scope.
- Calibration, precision and lift are on the balanced sample. Real-world performance is unknown, and the 1–3% scenarios stay hypothetical.
- Validation (default config) and hold-out (tuned config) are different configurations; the tuned-versus-default effect was not measured on the hold-out by design.
- Unknown observation date, undocumented `iwylis_vce_Mean`, and unverified timing of the `change_*` features remain open for Company A.


---

# Follow-up audit (second pass)
Scope: documentation checks only. No model was retrained, no experiment rerun, no prediction recomputed, and the hold-out split cell (46) and hold-out scoring cell (75) were not executed. Items 2 and 3 ran notebook cells 0–44 in a throw-away copy of the project, with an assertion that no `hold` object exists; the real project files were not touched by that run.

## A. The five report values that differed from the tables (first-pass script)
| # | Report value (before) | Table value | Nature | Action | Value now in report |
|---|---|---|---|---|---|
| 1 | hold-out precision@10% 0.761 | T26 0.7605 | rounding tie, not an error | quoted at table precision | 0.7605 |
| 2 | hold-out precision@10% CI upper 0.779 | T26 0.7785 | rounding tie | quoted at table precision | 0.7785 |
| 3 | hold-out F1 at 0.5: 0.639 | T26 0.63846 | **genuine error** (rounds to 0.638) | corrected | 0.638 |
| 4 | share of customers, handsets 301–400 d: 20.9% | T28 20.848 | **genuine error** (rounds to 20.8) | corrected | 20.8% |
| 5 | top-5% high-revenue churn: 77.1% | T29 77.15 | rounding tie | set to half-up | 77.2% |

Correction to the first-pass text: it said "four small numeric errors" and listed three. The accurate count is two genuine errors (3 and 4) and three rounding ties (1, 2, 5).

**Was the comparison script rerun after the corrections? Not in the first pass.** It was rerun in this second pass (`claim_check.py` in the session scratchpad). The rerun parses the section 3 and section 7 tables directly from the report file instead of using typed-in claims, and also checks the quoted segment, revenue, paired-difference and scenario figures, using round-half-up on the 5-decimal CSV values. **Final result: 155 of 155 checks matched, 0 mismatched** (83 section-3 table cells, 38 section-7 table cells, 34 other quoted figures). This is a different, larger set than the first-pass 153 checks, so the two counts are not comparable as "148 → 155".

## B. `completion_rate` and `fail_rate`: exact formulas and policy consistency
Formulas (from `FeatureBuilder`, notebook cell 44):
- `completion_rate = complete_Mean / attempt_Mean`
- `fail_rate = drop_blk_Mean / attempt_Mean`

**Verified facts** (label-free check on the merged raw columns; no churn column or model involved):
- `complete_Mean` equals `comp_vce_Mean + comp_dat_Mean` in every row (max absolute difference 6.7e-07, 0 rows above 1e-6, no missing values).
- `drop_blk_Mean` equals `drop_vce_Mean + blck_vce_Mean + drop_dat_Mean + blck_dat_Mean` in every row (max difference 7e-08, 0 rows above 1e-6, no missing values).
- All seven component columns (`comp_vce_Mean`, `comp_dat_Mean`, `attempt_Mean`, `drop_vce_Mean`, `blck_vce_Mean`, `drop_dat_Mean`, `blck_dat_Mean`) are classed permitted in T14 and are in F2 as raw features.
- The excluded columns `complete_Mean` and `drop_blk_Mean` are not in F2 (checked in the sandbox list, item C).

**Interpretation.** The two rates are deterministic transformations of columns that are already in F2, so they reintroduce no information that F2 does not already carry through the permitted components. The exclusion of the two sums in T14 is stated there as redundancy ("exact sum ... replaced by"), not as a leakage or timing concern, so using them as numerators is consistent with that policy. What I could not verify: the reason T14 gives is a redundancy rationale; whether Company A would also treat those sums as sensitive is unknown. The earlier remark that "some of their information enters indirectly" is accurate only in this sense: the numerator is the sum, and the same information was already available from the parts.

## C. F2 list verified directly from notebook code
Method: executed cells 0–44 in a throw-away copy, read `FSETS["F2"]` and compared it with T14 (saved in the project).
- F2 has 105 names, all unique.
- F2 equals (permitted raw features minus `eqpdays`, 83) plus (permitted engineered features, 22); nothing missing and nothing extra.
- No overlap with excluded features, conditional features, `churn` or `Customer_ID`.
- The notebook's `EXCLUDED` list equals the excluded set in T14, and the notebook's conditional lists equal the conditional set in T14.
- F3 equals F2 plus the 13 conditional features (118).

The 105 names: rev_Mean, mou_Mean, totmrc_Mean, da_Mean, ovrmou_Mean, ovrrev_Mean, vceovr_Mean, datovr_Mean, roam_Mean, drop_vce_Mean, drop_dat_Mean, blck_vce_Mean, blck_dat_Mean, unan_vce_Mean, unan_dat_Mean, plcd_vce_Mean, plcd_dat_Mean, recv_vce_Mean, comp_vce_Mean, comp_dat_Mean, inonemin_Mean, threeway_Mean, mou_cvce_Mean, mou_cdat_Mean, mou_rvce_Mean, owylis_vce_Mean, mouowylisv_Mean, mouiwylisv_Mean, peak_vce_Mean, peak_dat_Mean, mou_peav_Mean, mou_pead_Mean, opk_vce_Mean, opk_dat_Mean, mou_opkv_Mean, mou_opkd_Mean, attempt_Mean, callwait_Mean, months, uniqsubs, new_cell, crclscod, asl_flag, totcalls, totmou, totrev, avgrev, avgmou, avgqty, avg3mou, avg3qty, avg3rev, avg6mou, avg6qty, avg6rev, prizm_social_one, area, dualband, refurb_new, hnd_price, phones, models, hnd_webcap, truck, rv, ownrent, lor, dwlltype, marital, adults, infobase, income, numbcars, HHstatin, dwllsize, forgntvl, ethnic, kid0_2, kid3_5, kid6_10, kid11_15, kid16_17, creditcd, eq_age_days, eq_neg_flag, eq_tenure_ratio, days_before_handset, handset_turnover, overage_share, rev_per_min, rev_trend_3v6, rev_3_vs_life, mou_trend_3v6, mou_3_vs_life, peak_share, inbound_share, short_inbound_share, roam_per_call, data_user, completion_rate, fail_rate, drop_rate_vce, blk_rate_vce, unan_rate_vce, data_fail_rate.

This supersedes the first-pass limitation that the F2 check came from T14 only.

## D. Hold-out risk tiers saved
`outputs/tables/T30_holdout_risk_tiers.csv` (new). Churn shares were parsed from the stored output of notebook cell 78 (36.1, 57.6, 66.5, 72.5, 79.6 percent), with the validation shares from T28 next to them. Limits: one-decimal precision as printed; the tier sizes (10,000 / 6,000 / 2,000 / 1,000 / 1,000) are derived arithmetically from the rank cut points, not printed output; no prediction was recomputed and the hold-out was not accessed.

## E. Verified facts versus unresolved limitations
**Verified in this second pass:** 155 of 155 report values match the tables; F2 composition and policy compliance from the notebook code; both exact-sum identities; T30 content equals the stored notebook output.

**Unresolved / not verified:**
- Whether T14's redundancy reason for `complete_Mean` and `drop_blk_Mean` is the only reason Company A would exclude them.
- The 5x2 CV p-values remain approximate; Holm values shown as 0.0000 are below 0.00005.
- Hold-out tier precision is one decimal; no hold-out confidence intervals exist for the tiers.
- The stored notebook outputs were not regenerated: the code-cell print strings that say "10 folds" remain, and now refer to the 10 splits of the 5x2 CV.
- The observation date, true churn rate and timing of conditional features stay unknown. Scenario results at 1–3% remain hypothetical.
- The sandbox run executed the Phase 1/2 code once more outside the project; its outputs were discarded, not compared with the project's saved tables beyond T14 policy classes.
