# References (Phase 1)

All external pages below were opened with a fetch tool on **2026-12-10/11**. "Verified" states what could actually be read. Where a page was paywalled, only the public summary was visible and no figure beyond it is used.

## A. External market sources

| ID | Source | Published | Verified | URL |
|----|--------|-----------|----------|-----|
| S1 | GSMA, *The Mobile Economy 2026* | 2026 (URL path shows 2026/02; the page gives no day) | Document text opened | https://www.gsma.com/solutions-and-impact/connectivity-for-good/mobile-economy/wp-content/uploads/2026/02/The-Mobile-Economy-2026.pdf |
| S2 | Ericsson, *Mobility Report* June 2026, press release "5G subscriptions top three billion as uplink gains momentum" | 2026-06-16 | Full release opened | https://www.ericsson.com/en/press-releases/2026/6/ericsson-mobility-report-5g-subscriptions-top-three-billion-as-uplink-gains-momentum |
| S3 | Ericsson, *Mobility Report* November 2026 (PDF) | 2026-11 (no day given) | First 100,000 of 142,101 characters read | https://www.ericsson.com/4acc91/assets/local/reports-papers/mobility-report/documents/2026/ericsson-mobility-report-november-2026.pdf |
| S4 | GSMA Intelligence, *The mobile churn challenge: where loyalty is lowest and four recommendations for operators* | 2025-07 | **Paywalled**: public summary only | https://www.gsmaintelligence.com/research/the-mobile-churn-challenge-where-loyalty-is-lowest-and-four-recommendations-for-operators |
| S5 | STL Partners, *Telco economics: the price of loyalty* | 2018-02 (page modified 2023-03-29) | **Paywalled**: public summary only; dated | https://stlpartners.com/research/telco-economics-the-price-of-loyalty/ |
| S6 | Counterpoint Research, *Memory crisis pushes global smartphone replacement cycles toward 4 years* | 2026-08-13 (updated 2026-12-04) | Page summary read; full report not read | https://counterpointresearch.com/en/reports/memory-crisis-pushes-global-smartphone%20replacement-cycles-toward-4-years |
| S7 | GSMA Intelligence, *O2 records lowest churn rates in UK* | 2011-04 | **Paywalled**: public text only; very dated, illustrative | https://www.gsmaintelligence.com/research/o2-records-lowest-churn-rates-in-uk-o2-uk-success-in-customer-retention-linked-to-iphone-loyalty-schemes-and-sim-only-contracts |

### Facts taken from each source (and where they are used)
- **S1:** 5.8 bn unique mobile subscribers in 2025 (~70% of the world population), 8.8 bn connections; AI capabilities shape purchase and upgrade cycles. Used for market saturation.
- **S2:** 5G subscriptions 3.1 bn, forecast 6.4 bn by end-2031; 5G carried 48% of mobile data traffic at end-2025 (forecast 85% by 2031). Used for the device and network transition.
- **S3:** 5G above 3.4 bn (close to 40% of subscriptions); 4G down 82 m in Q3 2026 to ~4.4 bn; 8,870 m subscriptions (Nov 2025). Used for the same purpose as S2.
- **S4:** about one in seven mobile users switched provider in the prior 12 months (12 markets); value for money is the top reason; network quality and bundling are the strongest levers. Used to convert annual switching to a monthly rate (about 1.3%).
- **S5:** postpaid churn typically 0.75-3% per month; acquisition cost ~4.5x monthly ARPU (postpaid); discounted handsets and early-upgrade flexibility are listed as retention actions. Used for the base-rate contrast and as an economic anchor. Old: order of magnitude only.
- **S6:** replacement cycles are extending toward four years in 2026-27; postpaid/premium markets absorb prices through financing and trade-ins. Used for the handset-lifecycle argument.
- **S7:** exclusive handsets and early-upgrade schemes coincided with low contract churn at one UK operator; the scheme's own effect was not quantified. Illustrative only.

## B. Not used (unverified)
- The oft-quoted claim that winning a new customer costs "5 to 25 times" more than keeping one (attributed to Harvard Business Review). The original page could not be fetched in this session, so the figure is **not** used.

## C. Internal project material
- *Company A Dataset Overview* (`ENG_Company _A_ Dataset Overview.docx`): column definitions and the churn definition (31-60 days after the observation date).
- *README.docx* and *Final Assignment: Practical Guide & Examples* (Matsuo-Iwasawa Lab, University of Tokyo): assignment requirements and workflow.
- `tutorial.ipynb`: used for the loading pattern only. Its conclusions were re-tested and not copied (e.g. its claim that old equipment drives churn was re-examined within tenure bands).
- Data: `telecom/Client.csv`, `telecom/Record.csv` (Company A, anonymised).

## D. Methods
- Wilson score interval for proportions: E. B. Wilson (1927), used for all 95% intervals. Univariate ROC-AUC via scikit-learn (`roc_auc_score`); Spearman correlation and chi-square test via SciPy.

## E. Generative-AI use
- This analysis was produced with Claude (Anthropic) in a Claude Code session. **Chat URL: [lien de session retiré] The assignment README asks for the chat URL of any generative-AI use to be listed.

## F. Methodological references added in Phase 2
Verified through search-result listings on 2026-12-11 (titles, authors, year and DOI or catalogue page seen); the full texts were not opened.

| ID | Reference | Used for | URL |
|----|-----------|----------|-----|
| M1 | Saerens, M., Latinne, P., Decaestecker, C. (2002). *Adjusting the Outputs of a Classifier to New A Priori Probabilities: A Simple Procedure.* Neural Computation. DOI 10.1162/089976602753284446 | Shifting sample probabilities to a different base rate (prior correction) | https://dipot.ulb.ac.be/dspace/bitstream/2013/68391/1/Decaestecker_NeuralComp02.pdf |
| M2 | King, G., Zeng, L. (2001). *Logistic Regression in Rare Events Data.* Political Analysis 9(2), 137-163 | Prior correction for label-based (case-control) sampling | https://gking.harvard.edu/publication/logistic-regression-in-rare-events-data/ |
| M3 | Nadeau, C., Bengio, Y. (1999/2000). *Inference for the Generalization Error.* NIPS 12 (journal version: Machine Learning, 2003, not opened) | Corrected variance for paired comparisons over repeated CV folds | https://papers.nips.cc/paper/1661-inference-for-the-generalization-error |

The simulation in notebook Section 15 that checks the prior-correction code uses simulated data only; it is not an external source.


