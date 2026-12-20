# Phase 2: Modeling strategy

Notebook: `notebooks/Final_Assignment.ipynb`, Sections 10-18 (Phase 1 untouched). Supporting tables: `T13` to `T17`; one new figure: `F11`. **No model was trained for results and no performance metric on Company A data is reported.** Executed checks are listed in Section 7.

## 1. Data audit: facts vs hypotheses (T13)

| Question | Facts from the data | Hypotheses (unverified) | Decision |
|---|---|---|---|
| 49.6% prevalence | Balanced 50.4/49.6. External postpaid churn is about 0.75-3% a month (S5) and ~1.3% implied by S4. Churn share varies 29% to 65% across tenure, so balancing is overall, not per tenure. | Case-balanced extract of a low-prevalence population; or a pre-selected at-risk population. | Treat outputs as sample-conditional; prior-correct to 1%, 2%, 3% before any precision, lift or ROI number. Ask how rows were sampled. |
| 11-month spike | Month 11 holds 2.14x the churners of its four nearest months but 1.09x the stayers (F11). Churn is 64-66% at every equipment age in that month; handset mix matches neighbours (WCMB 90.2% vs 89.8%, dual-band 77.2% vs 77.5%). The equipment-age effect persists outside months 10-12 (54.6% vs 37.7%). | Contract or promotion expiry; one acquisition campaign; artefact of how churners were drawn. | Keep `months`; no hand-made cliff flag; test without tenure features and with the cohort held out. Report as unconfirmed. |
| Negative `eqpdays` | 133 rows, values -5 to -1 days, tenure 7-55 months, churn 35.3% (CI 27.7-43.8%). | Handset dated a few days after the snapshot (extract lag). | Clip to 0, add a flag, keep rows. |
| Revenue inconsistencies | In all 187 mismatches `ovrrev` exceeds voice+data overage. `rev_Mean` is within $1 of `totmrc+ovrrev` in 23% of rows. `avgrev` equals `totrev/months` (ratio 1.004). `adjrev/totrev` is 0.924 (stayers) vs 0.926 (churners). | `ovrrev` has an extra overage type; `rev_Mean` includes other charges. | Not errors. Use `ovrrev` as total; clip 5 negative revenues to 0; drop no rows. |
| Suspicious variables | `recv_sms_Mean` 99.1% zero and undocumented; `callfwdv_Mean` 99.6% zero; `iwylis_vce_Mean` undocumented; `actvsubs`=0 in 81 rows. `change_mou` and `change_rev` follow (current - 3-month average) with Spearman 0.86 and 0.94, not exactly. | Change columns use the same recent period as `*_Mean` with an unstated baseline. | Exclude near-constant columns; others conditional. |

A limit on interpretation: stayers outnumber churners at tenure 7-10 and churners outnumber stayers at 11-15 (F11), so the two classes have different tenure profiles that the data cannot explain.

## 2. Feature policy (T14)

Counts for the 99 raw predictors: **84 permitted, 10 conditional, 5 excluded**; 25 engineered features (22 permitted, 3 conditional).

- **Excluded:** `Customer_ID` (tenure proxy), `recv_sms_Mean`, `callfwdv_Mean`, `complete_Mean` and `drop_blk_Mean` (exact sums, replaced by rates).
- **Conditional:** `change_mou`, `change_rev`, `custcare_Mean`, `ccrndmou_Mean`, `cc_mou_Mean`, `adjrev`, `adjmou`, `adjqty`, `actvsubs`, `iwylis_vce_Mean`, plus `care_per_100min`, `active_sub_ratio`, `adj_rev_ratio`.
- **Permitted:** everything else, with the universal caveat that no `*_Mean` window is documented.

Leakage assessment of the requested variables:

| Variable group | Evidence | Verdict |
|---|---|---|
| `change_mou`, `change_rev` | Built from the recent period; baseline window unstated; single-column AUC 0.47 and 0.495 | Conditional: a run-down could continue into the window, which cannot be checked |
| Care variables | Higher care use goes with **lower** churn, also within usage quartiles, opposite to cancellation-call leakage; AUC about 0.47 | Conditional: contrary evidence, but timing unknown |
| Adjusted metrics | Adjusted/total ratios equal for both classes; AUC 0.51-0.52 | Conditional and redundant with totals |
| `actvsubs` | Active < unique subscribers in 15.8% of churners vs 12.2% of stayers; 81 zero-line accounts | Conditional: deactivation may be part of leaving |

No conditional column looks "too good to be true". That argues against gross leakage but cannot exclude timing contamination, so conditional features appear only in set F3. A large gain from F2 to F3 is treated as a red flag.

## 3. Feature engineering (T14, notebook Section 12)

All features are stateless row-wise functions (no leakage, safe in the pipeline), with safe division returning missing for a zero denominator.
- **Handset lifecycle:** `eq_age_days`, `eq_neg_flag`, `eq_tenure_ratio` (share of account life on the current handset), `days_before_handset`, `handset_turnover`.
- **Tenure:** raw `months` (splines inside logistic regression). The 300-day and 11-month thresholds are **not** encoded; they were read from all rows and would leak test information.
- **Customer value:** `overage_share`, `rev_per_min`, `rev_trend_3v6`, `rev_3_vs_life`, with raw revenue and recurring charge.
- **Usage and mix:** usage trends, peak and inbound shares, roaming, `data_user`.
- **Service quality (usage-normalised):** `fail_rate`, `drop_rate_vce`, `blk_rate_vce`, `unan_rate_vce`, `data_fail_rate`, `completion_rate`; `attempt_Mean` stays as the volume covariate so noisy rates on low volume can be discounted.

Missing values: median imputation plus missing indicators (linear and forest models), native handling in gradient boosting, categorical missing as its own level (the `hnd_webcap` gap carries signal). Outliers: percentile clipping and Yeo-Johnson for logistic regression only, learned per training fold; trees untouched. Rare categories (<1%) are grouped. Engineered features have no infinite values; missingness ranges from 0% to 85% (`data_fail_rate`, voice-only customers).

## 4. Validation (T15)

No timestamps exist, so **out-of-time validation is impossible**; every scheme below is within one snapshot.
- **Hold-out:** 20,000 rows, stratified (49.6%), untouched until the final model.
- **V1 benchmark:** 5-fold x 2 repeats stratified on 80,000 development rows, identical folds for all models. Optimistic if cohort structure is shared across folds.
- **V2 tenure cohorts:** leave-one-cohort-out for 6-10 (n=14,780, 33.8% churn), 11-12 (11,251; 63.5%), 13-18 (19,262; 52.8%), 19-30 (24,209; 50.6%), 31+ (10,498; 48.7%), scored inside the held-out cohort. Cohort edges use tenure only.
- **V3 ID-order shift:** train on the oldest 70% of IDs (51.7% churn), test on the newest 30% (44.5%). A shift stress test, not a time test; ID is never a feature.
- **No leakage by design:** imputers, clippers, power transforms, splines, encoders and early stopping are fitted inside each training fold; hyperparameters are fixed during the comparison and tuned only for the winning family with inner CV; the hold-out is used once. Paired model differences use the Nadeau-Bengio corrected variance (M3).

## 5. Modeling plan (T16)

| Group | Runs |
|---|---|
| Baselines | B0 prior-only dummy; B1 logistic regression on handset age only; E0 EDA rule (optimistic, thresholds read from all rows, context only) |
| Models x feature sets | Logistic regression, random forest, `HistGradientBoostingClassifier` on **F1** handset-focused (13 features), **F2** broad permitted (105), **F3** broad plus conditional (118) |
| Ablations | A1: boosting on F2 without tenure-derived features (dependence on the 11-month spike); A2: boosting on F3 dropping one conditional group at a time |

F1 vs F2 answers whether the handset story is enough or broader behaviour adds value. Fixed hyperparameters: logistic regression L2 with C=0.1; forest 300 trees, `min_samples_leaf`=50; boosting learning rate 0.05, up to 400 iterations, 31 leaves, `min_samples_leaf`=100, L2 = 1, early stopping.

## 6. Evaluation and business relevance

- **Metrics:** ROC-AUC, PR-AUC, precision, recall and F1 at the top 5/10/20% of scores, Brier score and calibration deciles, top-decile lift. Accuracy is secondary.
- **Prevalence caveat:** PR-AUC, precision and lift depend on base rate (top-decile lift is capped near 2 at 50%). Every result is also reported prior-corrected to 1%, 2% and 3% (M1, M2), assuming sampling depended only on the label.
- **Probability, value and ROI are separate layers** (risk, value at stake, treatment effect, ROI). A churn model ranks likelihood to leave, not whom an offer persuades. EV = tau x m x H - c; with offers helping only would-be churners, break-even risk is p* = c / (s x m x H).
- **Missing assumptions (T17):** real base rate, sampling design, observation date and feature windows, contract terms behind the spike, margin, offer cost, treatment effect, retention horizon, campaign capacity, voluntary vs involuntary split, cannibalisation. The notebook's break-even illustration uses hypothetical inputs, labelled as such; it is not an estimate.

## 7. What was executed (all 27 code cells run, 0 errors)

- Audit statistics in Section 10 computed from the data.
- Splits: hold-out and development are disjoint; all V1 folds are disjoint with preserved prevalence; V2 folds hold out exactly one cohort.
- Feature-set guard rails assert that no excluded or conditional column enters F2.
- Evaluation code checked on a **simulated** population (base rate 1.19%): reweighted sample vs population PR-AUC 0.0479 vs 0.0479, precision@10 0.0440 vs 0.0446, lift@10 3.70 vs 3.75, recall@10 0.370 vs 0.375, calibration gap 0.0024. This check found and fixed a bug (top-k was taken over sample rows instead of the weighted population).
- Every pipeline (B0, B1 and 9 model-set runs, plus the two ablation sets) fits and predicts on a 12,000-row subsample; imputer medians match training-row medians.
- Negative control with shuffled labels on F3: AUC 0.505 (logistic regression) and 0.496 (boosting), consistent with no pipeline-level target leakage.

These are code checks, not model results. The grid itself has **not** been run.

## 8. Unresolved risks

1. Unknown sampling design and base rate, so absolute precision, lift and revenue are not yet interpretable.
2. The 11-month spike has no confirmed cause; a model may lean on it, and its stability cannot be tested out of time.
3. No timestamps: feature windows and conditional-variable timing stay unverified.
4. Stratified CV may be optimistic; V2 and V3 reduce but do not remove this.
5. No margin, offer cost or treatment effect, so ROI cannot be computed and risk is not persuadability.
6. Weak individual signals (best single AUC 0.574 in Phase 1) imply a modest ceiling; logistic splines may not capture a sharp cliff.

## 9. Exact next steps for model training (Phase 3)

1. Run the T16 grid on V1 (development set, identical folds, fixed seeds); record ROC-AUC, PR-AUC, Brier and top 5/10/20% precision, recall, F1 and lift per fold.
2. Add prior-corrected metrics at 1%, 2% and 3% for every run.
3. Run V2 (all five cohorts) and V3 for the F1 and F2 runs; compare with V1 to quantify optimism.
4. Run ablations A1 and A2; if F3 clearly beats F2, flag the conditional group and query the client before using it.
5. Compare models with paired fold differences and the corrected t-test; keep the simplest model within noise of the best.
6. Tune only the winning family with inner CV on the development set.
7. Fit once on all development rows and evaluate once on the hold-out; report calibration and lift curves.
8. Build the value-ranked target list with explicit, sourced or sensitivity-tested margin, cost and effect assumptions; propose a randomised holdout pilot.
