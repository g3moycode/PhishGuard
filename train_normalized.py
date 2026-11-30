import pandas as pd
from joblib import dump, load
from sklearn.base import clone
from sklearn.metrics import accuracy_score, recall_score

data = pd.read_csv("prepared_data.csv")
train = data[data["split"] == "latih"]
validation = data[data["split"] == "validasi"]

previous = load("phishguard_model.joblib")
columns = previous.get_booster().feature_names

candidate = clone(previous)
candidate.fit(train[columns], train["label"])
predictions = candidate.predict(validation[columns])
labels = validation["label"]

print(f"Akurasi validasi: {accuracy_score(labels, predictions):.1%}")
print(f"Recall phishing: {recall_score(labels, predictions, pos_label=0):.1%}")

dump(candidate, "phishguard_normalized.joblib")
print("Model baru disimpan ke phishguard_normalized.joblib.")