"""Only JSON-safe fields needed by the interface. Never fetch or echo a submitted URL."""
from __future__ import annotations
import csv
from pathlib import Path
import json
from ui_helpers import contribution_records, display_feature_value, displayed_score, prediction_payload

ROOT = Path(__file__).resolve().parent
REPORTS = ROOT / "reports"
NUMERIC = set(("n threshold accuracy precision_phishing recall_phishing f1_phishing roc_auc pr_auc fpr fnr "
               "tn fp fn tp model_size_bytes inference_ms main before after Sah Phishing fold mean_abs_shap").split())


def read_rows(file: str) -> list[dict]:
    with (REPORTS / file).open(encoding="utf-8-sig", newline="") as fd:
        return [{k: (float(v) if v else None) if k in NUMERIC else v
                 for k, v in r.items()} for r in csv.DictReader(fd)]


def reports(engine) -> dict:
    meta = json.loads((REPORTS / "evaluation.json").read_text(encoding="utf-8"))
    comparison = read_rows("model_comparison.csv")
    active = [r for r in comparison if r["main"]]
    if (meta["threshold"] != engine.threshold or not active or
        any(r["threshold"] != engine.threshold or r["model"] != engine.model_name for r in active)):
        raise ValueError("Versi laporan tidak cocok dengan model.")
    return dict(meta=meta, models=comparison, groups=read_rows("subgroup_metrics.csv"),
                domains=read_rows("tld_errors.csv"), portals=read_rows("portals.csv"),
                folds=read_rows("cross_validation.csv"), features=read_rows("global_shap.csv")[:12],
                csv=(REPORTS / "model_comparison.csv").read_text(encoding="utf-8"))


def analyse(engine, text: str) -> dict:
    r = prediction_payload(engine.predict_url(text))
    safe = {k: r[k] for k in (
        "hostname", "registrable_domain", "academic", "notes", "suffix", "score_phishing",
        "prediction", "threshold", "explanation_base", "explanation_output", "model_name",
        "feature_count", "latency_ms", "expert_weight", "base_score", "academic_score"
    )}
    safe["score_text"] = displayed_score(r["score_phishing"],r["threshold"])
    safe["factors"] = [
        dict(name=t["label"], value=display_feature_value(t["value"]), delta=t["contribution"],
             details=t["explanation"]) for t in contribution_records(r, 12)]
    return safe
