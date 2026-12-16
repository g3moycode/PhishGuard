# PhishGuard V6 • Batas skor 30 dan model portal akademik

## Mengapa skor BINUSMAYA berubah?

V5 memberi beranda BINUSMAYA skor 38,24 dari 100. Mengganti batas peringatan dari 60 menjadi 30 saja akan membuat beranda ini mendapat peringatan. V6 melatih ulang model yang mengenali struktur portal dan menggabungkan hasilnya dengan model umum. Skor beranda menjadi 8,34. Nama BINUS tidak memiliki pengecualian, pengurang atau batas atas skor. Domain binus.ac.id tidak berada di data latih. Sembilan beranda termasuk BINUSMAYA ikut dipakai untuk memeriksa kandidat sehingga hasil pada contoh itu tidak dapat dianggap sebagai uji independen.

Batas 30 ditetapkan sebagai pilihan untuk memberi peringatan lebih awal. Nilai ini tidak diklaim sebagai ambang optimal atau standar keamanan. Model membandingkan skor asli dengan 0,30 sebelum pembulatan. Skor tepat 30 dari 100 menghasilkan peringatan. Skor tidak dikalibrasi sebagai probabilitas. Pemeriksaan menggunakan teks URL saja.

## Alur model

1. Pengurai memvalidasi URL HTTP atau HTTPS dan mengenali domain terdaftar menggunakan daftar akhiran publik lokal. Semua URL yang valid melewati model umum. Model ini membaca 255 kolom fitur, termasuk pola n-gram pada host dan jalur. Model Boosted Random Forest berbasis XGBoost memakai 144 putaran, tiga pohon pada setiap putaran.
2. Model akademik tambahan berlaku untuk sebagian alamat HTTPS berakhiran edu, edu.xx atau ac.xx. Pengurai memeriksa akhiran domain tujuan yang sebenarnya. Fungsi portal di academic.py memeriksa struktur host dan jalur. Kueri, informasi akun, port tambahan, punycode atau URL tertanam membatasi penggunaan model kedua. Alamat lain mempertahankan skor model umum.
3. Model akademik memakai 70 fitur struktur dan 160 putaran dengan tiga pohon per putaran. Dari 11.291 alamat latih akademik, 389 berlabel phishing. Ke-2.590 contoh yang memenuhi syarat portal, termasuk 20 phishing, menerima bobot latih 12 kali untuk menekankan jenis alamat yang akan dinilai model ini. Pengali diterapkan pada kedua kelas. Tidak ada penambahan label manual. Model ini tidak memiliki fitur nama kampus atau daftar domain tepercaya.
4. Untuk portal yang memenuhi syarat, margin akhir adalah setengah margin umum ditambah setengah margin akademik. Fungsi sigmoid mengubahnya menjadi skor. TreeSHAP menggabungkan nilai dasar dan kontribusi fitur pada skala log-odds dengan bobot yang sama. Penjelasan berlaku untuk jalur model yang aktif. SHAP tidak menjelaskan keputusan pemilihan jalur.
5. Keputusan dan tampilan membaca satu konfigurasi di models/selection.json. Skor di bawah 30 adalah risiko rendah. Skor 30 atau lebih menunjukkan indikasi phishing. Jika skor di bawah ambang membulat ke 30,00, aplikasi menampilkan “<30,00”.

## Pemilihan model

Data utama terdiri dari 587.469 URL latih, 123.762 validasi, dan 120.263 uji internal, dipisahkan berdasarkan domain terdaftar. Pencarian memakai empat konfigurasi pohon akademik, tiga pengali bobot portal, dua bobot kelas dan sebelas pilihan bobot gabungan. Dari 264 kombinasi yang dicoba, 24 memakai model akademik saja untuk pembanding dan tidak dipilih. Kandidat gabungan harus menempatkan sembilan beranda pengembangan di bawah 30. Urutan pemilihan menggunakan F1 phishing pada 720 URL validasi portal, jumlah kesalahan pada prediksi di luar fold latih, banyaknya phishing terlewat, lalu log loss. Variasi jalur merupakan diagnosis tambahan. Angka 8,34 tidak ditetapkan sebagai target pemilihan.

Dari lima phishing di validasi portal, tiga tertangkap. Pada 2.590 URL portal yang dinilai di luar fold pelatihannya, V6 memiliki 2 alarm palsu dan melewatkan 11 dari 20 phishing. V5 jika diubah ke batas 30 memiliki 8 alarm palsu dan 9 phishing terlewat. Bukti ini menunjukkan risiko menurunkan skor portal secara berlebihan. Data phishing portal masih sedikit. Validasi silang juga dipakai dalam pemilihan, sehingga bukan evaluasi independen.

## Perbandingan pada URL yang sama

| Uji internal | Akurasi | Precision phishing | Recall phishing | F1 phishing | Alarm palsu | Phishing lolos |
|---|---:|---:|---:|---:|---:|---:|
| V5, batas 60 | 96,79% | 98,18% | 89,91% | 93,86% | 548 | 3.313 |
| V5, batas 30 | 96,59% | 94,52% | 92,88% | 93,69% | 1.768 | 2.337 |
| V6, batas 30 | 96,59% | 94,53% | 92,88% | 93,70% | 1.764 | 2.337 |

Dibanding V5 di batas 60, V6 mendeteksi 976 phishing tambahan dan menandai 1.216 URL sah tambahan. Kenaikan recall berasal dari perubahan ambang. Pada batas 30 yang sama, pelatihan ulang mengurangi alarm palsu portal dari tujuh menjadi tiga pada 527 URL uji yang memenuhi syarat, tanpa mengubah dua phishing yang terdeteksi. Pada 19 URL ac.id ada satu alarm palsu dan satu phishing terlewat. Di sembilan beranda pengembangan, semua skor baru di bawah 30.

| Contoh teks pada binusmaya.binus.ac.id | Skor V5 | Skor V6 | Hasil V6 |
|---|---:|---:|---|
| Beranda | 38,24 | 8,34 | Risiko rendah |
| /dashboard | 13,86 | 3,81 | Risiko rendah |
| /login | 59,51 | 27,18 | Risiko rendah |
| /auth/user/login | 63,24 | 46,87 | Indikasi phishing |

Jalur selain beranda adalah variasi teks untuk pengujian. Aplikasi tidak membuka alamat atau memverifikasi keberadaan halaman.

Pada 6.955 URL uji tambahan PhreshPhish dari 6.678 domain, akurasi berubah dari 88,77% menjadi 89,68%. Jumlah phishing yang lolos turun dari 616 ke 405, sedangkan alarm palsu naik dari 165 ke 313. Dari 14 URL yang masuk jalur portal, satu-satunya phishing lolos pada kedua versi. Seluruh sampel uji sudah pernah dilihat pada eksperimen sebelumnya. Akurasi internal di atas 95% tidak menggambarkan semua sumber. Akurasi validasi penuh V6 adalah 94,09% dan rata-rata lima fold pada data latih adalah 96,37%.

## Kaitan dengan AoL

Pembanding aturan, Logistic Regression, Random Forest, dan XGBoost tetap ada di tab perbandingan. BRF kedua dan aturan penggabungan merupakan pengembangan proposal. Paket ini tidak menggantikan uji kegunaan 15–20 peserta, catatan kontribusi, laporan, dan presentasi. ChatGPT membantu pengembangan kode, eksperimen, pengujian, dan dokumentasi V6. Tim perlu mencatat kontribusi sebenarnya dan meninjau batas bantuan AI 50% sesuai rubrik. Kepatuhan keseluruhan belum diukur.
