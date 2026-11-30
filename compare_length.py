import pandas as pd
from joblib import load
from sklearn.base import clone
from sklearn.metrics import accuracy_score, recall_score

from features import extract_features

data = pd.read_csv("prepared_data.csv")
train = data[data["split"] == "latih"]
validation = data[data["split"] == "validasi"]

original = load("phishguard_model.joblib")
all_columns = original.get_booster().feature_names
shorter_columns = [column for column in all_columns if column != "url_length"]

experiment = clone(original)
experiment.fit(train[shorter_columns], train["label"])

video_url = "https://www.youtube.com/watch?v=12345678901"
video_features = pd.DataFrame([extract_features(video_url)])

for name, model, columns in [
    ("Dengan panjang URL", original, all_columns),
    ("Tanpa panjang URL", experiment, shorter_columns),
]:
    predictions = model.predict(validation[columns])
    labels = validation["label"]
    phishing_column = list(model.classes_).index(0)
    video_score = model.predict_proba(video_features[columns])[0, phishing_column]

    print(f"\n{name}")
    print(f"Akurasi validasi: {accuracy_score(labels, predictions):.1%}")
    print(f"Recall phishing: {recall_score(labels, predictions, pos_label=0):.1%}")
    print(f"Skor contoh link video: {video_score:.1%}")