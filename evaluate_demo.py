import pandas as pd
from joblib import load
from sklearn.metrics import accuracy_score, classification_report, confusion_matrix, roc_auc_score

data = pd.read_csv("prepared_data.csv")
model = load("phishguard_weighted.joblib")
for split in ["validasi", "uji"]:
    rows = data.loc[data["split"] == split]
    inputs = rows[model.get_booster().feature_names]
    predicted = model.predict(inputs)
    score = model.predict_proba(inputs)[:, list(model.classes_).index(0)]
    print(split, len(rows))
    print("Accuracy:", accuracy_score(rows.label, predicted))
    print(classification_report(rows.label, predicted, digits=4))
    print("Matrix (urutan sah, phishing):", confusion_matrix(rows.label, predicted, labels=[1, 0]))
    print("ROC-AUC phishing:", roc_auc_score(rows.label == 0, score))
