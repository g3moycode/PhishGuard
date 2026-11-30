import pandas as pd
from joblib import load

data = pd.read_csv("prepared_data.csv")
validation = data.loc[data["split"] == "validasi"]

model = load("phishguard_weighted.joblib")
columns = model.get_booster().feature_names
phishing_column = list(model.classes_).index(0)
scores = model.predict_proba(validation[columns])[:, phishing_column]

is_phishing = validation["label"].to_numpy() == 0

print("Ambang | Phishing terdeteksi | Link sah salah ditandai")
for threshold in [0.20, 0.30, 0.40, 0.50]:
    flagged = scores >= threshold
    recall = flagged[is_phishing].mean()
    false_positive_rate = flagged[~is_phishing].mean()
    print(f"{threshold:6.0%} | {recall:19.1%} | {false_positive_rate:23.1%}")