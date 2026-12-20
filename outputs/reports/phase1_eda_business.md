# Phase 1: Data audit, EDA and business framing

Project: Company A telecom churn PoC. Notebook: `notebooks/Final_Assignment.ipynb`. All numbers below come from that notebook (tables in `outputs/tables/`, figures in `outputs/figures/`). No predictive model was trained in this phase.

> `CLAUDE.md` was requested but **does not exist** in the archive or on the file system; the work followed the README, the dataset overview, the tutorial and the Phase 1 brief.

## 1. Dataset validation

| Check | Result |
|---|---|
| Client.csv / Record.csv shape | 100,000 x 50 / 100,000 x 51 |
| `Customer_ID` unique, no missing | Yes in both (range 1,000,001 to 1,100,000) |
| Duplicate rows | 0 in each table; 0 after merge (ID excluded) |
| Key overlap | 100,000 in both; 0 orphans either side; same row order |
| Columns shared besides the key | None |
| Merge | `validate="one_to_one"`, inner: 100,000 x 100, no rows lost |
| Dtypes | 69 float, 10 int, 21 text |
| Missing values | 43 of 100 columns; worst `numbcars` 49.4%, household demographics 22-38%, `hnd_webcap` 10.2% |
| Documentation | Every column appears in the overview; `recv_sms_Mean`, `iwylis_vce_Mean`, `Customer_ID` have no description |
| Arithmetic identities | `drop_blk`, `attempt`, `complete` hold exactly; `ovrrev` differs from `vceovr + datovr` in 187 rows |
| Impossible values | `eqpdays` < 0: 133; `rev_Mean` < 0: 5; `totmrc_Mean` < 0: 23; `actvsubs` = 0: 81 |
| Target | `churn` binary, no missing: 50.4% stayed / 49.6% churned |

Files: `T01`, `T02`, `T03`, `T04`, `T12`.

## 2. Five strongest findings

1. **Lifecycle cliff at 11 months of tenure.** Churn share is 33.5% at 7-10 months, 63.7% at 11-12 months (14,062 customers, 14.1%), then ~50.9%. (F05)
2. **Handset age raises churn, also within tenure bands.** 56.3% for handsets of 300+ days (60% of customers) vs 39.4% below. At 25+ months of tenure churn rises from 33.3% (<=180 days) to 57.4% (>600 days). Low-end handsets (<= $30) 57.5% vs 41.0% (> $150); missing web capability 59.2%. `eqpdays` is the best single predictor (AUC 0.574). (F05, F06, F08, F09)
3. **Low spenders churn more, but high-value customers are not safer.** Lowest vs highest quintile: revenue 52.9% vs 48.5%, usage 55.2% vs 45.7%, recurring charge 55.2% vs 43.6%. Median revenue is $47.5 for churners vs $48.9 for stayers; the top 20% of customers hold 42% of revenue. (F04)
4. **Service quality is secondary; care contacts are not a risk flag.** Customers with zero dropped/blocked calls churn most (55.7%) because they barely use the phone. Normalised for usage, churn rises only 46.1% to 51.7% across failed-call-rate quintiles. Customers who call care churn less (51.8% with none, 42.9% with 10+); the pattern holds within usage quartiles. (F07)
5. **The sample is rebalanced and each signal is weak.** 49.6% churn in the file vs roughly 1-3% per month for postpaid operators (S5) and ~1.3% per month implied by "one in seven switch per year" (S4). Best single AUC 0.574; largest |Spearman| with churn 0.13. (F02, F09, F10)

## 3. Selected business problem

**Handset-lifecycle churn: rank customers past their first year with ageing handsets and send upgrade or renewal offers to the highest-risk, highest-value ones.**

Evidence for choosing it (scorecard `T08`, weights: evidence 35%, actionability 25%, market support 15%, low leakage 15%, indicator AUC 10%):

| Candidate | Flagged group | Churn flagged vs rest | Score |
|---|---|---|---|
| **A. Handset lifecycle / contract window** | tenure >= 11 mo and handset >= 300 days (58.6% of base) | 56.4% vs 40.0% (odds ratio 1.94) | **4.85** |
| D. Protect high-value customers | top revenue quintile | 48.5% vs 49.8% (no extra risk) | 2.47 |
| E. Usage-decline early warning | usage down >= 200% | 55.0% vs 48.8% | 2.44 |
| F. Overage / bill-shock | overage >= $20 | 52.0% vs 48.9% | 2.39 |
| B. Network quality | top failed-call quintile | 51.7% vs 47.3% | 2.34 |
| C. Care-driven retention | zero care calls | 51.8% vs 46.8% (inverse, leakage-prone) | 2.08 |

Why A: it has the largest concentrated excess churn (the zone holds 66.6% of churners and 51.2% of revenue), the strongest signal, a lever the operator controls, and market support (replacement cycles lengthening, S6; operators use discounted handsets and early upgrades as retention tools, S5, S7). Caveats: A's flagged group is large, which favours it in an excess-pool metric; its simple rule has AUC only 0.59; and the 11-month cliff may be a sampling artefact.

## 4. Market evidence linked to the data

Company A's country is **not stated**; none is assumed (the `area` labels look US-style, unconfirmed). Evidence is cross-market (`T10`, `references/references.md`):

- Saturated market (5.8 bn unique subscribers, ~70% of world population, S1) so value comes from retention and ARPU.
- Real switching is about 14% a year (S4) and 0.75-3% a month for postpaid (S5), so the file's 49.6% proves a **case-balanced extract**; ranking and odds ratios transfer, absolute precision and revenue at stake do not without re-weighting.
- Replacement cycles are lengthening toward four years (S6) and 4G is giving way to 5G (S2, S3), so ageing handsets will matter more; this fits finding 2.
- Value for money and network quality are the top cited drivers (S4); the data shows only a weak network gradient and a modest low-spend gradient, so these stay secondary.

Source limitations: S4, S5 and S7 are paywalled (summaries only); S5 is from 2018 and S7 from 2011; S6's full report was not read; GSMA S1 shows no publication day. The "5 to 25 times" retention-cost claim was **not** used because it could not be verified.

## 5. Preliminary hypothesis, objective and ML task

- **H1:** customers past their first year with handsets of about 300+ days churn more in the 31-60 day window than others, the gap survives controls for tenure, usage and quality, and a multi-signal risk score ranks customers better than the lifecycle rule.
- **Objective:** reduce voluntary churn among existing subscribers through proactive upgrade/renewal offers whose retained margin exceeds their cost.
- **ML task:** supervised binary classification of `churn`, producing a calibrated probability that is combined with revenue (expected value at risk). Evaluation: PR-AUC, ROC-AUC, lift and recall at the top 5/10/20%, calibration after prior correction; baselines: lifecycle rule and logistic regression. Accuracy is not the headline metric.

## 6. Data limitations and leakage risks

Limitations
- No observation date or timestamps, so feature timing cannot be verified.
- Case-balanced sample (49.6% churn); absolute rates are not real-world rates (odds ratios are preserved under case-control sampling, risk differences are not).
- Minimum tenure is 6 months and there is a population spike at 11 months: a constructed cohort is likely.
- Heavy right tails (e.g. `rev_Mean` max $3,843 vs p99 $228), near-duplicate usage/revenue columns (|rho| >= 0.9), near-constant `recv_sms_Mean` (99% zero) and `callfwdv_Mean`.
- 86.6% of customers made no completed data calls: a voice-dominated base.
- No cost, margin, contract or offer-response data, so ROI needs stated assumptions.

Leakage register (full list: `T09`)
- **High:** `Customer_ID` (Spearman with tenure -0.83, decile churn 49.3% to 37.6%). Exclude.
- **Medium:** `change_mou`, `change_rev` (comparison window undocumented); `custcare_Mean`, `ccrndmou_Mean`, `cc_mou_Mean` (possible cancellation calls); `adjrev`, `adjmou`, `adjqty` (adjustments may post after closure); `actvsubs` (81 accounts with zero active subscribers).
- **Low-medium:** `eqpdays` (133 negative values mean snapshot dates are not uniform), `months`, `avg3*`, `avg6*`, handset-event fields.
- **Unverified:** all `*_Mean` columns (period undefined); `recv_sms_Mean`, `iwylis_vce_Mean` (undocumented).

## 7. Files created or updated

- `notebooks/Final_Assignment.ipynb` (36 cells, executed, no errors)
- `outputs/reports/phase1_eda_business.md`
- `outputs/figures/F01` to `F10` (10 PNG files)
- `outputs/tables/T01` to `T12` (CSV) and `facts.json`
- `references/references.md`

## 8. Issues for Phase 2

1. Re-calibrate from the 49.6% prior to a realistic base rate before any precision or revenue figure.
2. Drop `Customer_ID`; add a tenure-based validation split to detect cohort leakage.
3. Ask Company A about contract terms and sampling; test models with and without `months`.
4. Report scores with and without timing-risky features (Section 6).
5. Engineer usage-normalised quality rates, handset age relative to tenure, usage-trend ratios, missing-value flags; log-transform or clip tails and negatives; drop near-duplicates.
6. Keep missing as its own category; group `crclscod` (54 levels) and `area` (19) inside cross-validation.
7. Expect a modest ceiling (tutorial baseline accuracy 0.637; best single AUC 0.574); judge value by lift in the top deciles.
8. State margin, offer cost and success-rate assumptions explicitly for the business case.
