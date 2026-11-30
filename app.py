from pathlib import Path
from urllib.parse import urlsplit

import pandas as pd
import streamlit as st
from joblib import load
from xgboost import DMatrix

from features import extract_features


st.title("PhishGuard")
url = st.text_input("Masukkan URL", placeholder="https://example.com")

if st.button("Cek URL"):
    url = url.strip()

    try:
        parsed = urlsplit(url)
        valid_url = (
            parsed.scheme in {"http", "https"}
            and bool(parsed.hostname)
            and not any(char.isspace() for char in url)
        )
    except ValueError:
        valid_url = False

    if not valid_url:
        st.warning("Masukkan URL lengkap, misalnya https://example.com.")
    else:
        model = load(Path(__file__).with_name("phishguard_weighted.joblib"))
        features = pd.DataFrame([extract_features(url)])
        prediction = model.predict(features)[0]
        has_path_or_query = parsed.path not in ("", "/") or bool(parsed.query)

        if prediction == 0 and has_path_or_query:
            st.warning(
                "Perlu verifikasi. Model memberi skor tinggi, tetapi data latih "
                "masih punya sedikit contoh URL sah dengan path atau parameter."
            )
        elif prediction == 0:
            st.warning("Prediksi model: terindikasi phishing")
        else:
            st.info("Prediksi model: risiko lebih rendah")

        phishing_column = list(model.classes_).index(0)
        phishing_score = model.predict_proba(features)[0, phishing_column]
        st.write(f"Skor phishing dari model: {phishing_score:.1%}")

        feature_names = {
            "url_length": "Panjang URL",
            "uses_https": "Penggunaan HTTPS",
            "hostname_length": "Panjang nama host",
            "hostname_is_ip": "Host berupa alamat IP",
            "contains_at": "Ada karakter @",
        }
        contributions = model.get_booster().predict(
            DMatrix(features), pred_contribs=True
        )[0, :-1]
        chart = pd.DataFrame({
            "Faktor": [feature_names[column] for column in features.columns],
            "Kontribusi SHAP": -contributions,
        })
        chart = chart.sort_values("Kontribusi SHAP", key=abs, ascending=False)

        st.subheader("Apa yang memengaruhi skor?")
        st.bar_chart(chart, x="Faktor", y="Kontribusi SHAP", horizontal=True, sort=False)
        st.caption("Ke kanan menaikkan skor phishing. Ke kiri menurunkan skor phishing.")
        st.caption("Gunakan hasil ini sebagai perkiraan awal berdasarkan teks URL.")