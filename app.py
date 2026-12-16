"""PhishGuard V7 interface. Run with python -m streamlit run app.py."""
from __future__ import annotations
import base64
from pathlib import Path

import streamlit as st
from engine import load_engine
from presenter import analyse, reports

ROOT = Path(__file__).resolve().parent
ASSETS = ROOT / 'assets'
st.set_page_config(page_title="PhishGuard · Deteksi phishing", page_icon=str(ASSETS/'mark.svg'),
                   layout="wide", initial_sidebar_state="collapsed")


@st.cache_resource(show_spinner=False)
def prepared(version):
    model = load_engine(ROOT)
    return model, reports(model)


def file(name):
    return (ROOT / name).read_text(encoding='utf-8')


@st.cache_data(show_spinner=False)
def shell(version):
    fonts = ""
    for name, weight in [('jakarta','200 800'),('inter','100 900'),('plex','500')]:
        raw = base64.b64encode((ASSETS / (name+'.woff2')).read_bytes()).decode('ascii')
        fonts += ("@font-face{font-family:pg-"+name+";src:url(data:font/woff2;base64,"+raw+
                  ") format('woff2');font-style:normal;font-weight:"+weight+";font-display:swap;}")
    return fonts + file("shell.css")


def handle_request():
    # Streamlit trigger values are transient. Persist only the summary in session memory.
    event = st.session_state.get("pg_web", {}).get("scan") or {}
    if not isinstance(event, dict):
        return
    token = str(event.get("id",""))[:64]
    if event.get("op") == "reset":
        st.session_state.pop("pg_reply", None)
        return
    if event.get("op") != "analyse" or not isinstance(event.get("text"), str):
        return
    reply = {"id": token}
    try:
        reply["result"] = analyse(engine, event["text"])
    except ValueError as exc:
        reply["error"] = str(exc)
    except Exception:
        reply["error"] = "Pemeriksaan belum selesai. Muat ulang halaman dan coba lagi."
    st.session_state["pg_reply"] = reply


model_config = file('models/selection.json')
engine, evidence = prepared(model_config)
if st.session_state.get("pg_model") != engine.selection["tag"]:
    st.session_state["pg_model"] = engine.selection["tag"]
    st.session_state.pop("pg_reply", None)
st.markdown("<style>"+shell((ROOT / 'shell.css').stat().st_mtime_ns)+"</style>",unsafe_allow_html=True)
js = "\n".join(file(f) for f in ("icons.js","views.js","ui.js"))
js = js.replace("/*BRAND_SVG*/",file("assets/mark.svg")).replace("/*HERO_SVG*/", file("assets/prism.svg"))
view = st.components.v2.component("phishguard_v7", html='<div id="phishguard"></div>',
                                  css=file("styles.css"), js=js, isolate_styles=True)
view(key="pg_web", data=dict(evidence=evidence, reply=st.session_state.get("pg_reply")),
     on_scan_change=handle_request, height="content")
