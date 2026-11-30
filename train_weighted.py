from pathlib import Path

import pandas as pd
import tldextract
from joblib import dump, load
from sklearn.base import clone
from sklearn.metrics import accuracy_score, recall_score

from features import extract_features


def read_urls(filename):
    lines = Path(filename).read_text(encoding="utf-8-sig").splitlines()
    return [line.strip() for line in lines if line.strip()]


extract_domain = tldextract.TLDExtract(suffix_list_urls=())


def get_domain(url):
    parts = extract_domain(url)
    return parts.top_domain_under_public_suffix or parts.domain or "(kosong)"


data = pd.read_csv("prepared_data.csv")
raw = pd.read_csv("PhiUSIIL_Phishing_URL_Dataset.csv", usecols=["URL", "label"])
raw = raw.dropna(subset=["URL", "label"]).reset_index(drop=True)

if not raw["label"].equals(data["label"]):
    raise ValueError("Urutan baris dataset dan prepared_data.csv tidak cocok.")

test_urls = read_urls("uji_url_sah.txt")
protected_domains = set(raw.loc[data["split"] != "latih", "URL"].map(get_domain))
protected_domains.update(get_domain(url) for url in test_urls)

new_urls = list(dict.fromkeys(read_urls("latih_url_sah.txt")))
added_urls = [url for url in new_urls if get_domain(url) not in protected_domains]

print(f"URL tambahan yang dipakai: {len(added_urls)} dari {len(new_urls)}")

if not added_urls:
    raise SystemExit("Semua domain tambahan sudah muncul di data validasi atau uji.")

previous = load("phishguard_normalized.joblib")
columns = previous.get_booster().feature_names
train = data.loc[data["split"] == "latih", columns + ["label"]]
validation = data.loc[data["split"] == "validasi"]

extra = pd.DataFrame([extract_features(url) for url in added_urls])
extra["label"] = 1
combined = pd.concat([train, extra], ignore_index=True)

candidate = clone(previous)
weights = pd.Series(1.0, index=combined.index)
weights.iloc[len(train):] = 100.0
candidate.fit(combined[columns], combined["label"], sample_weight=weights)

predictions = candidate.predict(validation[columns])
labels = validation["label"]
print(f"Akurasi validasi: {accuracy_score(labels, predictions):.1%}")
print(f"Recall phishing: {recall_score(labels, predictions, pos_label=0):.1%}")

test_features = pd.DataFrame([extract_features(url) for url in test_urls])
test_predictions = candidate.predict(test_features[columns])
print(f"Link sah salah ditandai: {(test_predictions == 0).sum()} dari {len(test_urls)}")

dump(candidate, "phishguard_weighted.joblib")
print("Model percobaan disimpan ke phishguard_weighted.joblib.")