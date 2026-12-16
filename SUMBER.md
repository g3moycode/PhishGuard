# Sumber, batas dan atribusi

- UCI PhiUSIIL Phishing URL Dataset, Prasad dan Chandra (2024), https://archive.ics.uci.edu/dataset/967/phiusiil+phishing+url+dataset, CC BY 4.0.
- Malicious URLs dataset, sid321axn, https://www.kaggle.com/datasets/sid321axn/malicious-urls-dataset. Gunakan ketentuan masing-masing sumber.
- PhishStorm untuk validasi dan pemulihan label pada bagian historis Kaggle, https://doi.org/10.24342/f49465b2-c68a-4182-9171-075f0ed797d5.
- LegitPhish versi 2, Potpelwar, Kulkarni dan Waghmare (2025), https://doi.org/10.17632/hx4m73v2sf.2, CC BY 4.0.
- PhreshPhish, Dalton dkk. (2025), https://huggingface.co/datasets/phreshphish/phreshphish, revisi eca603e0ecd4f698f8d4d226c088659e72681239, CC BY 4.0 untuk riset anti-phishing. Hanya metadata URL dan label yang dipakai sebagai contoh, tanpa konten HTML.
- Lisensi CC BY 4.0 tersedia di https://creativecommons.org/licenses/by/4.0/.
- Panduan pohon paralel dan boosting tersedia di https://xgboost.readthedocs.io/en/stable/tutorials/rf.html. Kontribusi prediksi dihitung langsung dari model dengan TreeSHAP melalui pred_contribs. Lihat Lundberg dan Lee (2017), https://arxiv.org/abs/1705.07874.

Pengolahan mencakup normalisasi URL, penghapusan duplikat dan konflik, perbaikan label historis, pemisahan domain serta ekstraksi fitur statistik. Data mentah tidak disertakan. Hasil berlaku pada sampel yang dilaporkan dan tidak menjamin keamanan alamat tertentu. Periksa ketentuan sumber sebelum mendistribusikan kembali.

## Tambahan pada versi 5

Daftar sumber untuk sembilan portal pengembangan tersedia di reports/portal_references.csv. BINUS Support menyebut alamat beranda BINUSMAYA di https://support.binus.ac.id/892-1910839/. Rujukan menjelaskan alamat portal, tanpa menyatakan bahwa semua halaman selalu aman.

Directory of Open Access Journals menyediakan metadata di https://doaj.org/docs/journal-csv dan https://doaj.org/csv. Alamat jurnal dipakai sebagai pembanding dalam pengembangan. Model rilis hanya menggunakan bagian latih dari data PhishGuard sebelumnya. Alamat yang tercantum di direktori bukan bukti keamanan untuk setiap halaman.
## Aset tampilan V7

Logo, ilustrasi perisai serta ikon antarmuka dibuat sebagai SVG untuk PhishGuard. Font lokal memakai Plus Jakarta Sans dan Inter dari paket variabel Fontsource serta IBM Plex Mono 500 dari Fontsource. Masing-masing dilisensikan dengan SIL Open Font License 1.1. Salinan lisensi tersedia di folder `assets` dalam `LICENSE-jakarta.txt`, `LICENSE-inter.txt` dan `LICENSE-plex.txt`.
