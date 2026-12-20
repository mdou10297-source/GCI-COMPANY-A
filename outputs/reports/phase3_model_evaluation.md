# Phase 3: Model training and evaluation

All numbers below come from the executed notebook (`notebooks/Final_Assignment.ipynb`, sections 19–27, 0 errors) and the tables T18–T29. **Validation** = 5x2 repeated stratified cross-validation (`RepeatedStratifiedKFold`, 5 folds x 2 repeats, seed 42) on the 80,000 development rows. This gives 10 train/test splits (64,000 train / 16,000 test each); every development row is tested once per repeat. It is not a single 10-fold CV, and the 10 splits are not independent. Wherever this report says "10 folds" or "10-fold" it means these 10 splits. **Final hold-out** = 20,000 rows, scored once. The data are a case-balanced sample (49.6% churn), so every probability, precision and lift below is on that sample base rate unless marked hypothetical.

## 1. What was run
| Item | Status |
|---|---|
| B0 prior-only dummy, B1 logistic on handset age | Done (V1) |
| Logistic regression (LO), random forest (RF), gradient boosting (HG) on F1, F2, F3 (9 runs) | Done (V1) |
| Ablation A1 (F2 without tenure-derived features) | Done (V1, V2) |
| Ablation A2 (F3 minus one conditional group: change, care, adjusted, actvsubs, undocumented) | Done (V1) |
| E0 EDA rule (months >= 11 and handset >= 300 days), optimistic context only | Done (V1, V2, V3) |
| V2 leave-one-tenure-cohort-out, V3 oldest-70%-train / newest-30%-test IDs | Done for B1, LO/RF/HG on F1 and F2, E0 (A1 for V2 only, as planned) |
| 24 paired fold comparisons (Nadeau-Bengio corrected, Holm-adjusted) | Done (T21) |
| Tuning of the winning family only | Done (12 candidates, inner 3-fold CV) |
| Single hold-out evaluation | Done once, guarded in code |

Nothing failed and no unplanned experiment was substituted. Total V1 fit time was 28.2 minutes on 2 cores.

**One code fix before training.** The Phase 2 `MissingIndicator(features="missing-only")` raises an error when a test fold has missing values in a column that had none in the training fold. It was found by the smoke test on a subsample and fixed with `error_on_new=False` (the indicator is still fitted on training rows only). Phase 2 logic is otherwise unchanged.

## 2. `iwylis_vce_Mean` (T18)
It has no official definition. In the data it never exceeds received voice calls (0 violations), it is non-zero exactly where the documented `mouiwylisv_Mean` is non-zero (0 mismatches either way), its Spearman with that feature is 0.969, implied minutes per call are 0.48 / 1.76 / 6.35 (5th / 50th / 95th percentile), its single-column AUC equals that of the documented sibling (0.464 each) and it is unrelated to tenure (rho -0.052). This is consistent with a count of inbound wireless-to-wireless calls, but that is an inference from the name and the data, not a verified definition. **Decision:** it stays conditional (F3 and ablation A2 only), consistent with the Phase 2 policy; it is not in F1 or F2. Ablation result: removing it changes HGB-F3 ROC-AUC by +0.0001 (Holm p = 1.0), so it contributes nothing measurable. Company A should still be asked for its definition.

## 3. Validation results (V1, mean over the 10 splits of the 5x2 CV, T20)
| Run | ROC-AUC | PR-AUC | Brier | ECE | Prec@10% | Lift@10% | F1@0.5 |
|---|---|---|---|---|---|---|---|
| B0 prior only | 0.500 | 0.496 | 0.250 | - | 0.493 | 0.99 | 0.000 |
| B1 handset age only | 0.595 | 0.568 | 0.243 | 0.018 | 0.603 | 1.22 | 0.619 |
| E0 EDA rule (optimistic) | 0.591 | 0.549 | 0.242 | 0.004 | 0.567 | 1.14 | 0.611 |
| LO-F1 | 0.619 | 0.586 | 0.238 | 0.015 | 0.623 | 1.26 | 0.614 |
| RF-F1 | 0.632 | 0.601 | 0.236 | 0.012 | 0.651 | 1.31 | 0.629 |
| HG-F1 | 0.633 | 0.602 | 0.236 | 0.011 | 0.658 | 1.33 | 0.633 |
| LO-F2 | 0.669 | 0.649 | 0.228 | 0.010 | 0.739 | 1.49 | 0.623 |
| RF-F2 | 0.669 | 0.649 | 0.229 | 0.036 | 0.735 | 1.48 | 0.627 |
| **HG-F2** | **0.683** | **0.664** | **0.224** | 0.011 | **0.757** | **1.53** | 0.636 |
| LO-F3 (diagnostic) | 0.671 | 0.653 | 0.228 | 0.011 | 0.747 | 1.51 | 0.624 |
| RF-F3 (diagnostic) | 0.676 | 0.657 | 0.228 | 0.040 | 0.749 | 1.51 | 0.629 |
| HG-F3 (diagnostic) | 0.695 | 0.680 | 0.221 | 0.010 | 0.783 | 1.58 | 0.642 |

Fold standard deviations are about 0.004–0.005 for ROC-AUC (all in T20/T19). Lift is capped near 2.0 on a 49.6% base rate, so it looks small; precision at the top 5% / 10% / 20% for HG-F2 is 0.801 / 0.757 / 0.707. The 0.5-threshold precision and recall are 0.624 and 0.650 for HG-F2.

**Paired comparisons (T21, ROC-AUC difference, corrected test, Holm-adjusted p).**
- Feature breadth matters most: F2 over F1 gives +0.049 (LO), +0.037 (RF), +0.050 (HG), all p < 0.001.
- Model family matters less: HGB beats LR by +0.014 on F1 and +0.014 on F2 (p < 0.001). RF and LR are tied on F2 (+0.0005, p = 1.0). HGB and RF are tied on F1.
- Every F1 and F2 run beats the handset-age-only logistic baseline B1 (smallest gain +0.024, p < 0.001).
- Leakage diagnostic F3 vs F2: +0.003 (LO, p = 0.002), +0.007 (RF), +0.012 (HG), all small but statistically detectable. Ablation A2 shows where the HGB gain comes from: removing the **change** group (`change_mou`, `change_rev`) costs 0.011 ROC-AUC (p < 0.001), while removing care, adjusted, active-subscriber or the undocumented feature costs nothing (|diff| <= 0.001, p = 1.0). So essentially all of the F3 gain is the two change features, whose timing relative to the churn window is not documented. They stay excluded from the selection.
- Ablation A1: dropping tenure-derived features (months, tenure ratios, etc.) costs 0.007 ROC-AUC (p < 0.001). Lifetime totals (`totrev`, `totmou` and similar) stay in A1 and also carry tenure information, so A1 does not remove tenure entirely.

## 4. Robustness (T22, F13)
- **Tenure cohorts (V2).** The HGB-F2 model keeps discriminating in every held-out cohort, but weaker than V1 pooled: ROC-AUC 0.593 (6–10 months), 0.612 (11–12), 0.626 (13–18), 0.651 (19–30), 0.664 (31+). Handset-only models fall to 0.51–0.55 in the short-tenure cohorts, so the broad feature set generalises across cohorts better than F1. The model never saw the held-out cohort, so a 6–10 month customer is an extrapolation; in that setting the optimism gap versus V1 is up to 0.09 AUC for RF-F2 and HG-F2.
- **Calibration under cohort shift.** Mean prediction minus observed churn is +0.28 for the 6–10 month cohort and -0.12 for 11–12 months (HG-F2). Calibration is good on average (hold-out section below) but absolute probabilities are not reliable when the customer mix differs from the training mix.
- **ID-order shift (V3).** Train on the oldest 70% of IDs, test on the newest 30%: HG-F2 ROC-AUC is 0.705, higher than V1 pooled, and the mean prediction is 0.491 against 0.445 observed. Because Customer_ID tracks tenure (rho about -0.83), the newest IDs are mostly short-tenure customers, so this is not an out-of-time test and says nothing about future periods.
- E0 (the EDA rule) is weak in every cohort (0.46–0.58), which supports Phase 2's warning that the rule was optimistic.

## 5. Hypothetical prior-adjusted metrics (T23, T27)
**These are hypothetical scenarios, not measured results. The saved T23 carries a status column saying so; T27 does not, so treat every T27 number as hypothetical.** They re-weight the same predictions as if the customers came from a population with churn base rate 1%, 2% or 3% in the 31–60 day window. Assumptions: the sample was drawn on the label only, the feature-to-churn relationship is unchanged in the real population, and the 1–3% range is taken from external benchmarks, not from Company A. ROC-AUC does not change. For HG-F2 (cross-validated), precision at the top 10% would be 0.025 / 0.050 / 0.074 at 1% / 2% / 3% base rate, and lift at 10% about 2.5. For the final hold-out predictions, precision at the top 5% would be 0.031 / 0.062 / 0.090 and lift at 5% about 3.0–3.1 (T27). In plain terms: in a rare-churn world even a good ranking yields low precision, so any campaign cost must be justified by the lift, not by the share of contacts who churn.

## 6. Model selection
Rule (written before results): eligible = F1/F2 runs only; pick the simplest run not significantly worse than the best on corrected paired ROC-AUC (Holm).
- Best eligible run by ROC-AUC: **HG-F2** (0.683). Every simpler candidate is significantly worse (differences -0.014 to -0.064, Holm p < 0.001), so the simplicity rule leaves HG-F2 selected.
- Agreement: HG-F2 also ranks first on PR-AUC, lift@10% and Brier, has an ECE of 0.011 and a calibration slope of 1.04, and is the best or near-best in every tenure cohort and in V3. RF-F2 is less well calibrated (ECE 0.036, slope 1.44). There was no conflict between criteria.
- Business relevance: F2 uses only permitted, documented features, and ranking quality matters at the top of the list, where HG-F2 has the best precision.

**Winner: gradient boosting (sklearn HistGradientBoosting) on feature set F2 (105 features).** F2 = the 84 permitted raw features minus `eqpdays` (replaced by the engineered `eq_age_days` and `eq_neg_flag`) = 83, plus 22 permitted engineered features = 105; it contains no excluded or conditional feature. Two significance families are used: Holm over the 5 comparisons against the best run for selection, and Holm over all 24 comparisons per metric in T21. HG-F3 scores higher but is not eligible, because its extra gain depends on the undocumented-timing change features.

## 7. Tuning (T25) and final hold-out (T26, F14)
Twelve candidates (default plus 11 random draws) were compared by inner 3-fold CV on development rows only. The best candidate raised mean inner ROC-AUC from 0.6805 to 0.6825 (+0.0020, above the pre-set 0.0005 threshold), so it was kept: learning rate 0.03, 31 leaves, min leaf 100, L2 = 0, max_features 0.5. The tuned CV gain is selection-biased because the same rows were used to choose it; the hold-out is the unbiased check. The tuned and default models were not compared on the hold-out, to keep it single-use.

| Metric | Validation (default config, 5x2 CV, mean ± SD) | **Final hold-out** (tuned, n = 20,000) | Hold-out 95% bootstrap CI (method below) |
|---|---|---|---|
| ROC-AUC | 0.683 ± 0.004 | **0.687** | 0.680–0.694 |
| PR-AUC | 0.664 ± 0.005 | **0.668** | 0.658–0.678 |
| Brier | 0.224 ± 0.001 | **0.223** | 0.221–0.225 |
| ECE | 0.011 | **0.009** | |
| Calibration slope | 1.04 | **1.08** | |
| Precision top 5% | 0.801 | **0.796** | 0.774–0.823 |
| Precision top 10% | 0.757 | **0.7605** | 0.741–0.7785 |
| Precision top 20% | 0.707 | **0.713** | 0.697–0.726 |
| Lift top 10% | 1.53 | **1.53** | 1.49–1.57 |
| Precision / recall / F1 at 0.5 | 0.624 / 0.650 / 0.636 | **0.625 / 0.653 / 0.638** | |

**Confidence-interval method.** Intervals are percentile intervals (2.5th and 97.5th) from 1,000 bootstrap resamples of the 20,000 hold-out rows, drawn with replacement (seed 42), for the fixed fitted model. They capture hold-out sampling noise only, not training-set variability, and were computed only for ROC-AUC, PR-AUC, Brier and precision/lift at the top 5/10/20% (blank in T26 for the other metrics). The validation SD is across 10 overlapping splits and is not comparable to a confidence interval. The validation column uses the default configuration and the hold-out column the tuned one.

**Calibration scope.** ECE (10 equal-count bins), the calibration slope and the decile plot are computed on the case-balanced sample (49.6% churn). They show that scores are well calibrated *within this sample*; they say nothing about calibration in the real customer population, where the base rate is probably far lower. Under the prior-shift scenarios in section 5 the raw scores would be too high by construction and would need the logit correction.

The hold-out agrees with validation (no sign of overfitting to the development set), and decile calibration is close to the diagonal (F14). Absolute performance is modest: the model separates customers moderately, not sharply. A top-decile customer churns 76% of the time against 49.6% on average in this balanced sample.

## 8. Risk segments (T28, T29)
Built from out-of-fold validation scores of the selected configuration, then confirmed on the hold-out (churn share by tier on the hold-out: bottom 50% 36.1%, next 30% 57.6%, next 10% 66.5%, next 5% 72.5%, top 5% 79.6%; validation 36.4 / 57.2 / 66.5 / 71.5 / 80.2%. The hold-out tier figures are copied from the executed notebook output of the risk-segment cell into `T30_holdout_risk_tiers.csv`; nothing was recomputed).
- **Denominators and overlap.** Tiers are disjoint and cover all 80,000 development rows. "Share of top-decile scores" means the share of the 8,000 customers in the top 10% of scores. "Share of customers" uses 80,000. Tenure, handset-age and revenue segments are different partitions of the same customers: a customer appears once in each, so percentages must not be added across segment types, and a customer can belong to the 11–12 month segment and the 301–400 day segment at once. Revenue tertiles cover 79,707 customers (293 missing `rev_Mean`) and handset bands 79,999 (one missing `eqpdays`).
- **Where the top-10% scores concentrate:** tenure 11–12 months supplies 38.4% of the top-decile customers (14.1% of all customers; churn 63.5%); handsets of 301–400 days supply 40.8% of them (20.8% of all customers; churn 59.2%). Tenure 6–10 months supplies 2.5% (churn 33.8%). These two segments overlap, so 38.4% + 40.8% is not a combined share.
- **Risk is not the same as revenue.** Churn share varies little across revenue tertiles within each risk tier (the spread is 1.0–3.9 percentage points; top 5%: 81.1% low, 79.0% mid, 77.2% high revenue). The top 5% tier has lower mean `rev_Mean` (45.2) than the development-set average (58.7), and 52.2% of its customers with a revenue value (2,015 of 3,862) sit in the low-revenue tertile (T29). The highest-risk customers are therefore not the highest-revenue ones. Revenue here is a proxy only; margin is unknown.

## 9. Business interpretation
The model can **rank** customers by churn risk, and the ranking holds on unseen data. It supports the Phase 1 problem choice (handset-lifecycle churn): the most useful segments are customers around and past their first year, with handsets over about 300 days, who are also scored highest by the model.

Kept separate on purpose:
- **Churn probability:** from this model, on a balanced sample; population probabilities need the prior-shift assumptions in section 5.
- **Revenue:** `rev_Mean` proxy only.
- **Profit margin, offer cost, treatment effectiveness, expected value, ROI:** not in the data and **not assumed**. The Phase 2 formula EV = tau x m x H - c still needs margin, cost, horizon and an experimentally measured effect.
- The data contain no offers and no control group, so nothing here shows that contacting high-risk customers reduces churn. High risk does not mean persuadable.

**Recommended direction:** use HG-F2 as a prioritisation tool for a **randomised retention pilot** among the top 10–20% by score, with a held-out control group, and measure the churn reduction, cost and margin there. Decide the targeting depth only after those inputs exist. Ask Company A for (a) the true churn base rate and how the sample was drawn, (b) the observation date and feature windows, (c) the definition of `iwylis_vce_Mean`, and (d) the timing of the change features (`change_mou`, `change_rev`), which carry most of the F3 gain.

## 10. Limitations
1. Observation date and feature timing are unknown, so leakage cannot be fully excluded even in F2; the F3 diagnostic shows a small, statistically significant gain from conditional features, almost all from the change group.
2. The data are case-balanced; all probabilities, precision and lift are on the sample base rate, and the 1–3% scenarios are hypotheticals with stated assumptions.
3. V3 is an ID-order shift, not a time split, and IDs track tenure.
4. Corrected t-tests on repeated CV are approximate. Tuning gains are small (+0.002) and selection-biased.
5. Performance is moderate (hold-out ROC-AUC 0.687); the model orders customers better than it explains them. Causal effects and offer response are unmeasured.
6. Cohort calibration drifts when the customer mix changes (V2), so recalibrate before using absolute probabilities.

## 11. Files
Notebook: `notebooks/Final_Assignment.ipynb` (sections 19–27 added; one Phase 2 cell patched, see section 1). Tables: T18 iwylis resolution, T19 fold metrics, T20 CV summary, T21 paired comparisons, T22 V2/V3 robustness, T23 hypothetical prior scenarios (CV), T24 selection, T25 tuning, T26 hold-out results, T27 hypothetical hold-out scenarios, T28 risk segments, T29 tier x revenue, T30 hold-out risk tiers (copied from notebook output, one-decimal precision). Figures: F12 model comparison, F13 robustness heatmap, F14 hold-out calibration and deciles. No new references were needed.
