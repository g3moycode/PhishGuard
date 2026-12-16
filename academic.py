"""Structural features for a pooled model. The public suffix comes from the offline parser."""
import re
from urllib.parse import urlsplit
import numpy as np
LABELS = {
    'domain_appears_in_sub':'Nama domain juga ada di subdomain',
    'sub_letters':'Subdomain hanya berisi huruf',
    'sub_digits':'Angka dalam subdomain',
    'sub_hyphens':'Tanda hubung pada subdomain',
    'sub_longest':'Bagian subdomain terpanjang',
    'sub_suffix_token':'Subdomain menyerupai akhiran domain lain',
    'host_within_path':'Teks mirip domain dalam jalur atau parameter',
    'security_host':'Kata akses pada nama host',
    'security_path':'Kata akses pada jalur atau parameter',
    'login_segment':'Bagian jalur terkait masuk akun',
    'first_segment_len':'Panjang bagian awal jalur',
    'last_segment_len':'Panjang bagian akhir jalur',
    'large_token':'Rangkaian huruf dan angka terpanjang',
    'domain_in_rest':'Nama domain di jalur atau parameter',
    'query_embedded':'Tautan dalam parameter',
    'percent_escapes':'Kode penyandian persen',
    'repeated_punctuation':'Tanda pemisah yang berulang',
}
def active(tld):
    return bool(re.fullmatch(r'edu|(?:ac|edu)\.[a-z]{2}',tld))
SEC=re.compile(r'log[-_]?in|sign[-_]?in|verif|auth|password|credential|account|secure|wallet|confirm|update|reset|billing|validat')
DOMAIN=re.compile(r'(?:^|[^a-z0-9])(?:[a-z0-9-]+\.)+[a-z]{2,12}(?=$|[/?:&=#%])')
SEQ=re.compile(r'[a-z0-9]+')
ESC=re.compile(r'%[a-f0-9]{2}')
PUNCT=re.compile(r'[-_.=/]{2,}')
def extra(url,reg):
    u=urlsplit(url)
    host=u.hostname.removeprefix('www.')
    label=reg.split('.')[0]
    sub=host[:-(len(reg)+1)] if host.endswith('.'+reg) else ''
    parts=sub.split('.') if sub else []
    path=u.path.lower()
    rest=path+'?'+u.query.lower()
    seg=path.strip('/').split('/')
    return [
        int(len(label)>=3 and label in sub),int(sub.isalpha()),sum(c.isdigit() for c in sub),sub.count('-'),
        max(map(len,parts),default=0),int(bool(set(parts)&{'com','net','org','edu','ac','gov','co','id','uk','io'})),
        int(bool(DOMAIN.search(rest))),len(SEC.findall(host)),len(SEC.findall(rest)),
        int(bool(set(seg)&{'login','signin','log-in','sign-in','sso','auth','oauth','oauth2'})),
        len(seg[0]),len(seg[-1]),max(map(len,SEQ.findall(rest)),default=0),
        int(len(label)>=3 and label in rest),int('://' in u.query or '%3a%2f%2f' in u.query.lower()),
        len(ESC.findall(rest)),len(PUNCT.findall(rest))]
def columns(spec):
    return [c for c in spec['numeric'] if c!='tld_length']+['explicit_http']+list(LABELS)
def one(p,feat,spec):
    ext=dict(zip(LABELS,extra(p.normalized_url,p.registrable_domain)))
    data={**feat,**ext}
    return np.asarray([[data[k] for k in columns(spec)]],dtype='float32'),ext

def portal(tld,https,f):
    """Restrict the second view to simple academic routes. Never grant a fixed score."""
    return (active(tld) and https==1 and not any(f[k] for k in (
        'has_userinfo','explicit_port','punycode','query_length','embedded_url_count','at_count',
        'percent_count','path_dots','path_digit_ratio','binary_extension','script_extension'))
        and f['path_depth']<=3 and f['path_length']<=48 and f['subdomain_count']<=2)
