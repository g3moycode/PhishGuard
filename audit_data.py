from urllib.parse import urlsplit

import pandas as pd


def jenis_url(url):
    try:
        parsed = urlsplit(url.strip())
    except ValueError:
        return "Format tidak valid"

    if parsed.path not in ("", "/") or parsed.query:
        return "Ada path atau parameter"
    return "Tanpa path atau parameter"


data = pd.read_csv("PhiUSIIL_Phishing_URL_Dataset.csv", usecols=["URL", "label"])
data = data.dropna(subset=["URL", "label"]).reset_index(drop=True)
splits = pd.read_csv("prepared_data.csv", usecols=["label", "split"])

if not data["label"].equals(splits["label"]):
    raise ValueError("Urutan data tidak cocok dengan file pembagian.")

train = data.loc[splits["split"] == "latih"].copy()
train["kelas"] = train["label"].map({0: "Phishing", 1: "Sah"})
train["jenis_url"] = train["URL"].map(jenis_url)

print(pd.crosstab(train["kelas"], train["jenis_url"]).to_string())