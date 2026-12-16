"""URL-only inference with a pure Python numeric equivalent of the training n-gram transform."""
from pathlib import Path
from urllib.parse import urlsplit
import hashlib, json, time, math
import numpy as np
import pandas as pd
import xgboost as xgb
from url_features import parse_url,extract_features,FEATURE_LABELS
from encoding import encode
import academic as ac
import re

def hash_at(x,i,n,mask):
    v=31261937
    for b in x[i:i+n]:
        v=((v*16777619)^b)&4294967295
    v=((v^(v>>16))*2246822519)&4294967295
    return (v^(v>>13))&mask

def stats(x,n,table):
    k=len(x)-n+1
    if k<=0:return [0.]*12
    low=1.e8;high=-1.e8;minf=1.e8;ls=lsq=fs=0.
    rare=empty=neg=pos=0
    for j in range(k):
        b,p=map(int,table[hash_at(x,j,n,len(table)-1)])
        s=math.log((p+2.)/(b+2.));f=math.log1p(b+p)
        if j==0:first=s
        low=min(low,s);high=max(high,s);minf=min(minf,f)
        ls+=s;lsq+=s*s;fs+=f
        rare+=int(b+p<4);empty+=int(b+p==0);neg+=int(p*4<b);pos+=int(p>4*b)
    return [low,high,ls/k,math.sqrt(max(0.,lsq/k-(ls/k)**2)),minf,fs/k,rare/k,empty/k,neg/k,pos/k,first,s]

def gram_features(normalized,tables):
    u=urlsplit(normalized)
    host=u.hostname.removeprefix('www.')
    other=('' if u.path=='/' else u.path)+('?' + u.query if u.query else '')
    output=[]
    for region,txt in [('host',host),('path',other[:1024].lower())]:
        x=('^'+txt+'$').encode()
        for n in [2,3,4,6,9]:output.extend(stats(x,n,tables[region+'_'+str(n)]))
    return np.array([output],dtype='float32')

def collapse(name):
    if name.startswith('tld__'):return 'tld'
    if name.startswith(('host_','path_')) and name.split('_')[1].isdigit():
        region,n,_=name.split('_')
        return region+'_'+n
    return name

def human(key):
    if key in ac.LABELS:return ac.LABELS[key]
    if key=='explicit_http':return 'Keterangan HTTP pada URL'
    if key.startswith(('host_','path_')) and key.split('_')[1].isdigit():
        region,n=key.split('_')
        scope='nama host' if region=='host' else 'jalur dan parameter'
        return f'Pola {n} byte pada {scope}'
    return FEATURE_LABELS.get(key,key.replace('_',' '))

def label_from_score(score, threshold):
    """Use the unrounded score. The threshold itself counts as an alert."""
    if not (0 <= score <= 1 and 0 < threshold < 1):
        raise ValueError('Nilai skor atau ambang tidak valid.')
    return 0 if score >= threshold else 1


class PhishGuardEngine:
    def __init__(self,root):
        path=Path(root)/'models'
        self.selection=json.loads((path/'selection.json').read_text('utf-8'))
        for k,expected in self.selection['hashes'].items():
            if hashlib.sha256((path/k).read_bytes()).hexdigest()!=expected:raise ValueError('Berkas model tidak cocok.')
        self.encoding=json.loads((path/'encoding.json').read_text('utf-8'))
        self.threshold=float(self.selection['threshold'])
        self.model_name=self.selection['model']
        self.model=xgb.Booster(params={'nthread':2})
        self.model.load_model(path/self.selection['file'])
        self.columns=self.selection['columns']
        if self.model.feature_names!=self.columns:raise ValueError('Urutan fitur dan model tidak cocok.')
        self.context=self.selection.get('context')
        self.expert=None
        if self.context:
            self.expert=xgb.Booster(params={'nthread':2})
            self.expert.load_model(path/self.context['file'])
            if self.expert.feature_names!=ac.columns(self.encoding):
                raise ValueError('Urutan fitur model akademik tidak cocok.')
        self.tables={}
        if 'G' in self.selection['signals']:
            for region in ['host','path']:
                for n in [2,3,4,6,9]:
                    key=region+'_'+str(n)
                    with np.load(path/(key+'.npz'),allow_pickle=False) as z:self.tables[key]=z['total']
    def form(self,p):
        feat=extract_features(p)
        blocks=[encode(pd.DataFrame([feat]),self.encoding)]
        if 'H' in self.selection['signals']:
            feat['explicit_http']=int(p.uses_https==0)
            blocks.append(np.array([[feat['explicit_http']]],dtype='float32'))
        if self.tables:blocks.append(gram_features(p.normalized_url,self.tables))
        return np.column_stack(blocks),feat
    def predict_url(self,url):
        start=time.perf_counter()
        p=parse_url(url,allow_schemeless=False)
        x,feat=self.form(p)
        dm=xgb.DMatrix(x,feature_names=self.columns,nthread=2)
        score=float(self.model.predict(dm)[0])
        margin=float(self.model.predict(dm,output_margin=True)[0])
        shap=self.model.predict(dm,pred_contribs=True)[0]
        routed=self.expert is not None and ac.portal(p.tld,p.uses_https,feat)
        base_score=score
        second_score=None
        weight=0.
        names=list(self.columns)
        if routed:
            x2,extra=ac.one(p,feat,self.encoding)
            feat.update(extra)
            dm2=xgb.DMatrix(x2,feature_names=self.expert.feature_names,nthread=2)
            second_score=float(self.expert.predict(dm2)[0])
            second_margin=float(self.expert.predict(dm2,output_margin=True)[0])
            second_shap=self.expert.predict(dm2,pred_contribs=True)[0].astype(float)
            weight=self.context['weight']
            # Conditional on the route, TreeSHAP is additive on the log-odds scale.
            margin=(1.-weight)*margin+weight*second_margin
            score=1./(1.+math.exp(-margin))
            shap=np.r_[shap[:-1].astype(float)*(1.-weight),second_shap[:-1]*weight,
                       shap[-1].item()*(1.-weight)+second_shap[-1]*weight]
            names+=self.expert.feature_names
        bias=float(shap[-1])
        totals={}
        for key,v in zip(names,shap[:-1]):
            k=collapse(key);totals[k]=totals.get(k,0.)+float(v)
        if abs(bias+sum(totals.values())-margin)>0.0003 or not np.isfinite(score):
            raise ValueError('Penjelasan tidak konsisten dengan prediksi.')
        rows=[]
        for key,v in totals.items():
            label=human(key)
            desc='menaikkan' if v>0 else 'menurunkan'
            value=feat.get(key)
            if key=='explicit_http':value='HTTP' if value==1 else 'HTTPS'
            if value is None:value='Ringkasan pola karakter'
            rows.append(dict(feature=key,label=label,value=value,contribution=v,
                           explanation=f'{label} {desc} skor menurut pola yang dipelajari dari data latih.'))
        rows.sort(key=lambda a:abs(a['contribution']),reverse=True)
        notes=[]
        if p.username is not None:
            notes.append('Bagian sebelum @ berisi informasi pengguna. Host tujuan berada setelah @.')
        if not routed and re.search(r'(?:^|[.])(?:ac[.][a-z]{2}|edu(?:[.][a-z]{2})?)[.]',p.hostname):
            notes.append('Teks mirip akhiran kampus muncul di tengah nama host. Periksa domain tujuan di bagian kanan.')
        if p.tld=='unknown':
            notes.append('Akhiran host tidak dikenali. Aplikasi menampilkan host lengkap karena batas domain belum pasti.')
        if feat['embedded_url_count']>0:
            notes.append('Ada URL lain di dalam tautan. Aplikasi tidak mengikuti pengalihan ke tujuan berikutnya.')
        return dict(normalized_url=p.normalized_url,hostname=p.hostname,registrable_domain=p.registrable_domain,
            academic=routed,base_score=base_score,academic_score=second_score,expert_weight=weight,notes=notes,suffix=p.tld,
            score_phishing=score,threshold=self.threshold,prediction=label_from_score(score, self.threshold),
            contributions=rows,explanation_base=bias,explanation_output=margin,explanation_units='phishing_log_odds',
            model_name=self.model_name,score_calibrated=False,feature_count=len(set(names)),
            latency_ms=(time.perf_counter()-start)*1000)
def load_engine(root=None):return PhishGuardEngine(root or Path(__file__).resolve().parent)
