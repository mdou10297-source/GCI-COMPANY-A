// Editable source for presentation/Company_A_Business_Proposal.pptx
// Run:  python3 gen_data.py && node build_deck.js   (applies the theme with the pptx skill's apply_theme.js)
const pptxgen = require("pptxgenjs");
const fs = require("fs"), path = require("path");
const D = JSON.parse(fs.readFileSync(path.join(__dirname, "data.json"), "utf8"));
// PPTX_SKILL_DIR = folder of the pptx skill (contains scripts/apply_theme.js); used only to write theme colours into the file
const SK = process.env.PPTX_SKILL_DIR || fs.readFileSync("/tmp/sk_path", "utf8").trim();
const { applyTheme } = require(path.join(SK, "scripts", "apply_theme.js"));

const THEME = { name: "CompanyA-Consulting", headFontFace: "Calibri", bodyFontFace: "Calibri",
  colors: { dk1: "1F2933", lt1: "FFFFFF", dk2: "14213D", lt2: "F1F4F7", accent1: "1F7A8C", accent2: "14213D",
            accent3: "B26B00", accent4: "A9B4BF", accent5: "5C6773", accent6: "8C2F39", hlink: "1F7A8C", folHlink: "5C6773" } };
const HEX = { teal: "1F7A8C", navy: "14213D", gray: "A9B4BF", slate: "5C6773", amber: "B26B00" };

const pres = new pptxgen();
pres.layout = "LAYOUT_16x9";               // 10 x 5.625 in
pres.theme = { headFontFace: THEME.headFontFace, bodyFontFace: THEME.bodyFontFace };
pres.title = "Company A: a risk-based, randomised retention pilot";
pres.author = "GCI World 2026 project team";
const C = pres.SchemeColor;

pres.defineSlideMaster({ title: "TITLE_DARK", background: { color: THEME.colors.dk2 },
  objects: [
    { placeholder: { options: { name: "title", type: "title", x: 0.6, y: 1.0, w: 8.8, h: 1.3, fontSize: 36, bold: true, color: C.background1, align: "left", valign: "top", margin: 0 }, text: "" } } ] });
pres.defineSlideMaster({ title: "CONTENT", background: { color: THEME.colors.lt1 },
  objects: [ { text: { text: "Company A  |  Randomised retention pilot proposal", options: { x: 0.5, y: 5.28, w: 6, h: 0.25, fontSize: 10, color: C.accent5, margin: 0 } } },
    { placeholder: { options: { name: "title", type: "title", x: 0.5, y: 0.3, w: 9.0, h: 0.85, fontSize: 24, bold: true, color: C.text2, align: "left", valign: "top", margin: 0 }, text: "" } } ],
  slideNumber: { x: 9.0, y: 5.28, w: 0.5, h: 0.25, fontSize: 10, color: C.accent5, align: "right", margin: 0 } });

// ---------- helpers ----------
const body = (s, text, o) => s.addText(text, Object.assign({ isTextBox: true, fontSize: 14, color: C.text1, margin: 0, valign: "top" }, o));
const foot = (s, text) => body(s, text, { x: 0.5, y: 4.88, w: 9.0, h: 0.38, fontSize: 10, color: C.accent5, objectName: "Footnote" });
const panel = (s, x, y, w, h, fill, name) => s.addShape(pres.shapes.RECTANGLE, { x, y, w, h, fill: { color: fill }, line: { color: fill, width: 0 }, objectName: name || "Panel" });
function tile(s, x, y, w, h, big, label, bigSize) {
  panel(s, x, y, w, h, C.background2, "KPI tile");
  body(s, big, { x: x + 0.15, y: y + 0.1, w: w - 0.3, h: h * 0.48, fontSize: bigSize || 30, bold: true, color: C.accent1, valign: "middle", objectName: "KPI value" });
  body(s, label, { x: x + 0.15, y: y + h * 0.55, w: w - 0.3, h: h * 0.42, fontSize: 12, color: C.text1, objectName: "KPI label" });
}
const chartBase = { catAxisLabelFontFace: "+mn-lt", valAxisLabelFontFace: "+mn-lt", dataLabelFontFace: "+mn-lt", titleFontFace: "+mn-lt",
  catAxisLabelFontSize: 11, valAxisLabelFontSize: 11, dataLabelFontSize: 11, titleFontSize: 12, titleColor: HEX.navy,
  catAxisLabelColor: "1F2933", valAxisLabelColor: "5C6773", dataLabelColor: "1F2933", showTitle: true,
  valGridLine: { style: "none" }, catGridLine: { style: "none" }, valAxisHidden: true };
function newSlide(layout, title, notes) {
  const s = pres.addSlide({ masterName: layout });
  s.addText(title, { placeholder: "title" });
  if (notes) s.addNotes(notes);
  return s;
}
const pct = v => v.toFixed(1) + "%";

// ---------- 1 Title ----------
{ const s = newSlide("TITLE_DARK", "A risk-based, randomised retention pilot for Company A",
  "Objective and decision. The sentence on this slide is the success criterion for the whole proposal. Source: approved Business_Proposal.md.");
  body(s, "Business proposal  |  GCI World 2026", { x: 0.6, y: 2.45, w: 8.8, h: 0.4, fontSize: 16, color: C.accent4 });
  panel(s, 0.6, 3.15, 8.8, 0.95, C.accent1, "Success statement panel");
  body(s, "Success means creating more business value than the proposal costs to implement.", { x: 0.85, y: 3.2, w: 8.3, h: 0.85, fontSize: 20, italic: true, color: C.background1, valign: "middle", objectName: "Success sentence" });
  body(s, "Decision requested: approve Stage 1 (data and business validation), the gate before any randomised pilot.", { x: 0.6, y: 4.4, w: 8.8, h: 0.6, fontSize: 14, color: C.background1 }); }

// ---------- 2 Business problem and data insight ----------
{ const s = newSlide("CONTENT", "Churn concentrates in customers past 11 months of tenure with older handsets",
  "Charts: T28 (development set, n = 80,000, sample-based churn shares). Market context: S1 (5.8 bn unique subscribers, about 70% of world population), S4 (about one in seven switched provider in 12 months, summary only), S5 (postpaid churn typically 0.75-3% a month, 2018, order of magnitude). Company A's country is not stated.");
  const hl = (arr, idxs) => arr.map((_, i) => idxs.includes(i) ? HEX.teal : HEX.gray);
  s.addChart(pres.charts.BAR, [{ name: "Churn share", labels: D.tenure.map(r => r[0]), values: D.tenure.map(r => Math.round(r[1] * 10) / 10) }],
    Object.assign({}, chartBase, { x: 0.5, y: 1.3, w: 4.4, h: 2.55, barDir: "col", chartColors: hl(D.tenure, [1]), title: "Churn share by tenure (months)",
      dataLabelFormatCode: '0.0"%"', showValue: true, dataLabelPosition: "outEnd", valAxisMinVal: 0, valAxisMaxVal: 80, barGapWidthPct: 45, showLegend: false }));
  s.addChart(pres.charts.BAR, [{ name: "Churn share", labels: D.handset.map(r => r[0]), values: D.handset.map(r => Math.round(r[1] * 10) / 10) }],
    Object.assign({}, chartBase, { x: 5.1, y: 1.3, w: 4.4, h: 2.55, barDir: "col", chartColors: hl(D.handset, [2]), title: "Churn share by handset age",
      dataLabelFormatCode: '0.0"%"', showValue: true, dataLabelPosition: "outEnd", valAxisMinVal: 0, valAxisMaxVal: 80, barGapWidthPct: 45, showLegend: false }));
  panel(s, 0.5, 3.95, 9.0, 0.85, C.background2, "Context panel");
  body(s, [{ text: "Why it matters: ", options: { bold: true } }, { text: "a saturated market (about 5.8 bn unique subscribers, S1) and about one in seven users switching provider in a year (S4) make retention of existing customers central." }],
    { x: 0.65, y: 4.0, w: 8.7, h: 0.75, fontSize: 13, valign: "middle" });
  foot(s, "Company A data, development set (n = 80,000); churn shares are sample-based (49.6% overall), not real-world rates. Sources: S1, S4.  Highlighted: 11–12 months and 301–400 days."); }

// ---------- 3 Model ----------
{ const s = newSlide("CONTENT", "The model ranks churn risk moderately well on unseen data",
  "Tiles: T26 (hold-out n = 20,000, scored once; ROC-AUC 0.687, 95% bootstrap CI 0.680-0.694; precision@10% 0.7605). Chart: T20 validation mean ROC-AUC, 5x2 repeated stratified CV on 80,000 development rows. The lifecycle rule (E0) is optimistic because its thresholds were read from all rows. Selected by a rule fixed before results: HistGradientBoosting on F2 (105 permitted features).");
  tile(s, 0.5, 1.25, 3.9, 0.9, D.holdout.roc_auc.toFixed(3), "Hold-out ROC-AUC (95% CI " + D.holdout_ci.roc_auc[0].toFixed(3) + "–" + D.holdout_ci.roc_auc[1].toFixed(3) + ")");
  tile(s, 0.5, 2.22, 3.9, 0.9, D.holdout["precision@10"].toFixed(4), "Hold-out precision in the top 10% of scores");
  tile(s, 0.5, 3.19, 3.9, 0.9, "49.6%", "Churn share of the sample (case-balanced)");
  body(s, "HistGradientBoosting  |  feature set F2  |  105 documented features", { x: 0.5, y: 4.2, w: 3.9, h: 0.55, fontSize: 12, bold: true, color: C.text2 });
  s.addChart(pres.charts.BAR, [{ name: "Validation ROC-AUC", labels: D.auc.map(r => r[0]), values: D.auc.map(r => r[1]) }],
    Object.assign({}, chartBase, { x: 4.6, y: 1.25, w: 4.9, h: 3.0, barDir: "bar", catAxisOrientation: "maxMin", chartColors: [HEX.gray, HEX.gray, HEX.slate, HEX.slate, HEX.slate, HEX.teal],
      title: "Validation ROC-AUC (0.5 = random)", dataLabelFormatCode: "0.000", showValue: true, dataLabelPosition: "outEnd", valAxisMinVal: 0.5, valAxisMaxVal: 0.75, barGapWidthPct: 40, showLegend: false }));
  panel(s, 4.6, 4.3, 4.9, 0.55, C.background2, "Caveat panel");
  body(s, "Measured on a 49.6% churn sample. Not the precision Company A would see in its real base.", { x: 4.72, y: 4.33, w: 4.7, h: 0.5, fontSize: 12, bold: true, color: C.accent3, valign: "middle" });
  foot(s, "Validation: 5×2 repeated stratified CV on 80,000 development rows (mean). Hold-out: 20,000 rows, scored once. Lifecycle rule is optimistic (thresholds read from all rows)."); }

// ---------- 4 Risk tiers ----------
{ const s = newSlide("CONTENT", "Risk rises steadily across tiers, but the riskiest customers are not the most valuable",
  "Chart: T30 (hold-out churn share by score tier, copied from stored notebook output at one-decimal precision) beside validation shares from T28. Top 5% tier = 79.6%; the top 10% combined equals hold-out precision@10% = 0.7605. Revenue figures: T28/T29 (development set; rev_Mean is a revenue proxy per month, currency unconfirmed). There are no confidence intervals for the tier shares.");
  const lab = ["Bottom 50%", "Next 30%", "Next 10%", "Next 5%", "Top 5%"];
  s.addChart(pres.charts.BAR, [{ name: "Final hold-out", labels: lab, values: D.tiers.holdout }, { name: "Validation (out-of-fold)", labels: lab, values: D.tiers.validation }],
    Object.assign({}, chartBase, { x: 0.5, y: 1.25, w: 5.3, h: 3.5, barDir: "col", chartColors: [HEX.teal, HEX.gray], title: "Churn share by risk tier (sample-based, %)",
      dataLabelFormatCode: "0.0", showValue: true, dataLabelPosition: "outEnd", valAxisMinVal: 0, valAxisMaxVal: 100, barGapWidthPct: 40, showLegend: true, legendPos: "b", legendFontSize: 11, legendFontFace: "+mn-lt", legendColor: "1F2933" }));
  tile(s, 6.0, 1.3, 3.5, 1.0, "79.6%", "Hold-out churn share, top 5% tier (top 10% combined: 76.05%)", 28);
  tile(s, 6.0, 2.4, 3.5, 1.0, D.rev_top5.toFixed(1) + " vs " + D.rev_avg.toFixed(1), "Mean monthly revenue: top 5% tier vs average", 24);
  tile(s, 6.0, 3.5, 3.5, 1.0, D.low_rev_share_top5.toFixed(1) + "%", "of top-5% customers with revenue data are in the low-revenue tertile (" + D.top5_n_rev[0].toLocaleString("en-US") + " of " + D.top5_n_rev[1].toLocaleString("en-US") + ")", 28);
  foot(s, "Hold-out n = 20,000. Shares are sample-based, not real-world churn rates, and have no confidence intervals. Revenue = rev_Mean proxy (units not confirmed); margin is unknown."); }

// ---------- 5 Can / cannot ----------
{ const s = newSlide("CONTENT", "The model identifies churn risk. It does not identify who will respond to an offer",
  "Supported by T26/T28/T30. Persuadability: the data contain no offers and no control group; S8 (Ascarza 2018) argues response, not risk, should guide targeting - read via the AMA award-page summary only, full paper not reviewed. Calibration (ECE 0.009, slope 1.08) is within the 49.6% sample only.");
  panel(s, 0.5, 1.3, 4.4, 0.5, C.accent1, "Header supports");
  body(s, "What the evidence supports", { x: 0.65, y: 1.3, w: 4.1, h: 0.5, fontSize: 16, bold: true, color: C.background1, valign: "middle" });
  panel(s, 5.1, 1.3, 4.4, 0.5, C.accent5, "Header cannot");
  body(s, "What it cannot establish", { x: 5.25, y: 1.3, w: 4.1, h: 0.5, fontSize: 16, bold: true, color: C.background1, valign: "middle" });
  panel(s, 0.5, 1.8, 4.4, 2.75, C.background2, "Supports body"); panel(s, 5.1, 1.8, 4.4, 2.75, C.background2, "Cannot body");
  const bl = a => a.map((t, i) => ({ text: t, options: { bullet: true, breakLine: i < a.length - 1, paraSpaceAfter: 8 } }));
  body(s, bl(["A ranking of customers by relative churn risk (hold-out ROC-AUC 0.687)", "Where risk concentrates: tenure of 11–12 months and handsets of 301–400 days", "Consistent risk tiers in validation and on the hold-out"]), { x: 0.7, y: 1.95, w: 4.0, h: 2.5, fontSize: 15 });
  body(s, bl(["Who would be persuaded: the data hold no offers and no control group (S8*)", "Real-world churn rates: the sample is 49.6% churn", "That any action reduces churn or pays: effect, margin and ROI are unmeasured"]), { x: 5.3, y: 1.95, w: 4.0, h: 2.5, fontSize: 15 });
  foot(s, "*S8: Ascarza (2018), consulted through the American Marketing Association summary only; the full paper was not reviewed."); }

// ---------- 6 Recommendation ----------
{ const s = newSlide("CONTENT", "Recommendation: pilot on the top 10–20% by risk, then measure what works",
  "Precision values: T26 hold-out (top 10% 0.7605, top 20% 0.713) against the 0.496 sample base rate. Shares of top-decile customers: T28 (38.4% at 11-12 months, 40.8% with 301-400 day handsets; the segments overlap). The 10-20% range is a proposed scope, not an optimised cut: lift is 1.4-1.6 on the sample base rate and margin, cost and treatment effect are unknown.");
  body(s, "Customers ranked by model risk score (low to high)", { x: 0.5, y: 1.25, w: 9, h: 0.3, fontSize: 12, color: C.accent5 });
  panel(s, 0.5, 1.58, 7.2, 0.55, C.accent4, "Not in pilot"); body(s, "Not in pilot: lower 80% by risk", { x: 0.6, y: 1.58, w: 7.0, h: 0.55, fontSize: 13, color: C.text1, valign: "middle", align: "center" });
  panel(s, 7.7, 1.58, 0.9, 0.55, C.accent1, "Band 10-20"); body(s, "10–20%", { x: 7.7, y: 1.58, w: 0.9, h: 0.55, fontSize: 13, bold: true, color: C.background1, valign: "middle", align: "center" });
  panel(s, 8.6, 1.58, 0.9, 0.55, C.accent2, "Band top 10"); body(s, "Top 10%", { x: 8.6, y: 1.58, w: 0.9, h: 0.55, fontSize: 13, bold: true, color: C.background1, valign: "middle", align: "center" });
  const cards = [["Highest observed concentration", "Hold-out precision 0.7605 (top 10%) and 0.713 (top 20%), against a 0.496 sample base rate"],
    ["Where lifecycle drivers sit", "38.4% of top-decile customers are at 11–12 months and 40.8% have 301–400 day handsets (overlapping groups)"],
    ["Bounded exposure, two bands", "A limited group for a first campaign, with two score bands to compare (capacity to be confirmed by Company A)"]];
  cards.forEach((c, i) => { const x = 0.5 + i * 3.05;
    panel(s, x, 2.4, 2.9, 1.85, C.background2, "Reason card");
    body(s, c[0], { x: x + 0.15, y: 2.5, w: 2.6, h: 0.4, fontSize: 14, bold: true, color: C.text2 });
    body(s, c[1], { x: x + 0.15, y: 2.95, w: 2.6, h: 1.25, fontSize: 13 }); });
  panel(s, 0.5, 4.38, 9.0, 0.5, C.background2, "Scope caveat");
  body(s, "A proposed scope, not a proven optimum: lift is moderate (1.4–1.6) and margin, cost and effect data are missing.", { x: 0.65, y: 4.38, w: 8.7, h: 0.5, fontSize: 13, bold: true, color: C.accent3, valign: "middle" }); }

// ---------- 7 Pilot design ----------
{ const s = newSlide("CONTENT", "Pilot design: two treatment arms and a no-contact control, randomised within strata",
  "Arm A tools (early upgrade, handset discount, trade-in) are named in S5 and S7, which did not quantify their effect. Arm B is our own suggestion without a cited source. Randomisation unit: account or household where several lines share one (data hold uniqsubs/actvsubs, suggesting multi-line accounts; Company A to confirm). Outcome: churn with the model's definition, reference date = contact date, analysed as assigned. Company A must confirm how churn in days 0-30 is treated.");
  const arms = [["A", "Handset-lifecycle offer", "Early-upgrade eligibility, handset discount or trade-in", C.accent1], ["B", "Lower-cost, non-handset action", "For example a proactive plan review or care call", C.accent2], ["C", "Control: no proactive contact", "Entitlements unchanged; receives no offer during the pilot", C.accent5]];
  arms.forEach((a, i) => { const x = 0.5 + i * 3.05;
    panel(s, x, 1.3, 2.9, 1.7, C.background2, "Arm card");
    s.addShape(pres.shapes.OVAL, { x: x + 0.15, y: 1.42, w: 0.5, h: 0.5, fill: { color: a[3] }, line: { color: a[3], width: 0 }, objectName: "Arm badge" });
    body(s, a[0], { x: x + 0.15, y: 1.42, w: 0.5, h: 0.5, fontSize: 16, bold: true, color: C.background1, align: "center", valign: "middle" });
    body(s, a[1], { x: x + 0.75, y: 1.4, w: 2.05, h: 0.55, fontSize: 14, bold: true, color: C.text2, valign: "middle" });
    body(s, a[2], { x: x + 0.15, y: 2.1, w: 2.6, h: 0.85, fontSize: 13 }); });
  const items = [["Stratified random assignment", "Within score band (top 10% / 10–20%) and revenue tertile, fixed before contact"],
    ["Account-level randomisation", "Lines sharing an account stay together; subject to Company A confirming its account structure"],
    ["Lower-risk learning sample", "A small random sample outside the top 20% tests whether the effect varies with risk"],
    ["Outcome and guardrails", "Churn, same definition as the model, measured from contact date; complaints, opt-outs and cost per saved customer tracked"]];
  items.forEach((it, i) => { const x = 0.5 + (i % 2) * 4.55, y = 3.15 + Math.floor(i / 2) * 0.85;
    panel(s, x, y, 4.45, 0.78, C.background2, "Design item");
    body(s, [{ text: it[0] + ". ", options: { bold: true, color: C.text2 } }, { text: it[1] }], { x: x + 0.12, y, w: 4.2, h: 0.78, fontSize: 12, valign: "middle" }); });
  foot(s, "Arm A tools are named in S5 and S7 (effects not quantified). Arm B is our suggestion without a cited source. Company A must confirm which actions it can offer."); }

// ---------- 8 Value framework ----------
{ const s = newSlide("CONTENT", "Value is judged by incremental net value, with each ingredient kept separate",
  "Formulas from the approved proposal, section 4. EV = tau x m x R x H - c per treated customer; since tau <= p (tau = p x s, s = share of would-be churners saved), the most an action could return is p x m x R x H. The framework counts retained margin only; other benefits are excluded unless Company A can evidence them. p must be population-calibrated; the model score is sample-based.");
  panel(s, 0.5, 1.3, 3.2, 1.45, C.accent2, "Formula box");
  body(s, "Net value per treated customer", { x: 0.65, y: 1.38, w: 2.9, h: 0.3, fontSize: 13, color: C.accent4 });
  body(s, "EV = τ × m × R × H − c", { x: 0.65, y: 1.75, w: 2.9, h: 0.85, fontSize: 20, bold: true, color: C.background1, valign: "middle" });
  panel(s, 0.5, 2.9, 3.2, 1.85, C.accent1, "Gate box");
  body(s, "Feasibility gate, before any pilot", { x: 0.65, y: 2.98, w: 2.9, h: 0.3, fontSize: 13, color: C.background1 });
  body(s, "p × m × R × H > c", { x: 0.65, y: 3.35, w: 2.9, h: 0.55, fontSize: 20, bold: true, color: C.background1, valign: "middle" });
  body(s, "Even saving every would-be churner cannot pay otherwise (τ ≤ p)", { x: 0.65, y: 3.95, w: 2.9, h: 0.7, fontSize: 13, color: C.background1 });
  const H = t => ({ text: t, options: { bold: true, color: "FFFFFF", fill: { color: HEX.navy }, fontSize: 13 } });
  const st = (t, ok) => ({ text: t, options: { color: ok ? HEX.teal : HEX.amber, bold: true, fontSize: 13 } });
  const rows = [[H("Symbol"), H("Meaning"), H("Status today")],
    ["p", "Churn probability without action", st("Model score*", true)],
    ["R", "Revenue per month", st("rev_Mean proxy", true)],
    ["m", "Contribution margin (share of R)", st("Not available", false)],
    ["c", "Cost per treated customer", st("Not available", false)],
    ["τ", "Retention effect, τ ≤ p", st("Pilot measures it", false)],
    ["H", "Extra months of margin per save", st("Not available", false)],
    ["ROI", "Net value ÷ total cost", st("Derived", true)]];
  s.addTable(rows.map((r, i) => i === 0 ? r : r.map((c, j) => typeof c === "string" ? { text: c, options: { fontSize: 13, bold: j === 0, color: HEX.navy } } : c)),
    { x: 3.9, y: 1.3, w: 5.6, colW: [0.8, 2.9, 1.9], rowH: 0.43, fontFace: "Calibri", valign: "middle", border: { type: "solid", color: "D5DBE1", pt: 0.75 }, fill: { color: "FFFFFF" }, margin: [0.03, 0.08, 0.03, 0.08] });
  foot(s, "*Sample-based. Retained margin only; other benefits are excluded unless Company A evidences them. Units: p probability, m share, R currency per month, H months, c currency."); }

// ---------- 9 Hypothetical ----------
{ const s = newSlide("CONTENT", "Illustration only: break-even effects and pilot sizes depend on inputs Company A must supply",
  "All figures on this slide are HYPOTHETICAL, computed from the stated formulas with invented inputs. R = 48 is near the data's median revenue (47.5-48.9 by class); m, H, c, control churn and effects are arbitrary. Break-even tau* = c / (m x R x H). Sizing: n = (z_{1-alpha/2} + z_{1-beta})^2 [p0(1-p0) + p1(1-p1)] / (p0-p1)^2 per arm, power 80%, equal allocation; alpha = 0.025 corresponds to two treated arms compared with one shared control (Bonferroni). Hypothetical top-10% precision at 1/2/3% base rates (T27): 2.6/5.1/7.6%; assumes label-only sampling and an unchanged risk relationship (M1, M2). Not an operational requirement.");
  panel(s, 0.5, 1.22, 9.0, 0.5, C.accent3, "Hypothetical banner");
  body(s, "HYPOTHETICAL — ILLUSTRATIVE ASSUMPTIONS, NOT COMPANY A RESULTS", { x: 0.6, y: 1.22, w: 8.8, h: 0.5, fontSize: 16, bold: true, color: C.background1, valign: "middle", align: "center", objectName: "Hypothetical banner text" });
  const H = t => ({ text: t, options: { bold: true, color: "FFFFFF", fill: { color: HEX.navy }, fontSize: 12, align: "center" } });
  const cell = t => ({ text: String(t), options: { fontSize: 13, align: "center", color: HEX.navy } });
  body(s, "Break-even retention effect, τ* = c ÷ (m × R × H)", { x: 0.5, y: 1.8, w: 4.4, h: 0.28, fontSize: 13, bold: true, color: C.text2 });
  s.addTable([[H("m"), H("H (months)"), H("c = 10"), H("c = 30")]].concat(D.breakeven.map(r => [cell(Math.round(r[0] * 100) + "%"), cell(r[1]), cell(r[2][0].toFixed(1) + " pp"), cell(r[2][1].toFixed(1) + " pp")])),
    { x: 0.5, y: 2.1, w: 4.4, colW: [0.8, 1.2, 1.2, 1.2], rowH: 0.33, fontFace: "Calibri", valign: "middle", border: { type: "solid", color: "D5DBE1", pt: 0.75 } });
  body(s, "Customers needed (illustrative, α = 0.025)", { x: 5.1, y: 1.8, w: 4.4, h: 0.28, fontSize: 13, bold: true, color: C.text2 });
  s.addTable([[H("Control churn"), H("Min. effect"), H("Per arm"), H("3 arms")]].concat(D.sizing.map(r => [cell(Math.round(r[0] * 100) + "%"), cell(Math.round(r[1] * 100) + " pp"), cell(r[3].toLocaleString("en-US")), cell(r[4].toLocaleString("en-US"))])),
    { x: 5.1, y: 2.1, w: 4.4, colW: [1.25, 1.05, 1.1, 1.0], rowH: 0.33, fontFace: "Calibri", valign: "middle", border: { type: "solid", color: "D5DBE1", pt: 0.75 } });
  body(s, [{ text: "Invented inputs: ", options: { bold: true } }, { text: "R = 48 revenue units a month (near the data's median); m, H, c, control churn and effects are arbitrary. Sizing assumes 80% power and equal allocation, and ignores undelivered contacts, strata and account clustering. Not an operational requirement." }],
    { x: 0.5, y: 3.9, w: 9.0, h: 0.68, fontSize: 13, color: C.text1 });
  body(s, [{ text: "Reading: ", options: { bold: true, color: C.accent3 } }, { text: "since τ ≤ p, only the lowest cell (4.3 pp) is reachable even in a hypothetical 3% scenario (top-10% churn 7.6%), and only if over half of would-be churners are saved." }],
    { x: 0.5, y: 4.62, w: 9.0, h: 0.5, fontSize: 13, color: C.text1 }); }

// ---------- 10 Roadmap ----------
{ const s = newSlide("CONTENT", "Five stages, each with a gate, before any scale-up",
  "Roadmap from the approved proposal, section 5. Durations are not estimated: outcomes need at least the 31-60 day window after contact plus follow-up. Stage 1 gate: out-of-time performance at least comparable to this study (hold-out ROC-AUC 0.687, precision@10% 0.7605) and the feasibility gate passed for at least one action.");
  const st = [["1", "Data and business validation", "Refit on real data; confirm churn rate and definitions; run the feasibility gate", "Go / no-go on out-of-time results and feasibility"],
    ["2", "Pilot design", "Arms, strata, power, decision rules; legal and privacy review", "Signed analysis plan"],
    ["3", "Controlled execution", "Score, randomise, contact; log every assignment and offer", "Balance checks pass; delivery on plan"],
    ["4", "Measurement", "Effect as assigned, net value with intervals, longer-term retention", "Pre-agreed results"],
    ["5", "Scale-up decision", "Scale, modify or stop; keep a standing control group", "Decision recorded"]];
  st.forEach((r, i) => { const x = 0.5 + i * 1.82, w = 1.72;
    panel(s, x, 1.3, w, 0.8, i === 0 ? C.accent1 : C.accent2, "Stage header");
    body(s, r[0] + "  " + r[1], { x: x + 0.08, y: 1.3, w: w - 0.16, h: 0.8, fontSize: 13, bold: true, color: C.background1, valign: "middle" });
    panel(s, x, 2.1, w, 1.45, C.background2, "Stage body"); body(s, r[2], { x: x + 0.08, y: 2.17, w: w - 0.16, h: 1.35, fontSize: 13 });
    panel(s, x, 3.6, w, 0.95, C.background2, "Stage gate"); body(s, [{ text: "Gate: ", options: { bold: true, color: C.accent1 } }, { text: r[3] }], { x: x + 0.08, y: 3.63, w: w - 0.16, h: 0.89, fontSize: 12, valign: "middle" }); });
  body(s, [{ text: "Stakeholders: ", options: { bold: true } }, { text: "retention, finance, analytics and data engineering, legal and privacy, care and channels, executive sponsor" }], { x: 0.5, y: 4.62, w: 9.0, h: 0.4, fontSize: 13 });
  body(s, "Durations are not estimated; outcomes need at least the 31–60 day window after contact plus follow-up.", { x: 0.5, y: 5.02, w: 9.0, h: 0.2, fontSize: 10, color: C.accent5, objectName: "Footnote" }); }

// ---------- 11 Measurement and decision rules ----------
{ const s = newSlide("CONTENT", "Decision rules are fixed before the pilot starts: scale, modify or stop",
  "From the approved proposal, section 3.4. Thresholds and confidence levels (for example 95%, adjusted for the number of arms) are to be agreed with Company A's finance and retention leads in advance. Subgroup-only effects are exploratory and re-tested in a follow-up wave. Treatment effect, margin and ROI remain unmeasured until the pilot is run.");
  body(s, [{ text: "Measured: ", options: { bold: true, color: C.text2 } }, { text: "churn of treated vs control, as assigned; net value per treated customer; longer-term retention (to catch churn that is only postponed); guardrails (complaints, opt-outs, downgrades, discounts to customers who would have stayed)." }],
    { x: 0.5, y: 1.25, w: 9.0, h: 0.8, fontSize: 13 });
  const cols = [["Scale", C.accent1, "Treated churn below control with a pre-set, arm-adjusted confidence interval excluding zero, positive net value on pre-agreed margin and horizon, and no guardrail breached"],
    ["Modify", C.accent3, "Effect is positive but net value is not, or appears only in some strata: change the offer, lower its cost, narrow the target or make it conditional, then re-test"],
    ["Stop", C.accent5, "No detectable effect at the planned power, negative net value, or a guardrail breached"]];
  cols.forEach((c, i) => { const x = 0.5 + i * 3.05;
    panel(s, x, 2.15, 2.9, 0.5, c[1], "Decision header"); body(s, c[0], { x: x + 0.15, y: 2.15, w: 2.6, h: 0.5, fontSize: 16, bold: true, color: C.background1, valign: "middle" });
    panel(s, x, 2.65, 2.9, 1.65, C.background2, "Decision body"); body(s, c[2], { x: x + 0.15, y: 2.75, w: 2.6, h: 1.5, fontSize: 13 }); });
  body(s, "Subgroup-only results are exploratory and are re-tested in a follow-up wave before scaling to that subgroup.", { x: 0.5, y: 4.42, w: 9.0, h: 0.4, fontSize: 12, bold: true, color: C.accent3 });
  foot(s, "Thresholds and confidence levels are agreed with Company A's finance and retention leads before launch. No treatment effect, margin or ROI has been measured."); }

// ---------- 12 Limitations ----------
{ const s = newSlide("CONTENT", "What this evidence cannot tell Company A yet",
  "From the approved proposal, section 6. The 1-3% base-rate scenarios (T23, T27) are hypothetical only. Cohort calibration drift: mean prediction minus observed up to +0.28 in the 6-10 month cohort and -0.12 at 11-12 months (HG-F2, V2 robustness, T22). No confidence intervals exist for hold-out risk-tier shares.");
  const L = [["True churn rate and sampling design unknown", "The file is 49.6% churn, so results are sample-based"],
    ["Observation date and feature windows unknown", "Feature timing unverified; no out-of-time test was possible"],
    ["Conditional features excluded", "Timing of change_mou, change_rev, care and adjusted fields is unconfirmed"],
    ["Moderate predictive performance", "Hold-out ROC-AUC 0.687 (95% CI " + D.holdout_ci.roc_auc[0].toFixed(3) + "–" + D.holdout_ci.roc_auc[1].toFixed(3) + ")"],
    ["Calibration and tier results are sample-based", "No confidence intervals for hold-out risk-tier churn shares"],
    ["No measured treatment effect, margin or ROI", "Sizing and break-even figures are hypothetical"],
    ["1–3% base-rate scenarios are hypothetical", "Assume label-only sampling and an unchanged risk relationship"],
    ["Calibration drifts when the tenure mix changes", "Up to +0.28 in the 6–10 month cohort"]];
  L.forEach((l, i) => { const x = 0.5 + (i % 2) * 4.55, y = 1.3 + Math.floor(i / 2) * 0.88;
    panel(s, x, y, 4.45, 0.8, C.background2, "Limitation card");
    s.addShape(pres.shapes.OVAL, { x: x + 0.1, y: y + 0.2, w: 0.4, h: 0.4, fill: { color: HEX.navy }, line: { color: HEX.navy, width: 0 }, objectName: "Number badge" });
    body(s, String(i + 1), { x: x + 0.1, y: y + 0.2, w: 0.4, h: 0.4, fontSize: 13, bold: true, color: C.background1, align: "center", valign: "middle" });
    body(s, [{ text: l[0], options: { bold: true, color: C.text2, breakLine: true } }, { text: l[1], options: { fontSize: 12 } }], { x: x + 0.6, y, w: 3.75, h: 0.8, fontSize: 12, valign: "middle" }); }); }

// ---------- 13 Executive summary ----------
{ const s = newSlide("CONTENT", "Executive summary: test before scaling, and prove value with a control group",
  "Executive summary from the approved proposal. Figures: hold-out ROC-AUC 0.687, precision@10% 0.7605, lift 1.53 on a 49.6% case-balanced sample (T26). The closing sentence is the success criterion.");
  const pts = ["Churn concentrates in customers past 11 months with handsets of 300+ days (Company A data).",
    "The selected model (HistGradientBoosting, 105 features) ranks risk moderately well: hold-out ROC-AUC 0.687, top-10% precision 0.7605, on a case-balanced sample.",
    "It cannot show who responds to an offer, real-world churn rates, or that any action pays. High risk is not high value.",
    "Pilot the top 10–20% by risk with two treatment arms and a no-contact control, randomised by account, with decision rules fixed in advance.",
    "Check feasibility first: p × m × R × H must exceed c. Margin, cost and effect are unmeasured; all sizing figures are hypothetical."];
  pts.forEach((p, i) => { const y = 1.3 + i * 0.66;
    s.addShape(pres.shapes.OVAL, { x: 0.5, y: y + 0.08, w: 0.42, h: 0.42, fill: { color: HEX.teal }, line: { color: HEX.teal, width: 0 }, objectName: "Number badge" });
    body(s, String(i + 1), { x: 0.5, y: y + 0.08, w: 0.42, h: 0.42, fontSize: 14, bold: true, color: C.background1, align: "center", valign: "middle" });
    body(s, p, { x: 1.1, y, w: 8.4, h: 0.6, fontSize: 13, valign: "middle" }); });
  panel(s, 0.5, 4.6, 9.0, 0.6, C.accent2, "Closing panel");
  body(s, "Success means creating more business value than the proposal costs to implement.", { x: 0.65, y: 4.6, w: 8.7, h: 0.6, fontSize: 15, italic: true, bold: true, color: C.background1, valign: "middle" }); }

// ---------- 14 Information required ----------
{ const s = newSlide("CONTENT", "Eight items Company A must provide before implementation",
  "From the approved proposal, closing list. Items 1-4 concern data and evidence; items 5-8 concern commercial and operational inputs.");
  const G = [["Data and evidence", C.accent1, ["True churn rate of the customer base and how the file was sampled (base size and segment sizes)",
      "Observation date, feature windows and how the 31–60 day churn window is built; a time-stamped extract",
      "Definitions of iwylis_vce_Mean and recv_sms_Mean; timing of change_mou, change_rev, care, adjusted and actvsubs fields",
      "Contract and promotion terms (including what happens at 11 months) and results of any past retention campaigns"]],
    ["Commercial and operational", C.accent2, ["Contribution margin by customer or plan; currency and meaning of rev_Mean",
      "Retention offer catalogue with unit costs, handset subsidy economics and the valuation horizon H",
      "Campaign capacity, channels, consent and contact rules; legal and privacy constraints",
      "Voluntary vs involuntary churn split, account structure, and Company A's scale, modify and stop thresholds"]]];
  G.forEach((g, gi) => { const x = 0.5 + gi * 4.6;
    panel(s, x, 1.3, 4.4, 0.45, g[1], "Group header"); body(s, g[0], { x: x + 0.15, y: 1.3, w: 4.1, h: 0.45, fontSize: 15, bold: true, color: C.background1, valign: "middle" });
    g[2].forEach((t2, k) => { const y = 1.83 + k * 0.75, n = gi * 4 + k + 1;
      panel(s, x, y, 4.4, 0.69, C.background2, "Info card");
      s.addShape(pres.shapes.OVAL, { x: x + 0.1, y: y + 0.17, w: 0.36, h: 0.36, fill: { color: g[1] === C.accent1 ? HEX.teal : HEX.navy }, line: { color: HEX.teal, width: 0 }, objectName: "Number badge" });
      body(s, String(n), { x: x + 0.1, y: y + 0.17, w: 0.36, h: 0.36, fontSize: 13, bold: true, color: C.background1, align: "center", valign: "middle" });
      body(s, t2, { x: x + 0.55, y, w: 3.75, h: 0.69, fontSize: 12, valign: "middle" }); }); });
  foot(s, "Needed before any pilot launch; the feasibility gate and the pilot design cannot be finalised without them."); }

// ---------- 15 References ----------
{ const s = newSlide("CONTENT", "References and evidence base",
  "Full URLs, access dates and verification status for every source are in references/references.md (sections A, F and G). S8 and M4 were consulted as summary/abstract pages only.");
  const R = [
    ["S1", "GSMA (2026). The Mobile Economy 2026. gsma.com"],
    ["S4", "GSMA Intelligence (2025). The mobile churn challenge. gsmaintelligence.com (public summary only)"],
    ["S5", "STL Partners (2018). Telco economics: the price of loyalty. stlpartners.com (public summary only; dated)"],
    ["S6", "Counterpoint Research (2026). Memory crisis pushes global smartphone replacement cycles toward 4 years. counterpointresearch.com (summary only)"],
    ["S7", "GSMA Intelligence (2011). O2 records lowest churn rates in UK. gsmaintelligence.com (public text only; dated, illustrative)"],
    ["S8", "Ascarza, E. (2018). Retention Futility: Targeting High-Risk Customers Might Be Ineffective. Journal of Marketing Research. Consulted through the AMA award-page summary (ama.org) only; the full paper was not reviewed"],
    ["M4", "Gutierrez, P., Gérardy, J.-Y. (2017). Causal Inference and Uplift Modelling: A Review of the Literature. PMLR 67. proceedings.mlr.press/v67/gutierrez17a.html. Abstract page only; the full text was not reviewed"],
    ["M1, M2", "Saerens et al. (2002), prior adjustment; King and Zeng (2001), rare-events logistic regression (basis of the hypothetical base-rate scenarios)"],
    ["Data", "Company A customer file (100,000 customers); Phase 1–3 reports, quality audit and tables T20, T26–T30 (project outputs folder)"]];
  const rows = R.map(r => [{ text: r[0], options: { bold: true, color: HEX.teal, fontSize: 12, valign: "top" } }, { text: r[1], options: { fontSize: 12, color: "1F2933", valign: "top" } }]);
  s.addTable(rows, { x: 0.5, y: 1.15, w: 9.0, colW: [0.8, 8.2], fontFace: "Calibri", border: { type: "none" }, margin: [0.02, 0.05, 0.02, 0.05], rowH: 0.3 });
  foot(s, "Full URLs and verification notes: references/references.md. Company A's country is not stated and none is assumed."); }

const OUT = path.resolve(__dirname, "..", "Company_A_Business_Proposal.pptx");
pres.writeFile({ fileName: OUT }).then(() => applyTheme(OUT, THEME)).then(() => console.log("written", OUT));
