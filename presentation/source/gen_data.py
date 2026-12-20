"""Reads saved project tables (read-only) and writes data.json for build_deck.js.
Every chart value in the deck comes from this file; nothing is typed in by hand."""
import json, pandas as pd
from pathlib import Path
T = Path(__file__).resolve().parents[2] / "outputs" / "tables"
s = pd.read_csv(T/"T20_cv_summary.csv", index_col=0)
seg = pd.read_csv(T/"T28_risk_segments.csv")
t30 = pd.read_csv(T/"T30_holdout_risk_tiers.csv")
h = pd.read_csv(T/"T26_holdout_results.csv").set_index("metric")
cr = pd.read_csv(T/"T29_risk_by_revenue.csv")
t27 = pd.read_csv(T/"T27_holdout_prior_scenarios.csv").set_index("Unnamed: 0")
d = {}
d["tenure"] = seg[seg.segment_type=="tenure"][["segment","churn_share_pct"]].values.tolist()
d["handset"] = seg[seg.segment_type=="handset_age"][["segment","churn_share_pct"]].values.tolist()
runs = [("B1","Handset age only"),("E0","Lifecycle rule"),("HG-F1","Boosting, F1"),("LO-F2","Logistic, F2"),("RF-F2","Forest, F2"),("HG-F2","Boosting, F2")]
d["auc"] = [[lab, round(float(s.loc[r,"roc_auc_mean"]),3)] for r,lab in runs]
d["tiers"] = {"labels": t30.tier.tolist(), "holdout": t30.churn_share_pct.tolist(), "validation": t30.validation_dev_oof_churn_share_pct.tolist()}
d["holdout"] = {k: float(h.loc[k,"final_holdout"]) for k in ["roc_auc","pr_auc","precision@5","precision@10","precision@20","lift@10","ece","cal_slope"]}
d["holdout_ci"] = {k: [float(h.loc[k,"holdout_ci_low"]), float(h.loc[k,"holdout_ci_high"])] for k in ["roc_auc","precision@10"]}
d["val"] = {"roc_auc": float(h.loc["roc_auc","validation_default_cv_mean"]), "roc_sd": float(h.loc["roc_auc","validation_cv_sd"])}
t5 = seg[(seg.segment_type=="tier")&(seg.segment=="Top 5%")].iloc[0]
tiers = seg[seg.segment_type=="tier"]
d["rev_top5"] = round(float(t5.mean_revenue),1)
d["rev_avg"] = round(float((tiers.mean_revenue*tiers.n).sum()/tiers.n.sum()),1)
c5 = cr[cr.tier=="Top 5%"].set_index("revenue_tertile").n
d["low_rev_share_top5"] = round(float(c5["Low revenue"]/c5.sum()*100),1); d["top5_n_rev"]=[int(c5["Low revenue"]),int(c5.sum())]
d["t27"] = {r: [round(float(t27.loc[r,c]),3) for c in ["pi=1%","pi=2%","pi=3%"]] for r in ["precision@10","precision@20"]}
d["top10_share"] = {"tenure_11_12": round(float(seg[(seg.segment_type=="tenure")&(seg.segment=="11-12")].share_of_top10pct_scores.iloc[0]),1),
                    "handset_301_400": round(float(seg[(seg.segment_type=="handset_age")&(seg.segment=="301-400 d")].share_of_top10pct_scores.iloc[0]),1)}
# hypothetical illustration, computed here from the stated formulas (invented inputs)
from scipy.stats import norm
import math
R=48
d["breakeven"] = [[m,H,[round(c/(m*R*H)*100,1) for c in (10,30)]] for m in (0.2,0.4) for H in (6,12)]
def n(p0,dd,alpha):
    z=norm.ppf(1-alpha/2)+norm.ppf(0.8); p1=p0-dd
    return math.ceil(z**2*(p0*(1-p0)+p1*(1-p1))/dd**2)
d["sizing"] = [[p0,dd,n(p0,dd,.05),n(p0,dd,.025),3*n(p0,dd,.025)] for p0,dd in [(.03,.01),(.03,.02),(.06,.01),(.06,.02)]]
json.dump(d, open(Path(__file__).parent/"data.json","w"), indent=1)
print(json.dumps(d)[:1500])
