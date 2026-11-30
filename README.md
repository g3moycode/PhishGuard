\# PhishGuard



PhishGuard adalah aplikasi Streamlit yang memperkirakan risiko phishing dari

teks URL. Aplikasi menampilkan prediksi, skor model, dan grafik SHAP.



\## Cara menjalankan



Pastikan `app.py`, `features.py`, dan `phishguard\_weighted.joblib` ada dalam

satu folder. Buka PowerShell di folder tersebut dan jalankan:



```powershell

py -m venv .venv

.\\.venv\\Scripts\\python.exe -m pip install streamlit pandas scikit-learn joblib xgboost==3.4.1

.\\.venv\\Scripts\\python.exe -m streamlit run app.py --server.headless true

```



Buka `http://localhost:8501`, masukkan URL lengkap seperti

`https://github.com/`, lalu klik \*\*Cek URL\*\*.



\## Hasil evaluasi versi demo



Akurasi validasi \*\*81,9%\*\* dan recall phishing \*\*60,0%\*\*. Model membaca

teks URL tanpa membuka halaman tujuan. Skornya adalah perkiraan awal,

dan model masih bisa salah menilai tautan.

