# Business Proposal: A risk-based, randomised retention pilot for Company A

GCI World 2026, Company A telecom churn project. Built on Phase 1 (EDA and framing), Phase 2 (modelling strategy), Phase 3 (model evaluation) and the Phase 3 quality audit with its follow-up. Every Company A figure below comes from those reports and the saved tables (T20, T26–T30); no model was rerun and the hold-out was not accessed again.

**How to read this document.** Statements are tagged **[Evidence]** (measured in Company A's data or taken from a cited source), **[Assumption]** (needed but not known) or **[Recommendation]** (our proposal). Anything labelled **HYPOTHETICAL** is an illustration with invented inputs and is not a Company A estimate or result.

> Success means creating more business value than the proposal costs to implement.

---

## 1. The business problem and why it matters

**[Evidence, market]** The mobile market is saturated (about 5.8 bn unique subscribers, roughly 70% of the world population; S1), so growth depends on keeping existing customers. About one in seven mobile users switched provider in a 12-month period across 12 markets, and value for money was the leading stated reason (S4). Postpaid monthly churn is typically quoted at 0.75–3% (S5, 2018, order of magnitude only). Handset replacement cycles are lengthening toward four years (S6), which makes ageing handsets a larger part of the retention picture. Company A's country is not stated and is not assumed.

**[Evidence, Company A data]** In the 100,000-customer file, churn (leaving 31–60 days after an unstated observation date) clusters in two places:
- **Lifecycle:** churn is 63.5% at 11–12 months of tenure against 33.8% at 6–10 months (development set), and
- **Handset age:** 56.3% for handsets of 300+ days against 39.4% below (full file, Phase 1), a gap that persists within tenure bands.

Service quality and customer care are secondary signals. High-revenue customers are not safer: churn is 48.5% in the high-revenue tertile and 51.4% in the low one.

**[Recommendation]** The business problem to address is **handset-lifecycle churn**: customers past their first year with ageing handsets, where operators commonly use upgrade, renewal and plan actions (S5, S7; Company A must confirm which it can offer) and where its own data show concentrated risk.

---

## 2. What the validated model shows, and what it cannot

**Selected model [Evidence].** HistGradientBoosting on feature set F2 (105 documented, permitted features), chosen by a rule fixed before results, then tuned only within its family and scored once on the untouched 20,000-row hold-out. All figures below are on the case-balanced sample (49.6% churn).

| Metric | Validation (5x2 CV, default config) | Final hold-out (tuned, n = 20,000) |
|---|---|---|
| ROC-AUC | 0.683 ± 0.004 | **0.687** (95% bootstrap CI 0.680–0.694) |
| PR-AUC | 0.664 | 0.668 (0.658–0.678) |
| Precision, top 5% / 10% / 20% | 0.801 / 0.757 / 0.707 | 0.796 / 0.7605 / 0.713 |
| Lift, top 5% / 10% / 20% | 1.62 / 1.53 / 1.43 | 1.61 / 1.53 / 1.44 |
| Recall, top 10% / 20% | 0.153 / 0.285 | 0.153 / not saved |

Baselines (validation ROC-AUC): handset age alone 0.595; the simple lifecycle rule 0.591. The model ranks customers better than these, but only moderately.

**Risk tiers, final hold-out (T30), churn share by score tier, sample-based.** Bottom 50%: 36.1%. Next 30%: 57.6%. Next 10%: 66.5%. Next 5%: 72.5%. Top 5%: 79.6%. The development-set out-of-fold shares (T28) are 36.4 / 57.2 / 66.5 / 71.5 / 80.2%. The ordering is monotone in both. **No confidence intervals exist for these tier shares** (one decimal, copied from the stored notebook output).

**Where the top-10% scores sit (development set, T28).** 38.4% of top-decile customers are at 11–12 months of tenure (a segment of 14.1% of customers) and 40.8% have 301–400 day handsets (20.8% of customers). These two segments overlap and their shares must not be added.

**What the model can establish**
- It ranks customers by relative risk of churning in the file's 31–60 day window, and that ranking held on unseen data.
- It identifies where risk concentrates (lifecycle and handset age) in a way a retention team can act on.

**What it cannot establish**
- **It does not show who can be persuaded to stay.** It was trained on churn outcomes with no offers and no control group. A customer who is certain to leave and one who can be saved score alike; a high score does not mean a customer will respond to an offer. Research on retention targeting argues that response, not risk, should guide whom to target, and reports cases where targeting by risk was less effective (S8; based on the AMA award-page summary only, the full paper was not reviewed). We make no claim about persuadability.
- **It does not give real-world churn probabilities.** The scores are calibrated within a case-balanced sample (ECE 0.009, slope 1.08 on the hold-out), not within Company A's real population.
- **It does not show that contacting high-risk customers reduces churn, or that doing so pays.**

---

## 3. Strategic recommendation: a randomised, risk-based retention pilot

**[Recommendation]** Use the model only to **choose the pilot population**, and use a randomised control group to **measure what the retention actions achieve**. Do not roll out a campaign on model scores alone.

### 3.1 Why the top 10–20% is a reasonable pilot target
- **[Evidence]** It holds the highest observed concentration of churners: hold-out precision 0.7605 (top 10%) and 0.713 (top 20%) against a 0.496 sample base rate, with tiers rising consistently from 36% to 80% (sample base rate; not real-world rates).
- **[Evidence]** It is where the handset-lifecycle drivers concentrate (see section 2).
- **[Reasoning, not an optimum]** A small, bounded group limits cost and customer-experience exposure, may suit a first campaign's capacity (Company A must confirm its capacity), and still contains two score bands (top 10% and 10–20%), so the pilot can see whether results differ by risk. The 10–20% range is **not** a statistically or economically optimised cut: lift is only moderate (1.4–1.6 on the sample base rate), and the real optimum cannot be computed without margin, cost and treatment-effect data.
- **[Evidence, caution]** The highest-risk tier is not the highest-value one. The top 5% tier has lower mean revenue (45.2 vs 58.7 development-set average), and 52.2% of its customers with a revenue value (2,015 of 3,862) are in the low-revenue tertile. Within each tier, churn shares are close across revenue tertiles (spread 1.0–3.9 points; T29), so risk and revenue can be handled as separate dimensions. The pilot should therefore be stratified by revenue band and use margin, not revenue, for the value judgement.

### 3.2 Pilot design
| Element | Proposal |
|---|---|
| Population | Active customers scored by a model **refitted and recalibrated on Company A's real, time-stamped data** (section 5, stage 1); eligible = top 20% of scores that pass business and legal filters |
| Stratification | Score band (top 10% / 10–20%) and revenue tertile; sizes set by the power calculation in section 4.4 |
| Arms | **A: handset-lifecycle offer** (e.g. early-upgrade eligibility, handset discount or trade-in). **B: lower-cost, non-handset action** (e.g. proactive plan review or care call). **C: control, no proactive contact.** Arm A's handset and early-upgrade actions are the retention tools named in S5 and S7, which did not quantify their effect. Arm B is our own suggestion and has no cited source; Company A must confirm which actions it can actually offer |
| Randomisation | Random assignment within strata, fixed before contact, with the assignment log kept. **Unit: the account or household where several lines share one**, so that members of one account are not split across arms (the data contain subscriber-count fields such as `uniqsubs` and `actvsubs`, which suggest multi-line accounts; Company A to confirm). Otherwise customer-level |
| Learning sample | A small, pre-specified random sample from **lower-risk** customers in arms A/B/C, so the pilot can test whether the treatment effect actually varies with the risk score. Its size is a design decision for Company A |
| Primary outcome | Churn measured with the same definition as the model's target (leaving 31–60 days after the reference date), with the reference date set at the **contact date**, treated vs control, analysed as assigned (intention to treat). **Company A must confirm** how customers who leave in days 0–30 are treated in its definition; if they are excluded, early churn should be tracked as a separate outcome so that an effect inside that gap is not missed |
| Secondary outcomes | Retention over a longer follow-up (to detect churn that is only postponed), margin per customer, offer take-up, plan or tariff changes |
| Guardrails | Complaints, opt-outs, downgrades, discount given to customers who would have stayed, effects on non-targeted customers. Thresholds for each are set by Company A in advance |
| Spill-over and timing | Suppress controls from other retention campaigns; log all contacts; record handset launches and promotions during the pilot, since public offers can reach control customers |

Control customers are not denied anything they are entitled to; they simply receive no proactive offer during the pilot. Customer-communication, consent and fairness rules must be confirmed by Company A's legal and privacy teams.

### 3.3 Why a randomised control group is essential
Without it, Company A cannot separate customers saved by the action from customers who would have stayed anyway. Churn among high-risk customers that falls after a campaign may reflect ordinary variation, selection of who accepts an offer, or churn that was only postponed. Only random assignment gives an unbiased estimate of the **incremental retention effect**, which is the number the business case depends on and which is not in the current data. The same pilot data would later allow an uplift model, which estimates the incremental effect of an action rather than the outcome itself (M4, abstract only; S8, AMA summary only; neither full paper was reviewed). A control group is also what such a model needs in order to be built.

### 3.4 Decision rules: scale, modify or stop
These are proposed thresholds to be fixed in advance with Company A's finance and retention leads, not to be adjusted after seeing results.

| Decision | Proposed condition |
|---|---|
| **Scale** | Treated customers churn less than controls, with a pre-set confidence level (e.g. 95%, adjusted for the number of arms compared) whose interval excludes zero, **and** the net value per treated customer is positive on the pre-agreed assumptions for margin and horizon, **and** no guardrail is breached. Subgroup-only results (by score band or revenue tertile) are exploratory and are re-tested in a follow-up wave before scaling to that subgroup |
| **Modify** | The effect is positive but net value is not (cost too high, too many non-responders treated), or the effect appears only in some strata (treated as a hypothesis to re-test). Change the offer, lower its cost, narrow the target, or switch to a conditional offer, then re-test |
| **Stop** | No detectable effect at the planned power, negative net value, or a guardrail breached |

---

## 4. Business-value framework

The test of this framework is the success sentence at the top of this document. It keeps each ingredient separate so that no one of them stands in for another.

### 4.1 Concepts and where each comes from
| Concept | Definition | Source today |
|---|---|---|
| Customer churn risk, p | Probability (0–1) that the customer churns in the window without any action; the segment average is what matters for the gate | Model score (sample-based; needs recalibration to the real population) |
| Customer revenue, R | Revenue per month, in currency units; `rev_Mean` is the available proxy | In the data (a proxy, not value; currency unconfirmed) |
| Contribution margin, m | Share of revenue left after variable costs (0–1), so m × R is margin per month | **Not available** |
| Retention offer cost, c | Currency per treated customer: contact cost plus the expected cost of the offer delivered, which includes offers taken up by customers who would have stayed anyway | **Not available** |
| Incremental retention effect, τ | Churn probability without offer minus churn probability with offer (an absolute reduction, 0–1, in percentage points when quoted); cannot exceed p | **Not available**; measured only by the pilot |
| Horizon, H | Months of **additional** margin a saved customer is expected to contribute beyond the churn window, after allowing for later churn (discounting per Company A's finance policy) | **Not available** |
| Expected net business value, EV | Incremental margin minus cost, in currency per treated customer | Derived |
| ROI | Net value divided by total cost (a ratio) | Derived |

### 4.2 Formulas
- Per treated customer: **EV = τ × m × R × H − c**, where c = contact cost + (probability of accepting) × (cost of the offer).
- Campaign: **Net value = Σ EV − fixed programme cost**.
- **ROI = Net value ÷ (Σ c + fixed programme cost)**.
- Write τ = p × s, where s is the share of would-be churners the action saves. Risk therefore sets a **ceiling** on τ but says nothing about s.
- **Feasibility gate (before any pilot):** because τ ≤ p, the most an action could return per treated customer is p × m × R × H, which is reached only if it saved every would-be churner. Units: p is a probability, m a share, R currency per month, H months, so the product is in currency like c. If it is below c for the target group, no action of that cost can pay on retained margin alone. Company A should check this first with its own population-calibrated p, m, R, H and c. The formula counts only retained margin; other benefits (for example avoided replacement or acquisition cost) are excluded unless Company A can evidence and add them.

### 4.3 HYPOTHETICAL sensitivity: break-even retention effect
Break-even τ\* = c ÷ (m × R × H). Inputs below are invented to show the shape of the problem, not Company A estimates: R = 48 revenue units a month (close to the data's median revenue, about 47.5–48.9 by class; currency not confirmed); m, H and c are arbitrary.

| m | H (months) | c = 10 | c = 30 |
|---|---|---|---|
| 20% | 6 | 17.4 pp | 52.1 pp |
| 20% | 12 | 8.7 pp | 26.0 pp |
| 40% | 6 | 8.7 pp | 26.0 pp |
| 40% | 12 | 4.3 pp | 13.0 pp |

(pp = percentage points of churn probability.) Compare with the **HYPOTHETICAL** prior-adjusted hold-out scenarios (T27, assuming label-only sampling, an unchanged feature-risk relationship and base rates of 1/2/3%): precision in the top 10% would be 2.6% / 5.1% / 7.6%, and in the top 20% 2.1% / 4.2% / 6.2%. Since τ cannot exceed p, only the lowest cell (4.3 pp) is even reachable under these hypothetical rates, and only in the 3% scenario, where it would require saving more than half of would-be churners (4.3 ÷ 7.6 ≈ 57%). All other cells exceed the hypothetical segment churn rate. The practical reading, still hypothetical, is that costly offers are hard to justify at low true churn rates, and that **low-cost actions, or offers whose cost is incurred only on acceptance, deserve priority testing**. If the true churn rate turns out to be higher, the picture changes, which is why the true rate is the first information needed.

### 4.4 HYPOTHETICAL pilot sizing (illustration of the method, not an operational requirement)
Control churn rates and effects below are **invented**; Company A's real rates, customer counts, arms and strata are unknown. Formula for one treated arm versus the control, equal allocation, two-sided test: n = (z₁₋α/₂ + z₁₋β)² × [p₀(1−p₀) + p₁(1−p₁)] ÷ (p₀ − p₁)², with power 80% (z₁₋β = 0.84) and the minimum detectable effect equal to the stated absolute reduction.

| Control churn p₀ | Minimum detectable reduction | Customers per arm, α = 0.05 (one comparison) | Customers per arm, α = 0.025 (two treated arms vs control) | Total, three arms |
|---|---|---|---|---|
| 3% | 1 pp | 3,823 | 4,629 | 13,887 |
| 3% | 2 pp | 766 | 927 | 2,781 |
| 6% | 1 pp | 8,155 | 9,876 | 29,628 |
| 6% | 2 pp | 1,861 | 2,253 | 6,759 |

How the pilot in section 3 would change these figures: (1) the α = 0.025 columns apply a Bonferroni correction for two treated arms compared with one shared control; (2) if contacts fail to reach some assigned customers, the intention-to-treat effect is diluted and the required n grows roughly with 1 ÷ (reached share)²; (3) analysing each score band or revenue tertile separately needs the same n **per stratum**, so subgroup conclusions need a much larger pilot; (4) testing whether the effect differs by risk (the learning sample) has less power than the main comparison; (5) assigning whole accounts rather than customers reduces power if lines in one account behave alike. Company A's statisticians should compute the real design from its own rates and the break-even effect in section 4.3.

---|---|---|
| 3% | 1 pp | 3,823 |
| 3% | 2 pp | 766 |
| 6% | 1 pp | 8,155 |
| 6% | 2 pp | 1,861 |

Smaller true effects need far larger arms, so the planned minimum detectable effect should be tied to the break-even effect (section 4.3) from Company A's own numbers.

---

## 5. Implementation roadmap

Durations depend on Company A's data and campaign cycles and are not estimated here. One fixed constraint comes from the churn definition: outcomes need at least the 31–60 day window after contact, plus follow-up beyond it.

| Stage | Main activities | Stakeholders | Data required | Success metrics / gate |
|---|---|---|---|---|
| **1. Data and business validation** | Confirm sampling design and true churn rate; obtain observation date and feature windows; refit and recalibrate on real, time-stamped data with out-of-time validation; confirm conditional-feature timing; run the feasibility gate (4.2) | Analytics, data engineering, finance, retention lead | Full customer base with dates; margin, cost, offer catalogue; definitions of undocumented fields | Out-of-time ROC-AUC and top-tier precision at least comparable to this study (0.687, 0.7605); feasibility gate passed for at least one action; go / no-go |
| **2. Pilot design** | Choose arms, strata, sizes, outcome windows and decision rules; pre-register the analysis plan; legal and privacy review; build contact and logging process | Retention marketing, finance, legal and privacy, care, IT | Contact channels, consent flags, campaign capacity, offer costs | Signed analysis plan with the thresholds in 3.4; power calculation from real rates |
| **3. Controlled execution** | Score, randomise, contact, log everything (assignment, contact, offer, take-up) | Retention, channels, care, handset and device teams | Assignment log; offer and delivery data | Randomisation balance checks pass; contact and delivery on plan; guardrails monitored |
| **4. Measurement** | Analyse as assigned; estimate τ, cost and net value with intervals; check longer-term retention and guardrails; examine effect by score band and revenue tertile | Analytics, finance | Churn outcomes for all arms; margin and cost actuals | Pre-agreed primary and secondary results with confidence intervals |
| **5. Scale-up decision** | Apply the scale / modify / stop rules; if scaling, extend to the segments where the effect held; start a controlled uplift-model effort using the pilot data (M4) and keep a standing control group | Executive sponsor, retention, finance, analytics | Pilot results | Decision recorded; ongoing control group and monitoring in place |

**Principal operational risks and mitigations**
| Risk | Mitigation |
|---|---|
| Model does not hold on real data (timing, shift) | Stage 1 out-of-time validation; recalibration; monitoring |
| Offer cost exceeds value | Feasibility gate; cost-on-acceptance offers; narrow target |
| Discounts given to customers who would have stayed | Control group; report cost per incremental retained customer, not cost per accepted offer |
| Churn postponed, not prevented | Longer follow-up beyond the churn window |
| Customer experience or fairness harm | Legal and care review; guardrails; no loss of entitlements for controls |
| Contamination (controls reached by other campaigns) | Suppression lists; log all contacts |
| Execution capacity | Size the pilot to proven capacity; stagger waves |

---

## 6. Limitations and assumptions

**Data and sampling [Evidence unless noted]**
1. **True population churn rate and sampling design are unknown.** The file is 49.6% churn, far above the 0.75–3% a month typical of postpaid markets (S5), so it is almost certainly case-balanced. Precision, lift, calibration and tier churn shares are **sample-based** and do not transfer to the real population. [Assumption: label-only sampling, if any prior correction is used (M1, M2).]
2. **The observation date and feature windows are unknown**, so the timing of every feature relative to the churn window cannot be verified, and out-of-time validation was impossible. Our ID-order and tenure-cohort tests are shift stress tests, not time tests.
3. **Conditional-feature timing is unresolved.** `change_mou`, `change_rev`, care, adjusted-metric, `actvsubs` and `iwylis_vce_Mean` were excluded from the selected model. Adding them (F3) raised the boosting model's cross-validated ROC-AUC by 0.012, almost entirely through the two `change_*` features (removing them costs 0.011). That gain is not claimed. `iwylis_vce_Mean` is undocumented; the data suggest an inbound-call count but that is an inference.
4. **Predictive performance is moderate.** Hold-out ROC-AUC is 0.687 (CI 0.680–0.694). The model ranks customers better than the baselines but not sharply.
5. **Calibration and tier results are sample-based.** Calibration was good within the balanced sample (ECE 0.009), but cohort-level calibration drifted when the tenure mix changed (mean prediction minus observed up to +0.28 in the 6–10 month cohort, −0.12 at 11–12 months).
6. **No confidence intervals exist for the hold-out risk-tier churn shares** (T30; one decimal, copied from notebook output). The only hold-out intervals are those in T26.
7. The **tenure spike at 11 months** may reflect a constructed cohort or contract expiry; its cause is unconfirmed.

**Commercial**
8. **No measured treatment effect, no proven ROI.** Margin, offer cost, horizon, campaign capacity and any treatment effect are absent from the data and are not assumed. Sections 4.3 and 4.4 are **hypothetical** and should not be quoted as results.
9. The 1–3% base-rate scenarios (T23, T27) are **hypothetical only**.
10. External sources are partly dated or paywalled (S4, S5, S7 summaries only; S5 from 2018), and S8 and M4 were read as summaries or abstracts; none is Company A evidence.

---

## 7. Slide outline (15 slides maximum, not yet built)
**Messages that must survive**
1. Churn risk concentrates in customers past 11 months with handsets over about 300 days (Company A data).
2. The model ranks risk moderately well (hold-out ROC-AUC 0.687), measured on a case-balanced sample, not on the real population.
3. It cannot show who responds to an offer, real-world churn rates, or that any action pays.
4. Highest-risk is not highest-value, so risk, revenue and margin are kept separate.
5. Recommendation: a randomised pilot on the top 10–20% with a no-contact control, with decision rules fixed in advance.
6. Value is judged by incremental net value; the feasibility gate p × m × R × H > c comes first.
7. All sensitivity and sizing figures are hypothetical; no effect or ROI has been measured.
8. Company A must supply the listed information before anything is implemented.

**Slides**
1. Objective and the success sentence
2. Why retention matters, and where churn concentrates (S1, S4, S5, S6; lifecycle and handset age)
3. Evidence base and model performance (validation vs hold-out, sample-based)
4. Risk tiers (T28, T30) and the revenue caution (T29)
5. What the model can and cannot establish
6. Recommendation: randomised pilot on the top 10–20%
7. Pilot design: arms, strata, control, learning sample
8. Value framework: formulas, units and feasibility gate
9. HYPOTHETICAL break-even and pilot sizing (clearly labelled)
10. Roadmap, stakeholders and success metrics
11. Measurement and decision rules: scale, modify, stop
12. Limitations and assumptions
13. Executive summary
14. Information Company A must provide
15. References

---

## 8. References
Existing sources are described in `references/references.md`.
- **S1** GSMA, *The Mobile Economy 2026*.
- **S4** GSMA Intelligence (2025), *The mobile churn challenge* (public summary only).
- **S5** STL Partners (2018), *Telco economics: the price of loyalty* (public summary only; dated).
- **S6** Counterpoint Research (2026), replacement cycles toward four years (summary only).
- **S7** GSMA Intelligence (2011), *O2 records lowest churn rates in UK* (illustrative, dated).
- **S8** Ascarza, E. (2018), *Retention Futility: Targeting High-Risk Customers Might Be Ineffective*, Journal of Marketing Research. Read via the AMA award page: https://www.ama.org/2019/04/24/escarzas-retention-futility-targeting-high-risk-customers-might-be-ineffective-wins-2018-award/ (full paper not read).
- **M1** Saerens, Latinne, Decaestecker (2002), prior adjustment. **M2** King and Zeng (2001), rare-events logistic regression.
- **M4** Gutierrez, P., Gérardy, J.-Y. (2017), *Causal Inference and Uplift Modelling: A Review of the Literature*, PMLR 67: https://proceedings.mlr.press/v67/gutierrez17a.html (abstract page only).
- Project evidence: Phase 1–3 reports, the Phase 3 quality audit, tables T20, T23, T26–T30 in `outputs/tables/`.

---

## Executive summary
Company A's data show churn concentrated among customers past their first year with older handsets. A validated gradient-boosting model (HistGradientBoosting, 105 permitted features) ranks customers moderately well (hold-out ROC-AUC 0.687; top-10% precision 0.7605 and lift 1.53, on a case-balanced sample), and its risk tiers are consistent across validation and hold-out. It cannot say who would respond to an offer, what true churn rates are, or whether any action pays. We therefore recommend a **randomised pilot** among the top 10–20% by risk, with a no-contact control group, a lower-risk learning sample, and two or more candidate actions, judged by incremental net value and pre-agreed scale, modify or stop rules. Before spending on offers, Company A should pass a simple feasibility gate: the maximum value of saving a customer (p × m × R × H) must exceed the cost of the action. Success means creating more business value than the proposal costs to implement.

## Information Company A must provide before implementation
1. True customer-base churn rate and how the file was sampled (and the base size and size of each segment).
2. The observation date, feature windows and how the 31–60 day churn window is built; a time-stamped extract for out-of-time validation.
3. Definitions of `iwylis_vce_Mean` and `recv_sms_Mean`, and timing of `change_mou`, `change_rev`, care, adjusted-metric and `actvsubs` fields.
4. Contract and promotion terms (including what happens at 11 months) and any history of retention campaigns, with their results.
5. Contribution margin by customer or plan, and the currency and meaning of `rev_Mean`.
6. The retention offer catalogue, with unit costs, handset subsidy economics and the valuation horizon H.
7. Campaign capacity, channels, consent and contact rules, and legal and privacy constraints.
8. The split between voluntary and involuntary churn, and Company A's own decision thresholds for scale, modify or stop.
