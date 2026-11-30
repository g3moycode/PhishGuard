import pandas as pd

from features import extract_features

data = pd.read_csv("PhiUSIIL_Phishing_URL_Dataset.csv", usecols=["URL", "label"])
clean_data = data.dropna(subset=["URL", "label"])

features = pd.DataFrame(
    clean_data["URL"].map(extract_features).tolist(),
    index=clean_data.index,
)
features["label"] = clean_data["label"]

print("Jumlah baris siap dipakai:", len(features))
print("Baris kosong yang dilewati:", len(data) - len(clean_data))
print(features.head().to_string(index=False))
import tldextract
from sklearn.model_selection import StratifiedGroupKFold

extract_domain = tldextract.TLDExtract(suffix_list_urls=())

def get_domain(url):
    parts = extract_domain(url)
    return parts.top_domain_under_public_suffix or parts.domain or "(kosong)"

print("Sedang mengelompokkan URL berdasarkan domain...", flush=True)
domains = clean_data["URL"].map(get_domain)

print("Sedang membagi data...", flush=True)
splitter = StratifiedGroupKFold(n_splits=20, shuffle=True, random_state=42)
features["split"] = "latih"
split_column = features.columns.get_loc("split")

for fold, (_, rows) in enumerate(splitter.split(features, features["label"], domains)):
    if fold < 3:
        features.iloc[rows, split_column] = "validasi"
    elif fold < 6:
        features.iloc[rows, split_column] = "uji"
    else:
        break

domain_counts = features.groupby(domains)["split"].nunique()
assert domain_counts.eq(1).all(), "Ada domain yang masuk ke lebih dari satu bagian."

print(pd.crosstab(features["split"], features["label"], margins=True))
features.to_csv("prepared_data.csv", index=False)
print("Selesai. Data disimpan ke prepared_data.csv.")