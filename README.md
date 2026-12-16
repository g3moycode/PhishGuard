# PhishGuard · V7
**Kelompok 15 · AI · BINUS University**

V7 memperbarui antarmuka Streamlit. Model, ekstraksi fitur, tabel evaluasi, dan batas skor tetap sama dengan V6. Seluruh model, font, ikon, dan ilustrasi sudah ada di paket.

## Mulai di Windows

1. Ekstrak ZIP ke folder baru di luar proyek lama dan folder cadangan. Buka folder yang memuat `app.py`.
2. Pastikan Python 3.12 64-bit dengan Python Launcher tersedia. Buka `JALANKAN.bat`. Instalasi pertama memerlukan internet untuk membuat lingkungan `.venv` dan mengunduh dependensi.
3. Tunggu sampai peramban terbuka. Jika perlu buka [PhishGuard di komputer ini](http://127.0.0.1:8529). Judul halaman berbunyi **Periksa tautan. Hindari phishing.** Nomor antarmuka tersedia di **Metode & privasi**.
4. Biarkan jendela terminal terbuka saat demo. Tekan **Ctrl+C** di terminal untuk berhenti.

Jika peluncur terkendala, buka Command Prompt di folder yang sama dan jalankan perintah berikut.

```bat
py -3.12 -m venv .venv
.venv\Scripts\python.exe -m pip install -r requirements.txt
.venv\Scripts\python.exe -m streamlit run app.py --server.address 127.0.0.1 --server.port 8529 --server.headless false
```

Jika perintah `py` tidak tersedia dan `python --version` menunjukkan 3.12, gunakan `python -m venv .venv` sebagai perintah pertama.

Di Linux atau macOS, gunakan terminal dari folder proyek.

```sh
python3.12 -m venv .venv
.venv/bin/python -m pip install -r requirements.txt
.venv/bin/python -m streamlit run app.py --server.address 127.0.0.1 --server.port 8529
```

## Demo di kelas

- Pilih **BINUSMAYA**. Perhatikan skor beranda **8,34/100**, host dan domain terdaftar. Buka **Bagaimana skor dihitung?** untuk melihat peran dua model. Klik nama faktor untuk membaca kontribusi TreeSHAP.
- Pilih **Analisis baru**, lalu **Simulasi phishing**. Contoh memakai akhiran fiktif `.invalid`. Skornya **98,49/100**. Aplikasi memeriksa teks tanpa membuka situs. Contoh lain, beranda **YouTube**, menghasilkan **0,98/100**.
- Ketiga tombol di Streamlit mengirim teks ke fungsi prediksi yang sama dengan kolom URL. Skor di bawah 30 masuk risiko rendah. Mulai 30, termasuk tepat 30, aplikasi memberi peringatan. Sistem membandingkan skor sebelum pembulatan. Skor ini belum dikalibrasi sebagai probabilitas dan tidak menjamin keamanan.
- Pilih **Perbandingan model** untuk mengganti bagian data, memilih model di grafik, melihat confusion matrix atau mengunduh CSV. Uji internal berisi 120.263 URL dengan akurasi 96,59%. Pada 6.955 URL uji tambahan akurasinya 89,68%. Keduanya sudah dipakai dalam perbandingan versi.
- Buka **Audit pengujian** untuk membahas kesalahan dan **Metode & privasi** untuk menjelaskan proses prediksi. Ikon matahari dan bulan mengganti mode terang atau gelap. Di layar kecil, gunakan menu tiga garis.

## Data dan privasi

Saat URL dikirim, server Streamlit memproses teksnya. Jika aplikasi berjalan di laptop, server ada di laptop. Hindari URL yang berisi token, kata sandi atau data pribadi. Riwayat nonaktif secara default. Jika diaktifkan, tab menyimpan hingga 20 nama host beserta skor, label, dan waktu di memori. Muat ulang tab untuk mengosongkannya. File hasil TXT memuat nama host, domain, skor, peringatan dan faktor teratas. Simpan file tersebut dengan bijak.

## Struktur dan verifikasi

- `app.py` memuat Streamlit dan penghubung Python ke komponen. `presenter.py` menyiapkan informasi prediksi dan evaluasi.
- `views.js`, `ui.js`, `icons.js`, `styles.css`, `shell.css` dan `assets/` membentuk tampilan. JavaScript berjalan langsung di browser tanpa proses build.
- `engine.py`, `academic.py`, `encoding.py`, `url_features.py`, `ui_helpers.py`, `models/` dan `reports/` dipertahankan dari V6. Rincian eksperimen dan sumber ada dalam `METODE.md` dan `SUMBER.md`.
- Dari lingkungan Python yang sudah disiapkan, jalankan `python check_engine.py` dan `python check_app.py`. Pemeriksaan pertama mencakup keputusan di ambang, pemilihan model dan jumlah kontribusi SHAP. Pemeriksaan kedua mencakup data layar, keenam bagian evaluasi, contoh skor dan inisialisasi Streamlit. Interaksi visual memerlukan browser.
- Lingkungan uji memakai Linux, Python 3.12 dan Chromium. Peluncur Windows belum dijalankan di Windows asli.

## Memperbarui demo daring

Paket ini berdiri sendiri. Simpan cadangan dan unggah isi folder proyek ke repositori demo bila ingin menerapkan versi baru. Pertahankan `app.py` di root, semua berkas pendukung, dan struktur folder `assets/`, `models/` dan `reports/`. Sertakan `.streamlit/config.toml` untuk konfigurasi halaman. Hindari mengunggah lingkungan virtual, cache, kredensial, atau data mentah. Gunakan Python 3.12, `requirements.txt` yang disertakan, serta titik masuk `app.py`. Tidak diperlukan API key.
