"""Smoke checks for the Streamlit server and the data shown by the V7 component."""
from pathlib import Path
import json
import math

from streamlit.testing.v1 import AppTest
from engine import load_engine
from presenter import analyse, reports

ROOT = Path(__file__).resolve().parent


def check():
    engine = load_engine(ROOT)
    data = reports(engine)
    json.dumps(data, allow_nan=False)
    active = {row["split"]: row for row in data["models"] if row["main"]}
    assert len(active) == 6 and data["meta"]["threshold"] == .30
    assert len(data["portals"]) == 9 and len(data["features"]) == 12
    for row in active.values():
        assert row["tag"] == "academic_brf_v6"
        assert row["tn"] + row["fp"] + row["fn"] + row["tp"] == row["n"]
        assert math.isclose(row["accuracy"], (row["tn"] + row["tp"]) / row["n"])
    assert [active["Uji internal"][k] for k in ("tn", "fp", "fn", "tp")] == [85670, 1764, 2337, 30492]
    assert [active["Uji tambahan"][k] for k in ("tn", "fp", "fn", "tp")] == [3574, 313, 405, 2663]

    for addr, score, academic, label in [
        ("binusmaya.binus.ac.id/", "8,34", True, 1),
        ("binusmaya.binus.ac.id/login", "27,18", True, 1),
        ("binusmaya.binus.ac.id/auth/user/login", "46,87", True, 0),
        ("www.youtube.com/", "0,98", False, 1),
        ("binusmaya.binus.ac.id.example.invalid/", "98,49", False, 0),
        ("binusmaya.binus.ac.id@demo.invalid/", "95,84", False, 0),
    ]:
        r = analyse(engine, "https://" + addr)
        assert (r["score_text"], r["academic"], r["prediction"]) == (score, academic, label)
        assert len(r["factors"]) == 12 and r["threshold"] == .30
        assert all(math.isfinite(f["delta"]) for f in r["factors"])
        if "invalid" in addr:
            assert r["notes"]
        if academic:
            assert r["registrable_domain"] == "binus.ac.id"

    r = analyse(engine, "https://example.org/test?key=QA_privacy_test_7")
    assert "QA_privacy_test_7" not in json.dumps(r, allow_nan=False)
    try:
        analyse(engine, "bukan URL")
    except ValueError:
        pass
    else:
        raise AssertionError("Invalid URL accepted")

    # AppTest checks Python bootstrap. The JavaScript controls require a browser.
    app = AppTest.from_file(str(ROOT / "app.py"), default_timeout=75).run()
    assert not app.exception and not app.error and len(app.get("bidi_component")) == 1
    assert app.session_state["pg_model"] == "academic_brf_v6"
    print("PASS V7 • Streamlit bootstrap, predictions, 12 factors, privacy, six splits, two matrices")


if __name__ == "__main__":
    check()
