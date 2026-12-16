@echo off
setlocal
cd /d "%~dp0"
if not exist ".venv\Scripts\python.exe" (
    py -3.12 -m venv .venv
    if errorlevel 1 goto python_not_found
)
".venv\Scripts\python.exe" -c "import streamlit,xgboost,tldextract,numpy,pandas; assert streamlit.__version__=='1.68.0'" >nul 2>&1
if errorlevel 1 (
    echo Instalasi pertama memerlukan koneksi internet.
    ".venv\Scripts\python.exe" -m pip install -r requirements.txt
    if errorlevel 1 goto failed
)
echo PhishGuard V7 berjalan di http://127.0.0.1:8529
echo Tekan Ctrl+C untuk berhenti.
".venv\Scripts\python.exe" -m streamlit run app.py --server.address 127.0.0.1 --server.port 8529 --server.headless false --browser.gatherUsageStats false
if errorlevel 1 goto failed
exit /b 0
:python_not_found
echo Gunakan Python 3.12 dan pastikan perintah py -3.12 tersedia.
:failed
echo Lihat pesan di atas atau baca README.md.
pause
exit /b 1
