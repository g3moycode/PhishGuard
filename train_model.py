import pandas as pd
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import accuracy_score, recall_score
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler

data = pd.read_csv("prepared_data.csv")
columns = data.drop(columns=["label", "split"]).columns.tolist()

train = data[data["split"] == "latih"]
validation = data[data["split"] == "validasi"]

model = make_pipeline(StandardScaler(), LogisticRegression())
model.fit(train[columns], train["label"])

predictions = model.predict(validation[columns])
accuracy = accuracy_score(validation["label"], predictions)
phishing_recall = recall_score(validation["label"], predictions, pos_label=0)

print(f"Akurasi validasi: {accuracy:.1%}")
print(f"Recall phishing: {phishing_recall:.1%}")

from joblib import dump

from sklearn.ensemble import RandomForestClassifier

forest = RandomForestClassifier(n_estimators=100, random_state=42, n_jobs=-1)
forest.fit(train[columns], train["label"])
forest_predictions = forest.predict(validation[columns])

forest_accuracy = accuracy_score(validation["label"], forest_predictions)
forest_recall = recall_score(validation["label"], forest_predictions, pos_label=0)

print(f"Random Forest - Akurasi validasi: {forest_accuracy:.1%}")
print(f"Random Forest - Recall phishing: {forest_recall:.1%}")

flagged = (
    (validation["uses_https"] == 0)
    | (validation["hostname_is_ip"] == 1)
    | (validation["contains_at"] == 1)
    | (validation["url_length"] > 75)
)

rule_predictions = (~flagged).astype(int)
rule_accuracy = accuracy_score(validation["label"], rule_predictions)
rule_recall = recall_score(validation["label"], rule_predictions, pos_label=0)

print(f"Baseline aturan - Akurasi validasi: {rule_accuracy:.1%}")
print(f"Baseline aturan - Recall phishing: {rule_recall:.1%}")

from xgboost import XGBClassifier

boosted_model = XGBClassifier(
    n_estimators=100,
    max_depth=6,
    learning_rate=0.1,
    random_state=42,
)
boosted_model.fit(train[columns], train["label"])
boosted_predictions = boosted_model.predict(validation[columns])

boosted_accuracy = accuracy_score(validation["label"], boosted_predictions)
boosted_recall = recall_score(validation["label"], boosted_predictions, pos_label=0)

print(f"XGBoost - Akurasi validasi: {boosted_accuracy:.1%}")
print(f"XGBoost - Recall phishing: {boosted_recall:.1%}")

from sklearn.metrics import confusion_matrix, f1_score, precision_score, roc_auc_score

test = data[data["split"] == "uji"]
actual = test["label"]
predicted = boosted_model.predict(test[columns])

phishing_column = list(boosted_model.classes_).index(0)
phishing_scores = boosted_model.predict_proba(test[columns])[:, phishing_column]

tn, fp, fn, tp = confusion_matrix(actual, predicted, labels=[1, 0]).ravel()

print("\nHasil uji akhir XGBoost")
print(f"Akurasi: {accuracy_score(actual, predicted):.2%}")
print(f"Precision phishing: {precision_score(actual, predicted, pos_label=0):.2%}")
print(f"Recall phishing: {recall_score(actual, predicted, pos_label=0):.2%}")
print(f"F1-score phishing: {f1_score(actual, predicted, pos_label=0):.2%}")
print(f"ROC-AUC: {roc_auc_score(actual == 0, phishing_scores):.4f}")
print(f"URL sah yang salah ditandai: {fp}")
print(f"URL phishing yang lolos: {fn}")

dump(boosted_model, "phishguard_model.joblib")
print("Model XGBoost disimpan untuk aplikasi.")