"""Offline checks for the two model paths. No page is opened."""
from engine import load_engine, label_from_score
from ui_helpers import displayed_score, prediction_payload
import math
def check():
    engine=load_engine()
    assert engine.threshold==.3
    assert engine.context['weight']==.5
    for score,label,shown in [(0.299999,1,'<30,00'),(.3,0,'30,00'),(.30001,0,'30,00'),(.42,0,'42,00')]:
        assert label_from_score(score,engine.threshold)==label
        assert displayed_score(score,engine.threshold)==shown
        assert prediction_payload(dict(score_phishing=score,threshold=engine.threshold,prediction=label))['prediction']==label
    try:prediction_payload(dict(score_phishing=.3,threshold=engine.threshold,prediction=1))
    except ValueError:pass
    else:raise AssertionError('Conflicting score and label')
    assert engine.expert.num_boosted_rounds()==160
    assert engine.model.num_boosted_rounds()==144
    root=engine.predict_url('https://binusmaya.binus.ac.id/')
    assert root['prediction']==1 and abs(root['score_phishing']-.08339646574692526)<1e-6
    for addr in ['https://BINUSMAYA.binus.ac.id','https://binusmaya.binus.ac.id:443/', 'https://binusmaya.binus.ac.id/#home']:
        assert engine.predict_url(addr)['score_phishing']==root['score_phishing']
    for addr in ['https://binusmaya.binus.ac.id/', 'https://binusmaya.binus.ac.id/login',
                 'https://studentportal.ipb.ac.id/', 'https://simaster.ugm.ac.id/']:
        r=engine.predict_url(addr)
        assert r['academic'] and r['prediction']==1
        a,b=r['base_score'],r['academic_score']
        assert abs(r['explanation_output']-(.5*math.log(a/(1-a))+.5*math.log(b/(1-b))))<.0001
        assert abs(r['explanation_output']-r['explanation_base']-sum(t['contribution'] for t in r['contributions']))<.0003
    for addr in ['https://binusmaya.binus.ac.id.example.invalid/', 'https://binusmaya.binus.ac.id@demo.invalid/',
                 'https://demo.invalid/?page=binusmaya.binus.ac.id','https://www.youtube.com/',
                 'https://binusmaya.binus.ac.id/?page=1','https://binusmaya.binus.ac.id/file.php',
                 'http://binusmaya.binus.ac.id/','https://binusmaya.binus.ac.id:8443/']:
        r=engine.predict_url(addr)
        assert not r['academic'] and r['base_score']==r['score_phishing']
    path=engine.predict_url('https://binusmaya.binus.ac.id/auth/user/login')
    assert path['academic'] and .30 <= path['score_phishing'] < .60 and path['prediction']==0
    for bad in ['','abc','https://','file:///tmp/test','ftp://example.org','http://a a.example','http://invalid','https://example.com:90000','https://example.org/\ninvalid']:
        try:engine.predict_url(bad)
        except ValueError:continue
        raise AssertionError(bad)
    print('PASS V6 • score, normalization, routing, TreeSHAP, invalid input')
if __name__=='__main__':check()
