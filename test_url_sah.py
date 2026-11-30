from pathlib import Path

import pandas as pd
from joblib import load

from features import extract_features

lines = Path("uji_url_sah.txt").read_text(encoding="utf-8-sig").splitlines()
urls = [line.strip() for line in lines if line.strip()]

model = load("phishguard_normalized.joblib")
features = pd.DataFrame([extract_features(url) for url in urls])
predictions = model.predict(features)
phishing_column = list(model.classes_).index(0)
scores = model.predict_proba(features)[:, phishing_column]

for number, (label, score) in enumerate(zip(predictions, scores), start=1):
    result = "Ditandai phishing" if label == 0 else "Risiko lebih rendah"
    print(f"Link {number}: {score:.1%} - {result}")

print(f"\nSalah ditandai oleh model: {sum(predictions == 0)} dari {len(urls)} link sah.")

from urllib.parse import urlsplit

print("\nPerbandingan homepage dengan dan tanpa /")

for number, (url, old_score) in enumerate(zip(urls, scores), start=1):
    parsed = urlsplit(url)
    if parsed.path == "/" and not parsed.query and not parsed.fragment and url.endswith("/"):
        without_slash = pd.DataFrame([extract_features(url[:-1])])
        new_score = model.predict_proba(without_slash)[0, phishing_column]
        print(f"Link {number} ({parsed.hostname}): {old_score:.1%} -> {new_score:.1%}")