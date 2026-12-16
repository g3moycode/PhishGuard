// Rendering helpers use text escaping for every value that can originate from an input.
function esc(value){
  return String(value??'').replace(/[&<>"']/g,s=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[s]));
}
const fmt = (n,dec=0)=> n==null ? '—' : Number(n).toLocaleString('id-ID',{minimumFractionDigits:dec, maximumFractionDigits:dec});
const pct = (n,dec=2)=>n==null?'—':fmt(100*n,dec)+'%';
const cap = s=>String(s).trim().replace(/^V6 • /,'');
const VIEWS=[
 ['scan','scan','Analisis URL'],['models','bars','Perbandingan model'],
 ['audit','audit','Audit pengujian'],['method','book','Metode & privasi']
];
const EXAMPLES=[
 ['uni','BINUSMAYA','https://binusmaya.binus.ac.id/'],
 ['play','YouTube','https://www.youtube.com/'],
 ['alert','Simulasi phishing','https://binusmaya.binus.ac.id.example.invalid/']
];
const SAMPLE=EXAMPLES[2][2];
const active=(d,split='Uji internal')=>d.models.find(r=>r.main && r.split===split);
const iconButton=(id,label,symbol)=>`<button type="button" data-do="${id}" class="icon-btn" title="${label}" aria-label="${label}">${icon(symbol)}</button>`;
function nav(s) {
  return `<header class="top"><div class="wrap top-row">
   <button data-do="home" class="brand" aria-label="PhishGuard, beranda">${mark}<span>Phish<span>Guard</span></span></button>
   <nav aria-label="Navigasi utama" class="${s.mobile?'open':''}">
    ${VIEWS.map(([view,ico,label])=>`<button data-view="${view}" ${s.view===view?'aria-current="page"':''}>${icon(ico,17)}${label}</button>`).join('')}
   </nav>
   <div class="top-actions"><button data-do="history" class="hist-btn" aria-label="Riwayat sesi">${icon("history",18)}<span>Riwayat</span>${s.history.length?`<em>${s.history.length}</em>`:''}</button>
     <i></i>${iconButton("theme",s.day?"Pakai mode gelap":"Pakai mode terang",s.day?'moon':'sun')}
     <button type="button" class="icon-btn mobile-menu" aria-label="Menu navigasi" aria-expanded="${s.mobile}" data-do="menu">${icon(s.mobile?'x':'menu')}</button>
   </div></div></header>`;
}

function constellation(){
  let seed=67456;
  const rand=()=>{ seed=seed*16807%2147483647;return seed/2147483647; };
  const stars=Array.from({length:190},(_,i)=>{
    const x=18+rand()*604,y=rand()*540, a=i%7===0;
    return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(rand()*1.24+.35).toFixed(1)}" fill="${i%3===0?'#4e9fff':'#4bfad8'}" opacity="${(rand()*.68+.18).toFixed(2)}" ${a?'filter="url(#pulse)"':''}/>`;
  }).join('');
  const marks=Array.from({length:96},(_,i)=>{
    const length = i%12===0 ? 12 : i%4===0?6:3;
    return `<path d="M0 -221v${length}" transform="rotate(${i*3.75})" opacity="${length>4?.75:.35}" stroke-width="${length>4?1.6:1}"/>`;
  }).join('');
  const constellations=[[78,86],[504,75],[578,343],[99,378],[143,172],[479,420],[537,230],[129,462],[377,44],[52,280],[236,57]];
  return `<div class="cosmos" aria-hidden="true"><div class="ambient"></div>
    <svg class="orbit" viewBox="0 0 640 540" fill="none">
    <defs>
      <filter id="pulse" width="1000%" height="1000%" x="-450%" y="-450%"><feGaussianBlur stdDeviation="3"/><feMerge><feMergeNode/><feMergeNode/><feMergeNode in="SourceGraphic"/></feMerge></filter>
      <linearGradient id="op" x1=".1" x2=".8" y1="0" y2="1"><stop stop-color="#00ffd0" stop-opacity=".8"/><stop offset=".45" stop-color="#4fffe6" stop-opacity=".2"/><stop offset="1" stop-color="#348aff" stop-opacity=".95"/></linearGradient>
      <radialGradient id="disk"><stop stop-color="#00eec6" stop-opacity=".47"/><stop offset="1" stop-color="#058ec7" stop-opacity="0"/></radialGradient>
      <linearGradient id="circuit" x1="0" x2="1"><stop stop-color="#3efee3" stop-opacity="0"/><stop offset=".47" stop-color="#3efee3" stop-opacity=".5"/><stop offset="1" stop-color="#4299ff" stop-opacity=".04"/></linearGradient>
    </defs>
    <g class="stars">${stars}</g>
    <g stroke="url(#circuit)" stroke-width=".9" opacity=".55">
      <path d="M4 226H93l24-24h70m-150 62h128m-121 24h75l27 27h53M386 155h56l33 33h91l39-39h32M418 216h128l27-26h46M51 362h79l51-51h50m190-21h116l62 62h46M450 336h102l55 55h33"/>
      <path d="M208 47v38l-18 18v33M433 40v59l18 18v26M487 332v87l23 22v58M137 365v70l-29 29v33"/>
    </g>
    <g transform="translate(320 256)" stroke="url(#op)">
      <circle r="172" opacity=".45"/><circle r="194" opacity=".4"/><circle r="228" opacity=".42"/><circle r="251" opacity=".22" stroke-dasharray="2 8"/>
      <ellipse rx="290" ry="109" transform="rotate(-22)" stroke-width="1.2" opacity=".7"/>
      <ellipse rx="263" ry="97" transform="rotate(29)" opacity=".48"/>
      <g stroke="#4ecfdb" opacity=".64" class="spin-slow">${marks}</g>
      <g class="spin-medium">
        <circle r="194" stroke="#38ffdb" stroke-dasharray="72 1147" opacity=".68" stroke-width="1.6" transform="rotate(205)"/>
        <circle r="228" stroke="#619eff" stroke-dasharray="65 1368" opacity=".6" stroke-width="1.5" transform="rotate(-36)"/>
        <circle cx="0" cy="-194" r="3.5" fill="#89ffeb" stroke="none" filter="url(#pulse)" transform="rotate(-44)"/>
        <circle cx="0" cy="228" r="3" fill="#83e8ff" stroke="none" filter="url(#pulse)" transform="rotate(-43)"/>
      </g>
    </g>
    <g stroke="#affff5" stroke-width=".9">${constellations.map(([x,y],i)=>`<path d="M${x-4} ${y}h8m-4-4v8" opacity="${i%2?.47:.83}"/>`).join('')}</g>
    <g transform="translate(319 449)">
     <ellipse rx="179" ry="38" fill="url(#disk)"/><ellipse rx="157" ry="23" stroke="url(#op)" opacity=".47"/>
     <ellipse rx="120" ry="17" stroke="#1fdbef" opacity=".39" stroke-dasharray="1.5 3"/><ellipse rx="83" ry="11" stroke="url(#op)" opacity=".8"/>
    </g>
    <g filter="url(#pulse)" fill="#7efff3"><circle cx="93" cy="226" r="2.6"/><circle cx="493" cy="188" r="2.6"/><circle cx="551" cy="256" r="2.8"/><circle cx="156" cy="389" r="2.8"/><circle cx="193" cy="89" r="3.5"/></g>
    </svg>
    <div class="crystal">${prism}</div>
    <div class="orb-node one">${icon('lock',23)}</div><div class="orb-node two">${icon('link',23)}</div>
    <div class="flare flare1"></div><div class="flare flare2"></div>
  </div>`;
}
const miniRing=(score,col)=>`<svg width="48" height="48" viewBox="0 0 50 50" class="mini" aria-hidden="true"><circle cx="25" cy="25" r="21" stroke="var(--line)" stroke-width="4" fill="none"/><circle cx="25" cy="25" r="21" stroke="${col}" stroke-width="4" fill="none" pathLength="100" stroke-linecap="round" stroke-dasharray="${100*score} 100" transform="rotate(-90 25 25)"/></svg>`;
function examples(){
 return `<div class="try"><span>Coba contoh</span>${EXAMPLES.map(([ic,name],i)=>`<button data-example="${i}" class="chip">${icon(ic,16)}${name}</button>`).join('')}</div>`;
}
function scanForm(s) {
  return `<form id="scan-form" novalidate>
    <div class="scan-box ${s.error?'invalid':''} ${s.busy?'busy':''}">
      <div class="field">${icon('link',22)}<input aria-label="URL yang ingin diperiksa" placeholder="Tempel URL lengkap" id="url" type="text" inputmode="url" autocorrect="off" autocapitalize="none" autocomplete="off" spellcheck="false" value="${esc(s.draft)}" aria-describedby="form-message" aria-invalid="${!!s.error}" ${s.busy?'disabled':''}/>
       <div class="field-tool">${fieldTool(s.draft)}</div></div>
      <button type="submit" class="cta" ${s.busy?'disabled':''}>${s.busy?'<i class="loader"></i> Menganalisis…':'Analisis URL '+icon('arrow',19)}</button>
    </div>
    <div id="form-message" class="form-message" role="status">${s.error?icon('alert',16)+esc(s.error):''}</div>
  </form>`;
}
const fieldTool=v=>v ? iconButton("erase","Kosongkan URL","x") : iconButton("paste","Tempel dari clipboard","paste");
function scoreGuide(limit){
  return `<section class="panel lower-panel guide"><div class="panel-head"><div class="heading">${icon('gauge',21)}Panduan skor</div>
    ${iconButton("guide","Tentang batas risiko","info")}</div>
    <div class="limit-line">Batas aman adalah <strong>${limit}<span>/100</span></strong> menurut model</div>
    <div class="scale" style="--cut:${limit}%"><i></i><b></b></div>
    <div class="scale-legend"><span><i></i>Risiko rendah <b>&lt; ${limit}</b></span><span><i></i>Indikasi phishing <b>≥ ${limit}</b></span></div>
    <p class="note">Skor rendah tidak menjamin situs aman.</p>
  </section>`;
}
function performance(d) {
  const r=active(d);
  return `<section class="panel lower-panel perf">
    <div class="panel-head"><div class="heading">${icon('chart',21)}Performa model</div><button class="text-btn" data-view="models">Lihat detail ${icon('upRight',15)}</button></div>
    <div class="perf-grid">${[['Akurasi',r.accuracy,'var(--teal)','target'],['Presisi',r.precision_phishing,'var(--sky)','scan'],['Recall',r.recall_phishing,'var(--purple)','chart'],['F1-score',r.f1_phishing,'var(--gold)','layers']].map(([label,n,c,sym])=>`<div style="--ring:${c}"><div class="ring">${miniRing(n,c)}${icon(sym,17)}</div><strong>${pct(n)}</strong><span>${label}</span></div>`).join('')}</div>
    <p class="note">Uji internal pada ${fmt(r.n)} URL</p>
  </section>`;
}
function landing(s,d) {
 return `<section class="hero"><div class="intro">
  <div class="eyebrow"><i></i>Deteksi phishing berbasis AI</div>
  <h1>Periksa tautan.<br/><span>Hindari phishing.</span></h1>
  <p>Kenali risiko sebelum membuka tautan. PhishGuard membaca pola URL dan menjelaskan hasilnya dengan AI.</p>
  ${scanForm(s)}${examples()}
  </div>${constellation()}</section>
  <div class="two land-grid">${scoreGuide(d.meta.threshold*100)}${performance(d)}</div>`;
}
function gauge(r) {
  const normalized= r.score_phishing, cut=r.threshold*100;
  const point=p=>[126+104*Math.cos((140+2.6*p)*Math.PI/180),126+104*Math.sin((140+2.6*p)*Math.PI/180)];
  const a=point(0), b=point(100), end=point(100*normalized);
  const path=`M${a.join(' ')} A104 104 0 1 1 ${b.join(' ')}`;
  return `<div class="gauge"><svg viewBox="0 0 252 209" aria-hidden="true">
    <path d="${path}" stroke="var(--track)" stroke-width="13" stroke-linecap="round" fill="none"/>
    <path d="${path}" stroke="var(--state)" stroke-width="13" stroke-linecap="round" fill="none" pathLength="100" stroke-dasharray="${normalized*100} 100" class="dial-arc"/>
    <path d="${path}" stroke="var(--sub)" opacity=".55" stroke-width="4" stroke-dasharray=".8 3.2" pathLength="100" transform="translate(18.9 18.9) scale(.85)" fill="none"/>
    <path stroke="var(--ink)" d="M241 126h-22" transform="rotate(${140+2.6*cut} 126 126)" stroke-width="2"/>
    <circle cx="${end[0]}" cy="${end[1]}" r="7" fill="var(--state)" stroke="var(--panel)" stroke-width="2.5"/>
    <text x="43" y="208" fill="var(--muted)" text-anchor="middle">0</text><text x="208" y="208" fill="var(--muted)" text-anchor="middle">100</text>
   </svg><div><span>Skor risiko</span><strong>${esc(r.score_text)}</strong><small>dari 100</small></div></div>`;
}
function resultView(s,d) {
 const r=s.result, flag=r.prediction===0, cut=r.threshold*100;
 const max=Math.max(...r.factors.map(t=>Math.abs(t.delta)),.001);
 const desc=flag?`Skor mencapai batas ${cut} atau lebih. Periksa alamat melalui kanal resmi sebelum melanjutkan.`:`Skor di bawah batas ${cut}. Tetap periksa domain sebelum memasukkan data pribadi.`;
 return `<div class="page results ${s.draft!==s.lastInput?'editing':''} ${flag?'danger':'low'}">
   <div class="short-form"><button data-do="home" class="back-link">${icon('reset',18)}Analisis baru</button>${scanForm(s)}</div>
   <div class="page-line"><h1>Hasil analisis</h1><div class="footnote">${icon('clock',15)}${fmt(r.latency_ms,1)} ms<span>·</span> ${r.academic?'Model umum + akademik':'Model umum'}</div></div>
   ${s.simulation?`<div class="notice">${icon('info')}<div>Contoh simulasi menggunakan akhiran .invalid. Aplikasi hanya memeriksa teks.</div></div>`:''}
   <div class="result-grid">
    <section class="panel verdict">
     <div class="panel-head"><div class="heading">${icon('scan')}Penilaian risiko</div>${iconButton('guide','Tentang batas risiko','info')}</div>
     ${gauge(r)}
     <h2 class="verdict-title">${icon(flag?'alert':'shield',25)}${flag?'Indikasi phishing':'Risiko rendah'}</h2>
     <p class="verdict-description">${desc}</p>
     <div class="identity"><div><span>Host tujuan</span><code>${esc(r.hostname)}</code></div>${iconButton('copy','Salin nama host','copy')}</div>
     <div class="identity"><div><span>${r.suffix==='unknown'?'Akhiran tidak dikenal':'Domain terdaftar'}</span><code>${esc(r.registrable_domain)}</code></div></div>
     ${r.notes.map(t=>`<div class="notice warn">${icon('alert',18)}<div>${esc(t)}</div></div>`).join('')}
    </section>
    <section class="panel explanation">
     <div class="panel-head"><div class="heading">${icon('layers')}Faktor yang memengaruhi skor</div><span class="tag">TreeSHAP</span></div>
     <p>Semakin panjang batang, semakin besar pengaruh fitur. Pilih faktor untuk melihat detailnya.</p>
     <div class="legend"><span class="positive">Menurunkan risiko</span><span class="negative">Menaikkan risiko</span></div>
     <div class="factors">${r.factors.slice(0,s.all?12:5).map((f,i)=>{
        const inc=f.delta>0;
        return `<details class="factor"><summary><span class="factor-name">${esc(f.name)} ${icon('down',14)}</span>
           <span class="meter ${inc?'inc':'dec'}"><i style="width:${Math.abs(f.delta)/max*49.6}%"></i></span>
           <span class="delta ${inc?'inc':'dec'}">${inc?'+':''}${fmt(f.delta,3)}</span></summary>
           <div class="factor-note">${esc(f.details)}<br><b>Nilai fitur</b> &nbsp; ${esc(f.value)}</div></details>`;
     }).join('')}</div>
     <div class="expl-bottom"><span>Kontribusi dalam log-odds</span>
       ${r.factors.length>5?`<button class="text-btn" data-do="more">${s.all?'Tampilkan 5':'Lihat '+r.factors.length+' faktor'} ${icon('down',15)}</button>`:''}</div>
     <details class="detail"><summary>${icon('cpu',17)}Bagaimana skor dihitung?${icon('down',16)}</summary><div>
      <p>${r.academic?`Model umum memberi skor ${fmt(r.base_score*100,2)} dan model akademik ${fmt(r.academic_score*100,2)}. Bobotnya ${pct(1-r.expert_weight,0)} dan ${pct(r.expert_weight,0)} pada skala log-odds. Fungsi sigmoid menghasilkan skor gabungan.`:'Model umum membaca panjang, struktur, dan potongan karakter URL. Fungsi sigmoid mengubah keluaran model menjadi skor.'}</p>
      <p>TreeSHAP menguraikan pengaruh fitur terhadap prediksi. Nilai dasar ${fmt(r.explanation_base,4)} ditambah seluruh kontribusi menjadi ${fmt(r.explanation_output,4)} dalam log-odds. Hanya faktor terbesar yang ditampilkan.</p>
      <p>Skor ini belum dikalibrasi sebagai probabilitas. Aplikasi tidak memeriksa isi halaman.</p>
     </div></details>
    </section>
   </div>
   <div class="action-line"><button class="quiet" data-do="history">${icon('history',17)} Riwayat sesi</button><button class="quiet" data-do="download-result">${icon('download',17)} Unduh hasil</button></div>
  </div>`;
}

function pageTitle(title,subtitle,extra=''){
 return `<div class="title-line"><div><h1>${title}</h1><p>${subtitle}</p></div>${extra}</div>`;
}
function options(items,value) {
 return items.map(([id,label])=>`<option value="${esc(id)}" ${id===value?'selected':''}>${esc(label)}</option>`).join('');
}
function dropdown(id,name,opts,val) {
 return `<label class="drop"><span>${name}</span><div><select id="${id}" aria-label="${name}">${options(opts,val)}</select>${icon('down',15)}</div></label>`;
}
function dataTable(headers, rows, highlight=-1){
 return `<div class="table-scroll" tabindex="0"><table><thead><tr>${headers.map(t=>`<th scope="col">${esc(t)}</th>`).join('')}</tr></thead><tbody>
   ${rows.map((row,i)=>`<tr class="${i===highlight?'current':''}">${row.map((cell,j)=>j===0?`<th scope="row">${esc(cell)}</th>`:`<td>${esc(cell)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
}
const faq=(title,content)=>`<details class="detail"><summary>${title}${icon('down',18)}</summary><div>${content}</div></details>`;
const sizeLabel=n=>n===0?'—':n<1048576?fmt(n/1024,1)+' KB':fmt(n/1048576,2)+' MB';
function evaluation(s,d){
 const r=active(d,s.split);
 const priority=t=>({academic_brf_v6:0,v5_cut30:1,academic_brf_v5:2}[t.tag]??3);
 const list=d.models.filter(t=>t.split===s.split).sort((a,b)=>priority(a)-priority(b));
 const v5=list.find(t=>t.tag==='academic_brf_v5');
 const selected=list.find(t=>t.tag===s.choice) || r;
 const sets=Array.from(new Set(d.models.map(t=>t.split))).map(id=>[id,id]);
 const candidates=list.filter(t=>t.main||['academic_brf_v5','v5_cut30','mix_LR_H','mix_rule_H','mix_RF_H','mix_XGB_H','mix_BRF_GH'].includes(t.tag));
 const cell=(label,value,cls)=>`<div class="m-val ${cls}"><strong>${fmt(value)}</strong><span>${label}</span></div>`;
 return `<div class="page">
  ${pageTitle("Perbandingan model","Pilih data uji untuk membandingkan hasil tiap model pada URL yang sama.", dropdown('split','Bagian data',sets,s.split))}
  <div class="dataset"><span class="tag">Model aktif</span><strong>${esc(r.model)}</strong><span>${fmt(r.n)} URL</span><span>Batas ${fmt(100*r.threshold)}/100</span></div>
  <div class="stat-grid">${[['Akurasi',r.accuracy,'var(--teal)','Prediksi yang benar'],['Presisi phishing',r.precision_phishing,'var(--sky)','Ketepatan peringatan'],['Recall phishing',r.recall_phishing,'var(--purple)','Phishing terdeteksi'],['F1-score',r.f1_phishing,'var(--gold)','Gabungan presisi dan recall']].map(([label,n,c,desc])=>`<div class="panel stat"><span>${label}</span><strong>${pct(n)}</strong><small>${desc}</small>${miniRing(n,c)}</div>`).join('')}</div>
  <div class="two evaluate">
   <section class="panel"><div class="panel-head"><h2 class="heading">${icon('bars')}Akurasi per model</h2><span class="tag">${esc(s.split)}</span></div>
     <p>Pilih satu baris untuk melihat kesalahan prediksi.</p>
     <div class="compare">${candidates.map(t=>`<button data-model="${esc(t.tag)}" aria-pressed="${selected.tag===t.tag}"><span>${esc(t.model)}</span><i><b style="width:${t.accuracy*100}%"></b></i><strong>${pct(t.accuracy)}</strong></button>`).join('')}</div>
   </section>
   <section class="panel matrix" id="matrix">
    <h2 class="heading">${icon('grid')}Confusion matrix</h2>
    ${dropdown('choice','Model untuk confusion matrix',list.map(t=>[t.tag,t.model]),selected.tag)}
    <div class="matrix-grid"><small>Aktual ↓</small><span>Prediksi sah</span><span>Prediksi phishing</span>
      <span>Sah</span>${cell('Benar',selected.tn,'yes')}${cell('Alarm palsu',selected.fp,'no')}
      <span>Phishing</span>${cell('Terlewat',selected.fn,'no')}${cell('Terdeteksi',selected.tp,'yes')}
    </div>
    <p class="caption">Tingkat alarm palsu <b>${pct(selected.fpr)}</b> &nbsp;·&nbsp; Phishing terlewat <b>${pct(selected.fnr)}</b></p>
   </section>
  </div>
  <div class="notice">${icon('info',19)}<div>${v5?`Dibanding V5 dengan batas 60 pada bagian data ini, V6 mendeteksi <strong>${fmt(r.tp-v5.tp)} phishing tambahan</strong> dan menghasilkan <strong>${fmt(r.fp-v5.fp)} alarm palsu tambahan</strong>. `:''}Baris V5 dengan batas 30 menggunakan model V5 tanpa pelatihan ulang.</div></div>
  <section class="panel wide-table">
   <div class="panel-head"><h2 class="heading">${icon('layers')}Seluruh metode</h2><button data-do="csv" class="quiet">${icon('download',16)}Unduh CSV</button></div>
   <p>${esc(s.split)} · Geser tabel untuk melihat metrik lain. CSV mencakup seluruh bagian data.</p>
   ${dataTable(['Metode','Batas /100','Akurasi','Presisi','Recall','F1','ROC-AUC','FPR','FNR','ms/URL','Ukuran'],list.map(t=>[t.model,fmt(t.threshold*100,1),pct(t.accuracy),pct(t.precision_phishing),pct(t.recall_phishing),pct(t.f1_phishing),fmt(t.roc_auc,4),pct(t.fpr),pct(t.fnr),fmt(t.inference_ms,3),sizeLabel(t.model_size_bytes)]),0)}
   ${faq('Cara membaca metrik',`<p>Phishing adalah kelas positif. Presisi mengukur bagian peringatan yang benar. Recall mengukur bagian phishing yang berhasil tertangkap. F1 adalah rata-rata harmonik keduanya. ROC-AUC mengukur kemampuan pemeringkatan pada beragam batas. FPR menunjukkan porsi URL sah yang ditandai dan FNR menunjukkan porsi phishing yang lolos.</p><p>Waktu inferensi batch tidak mencakup ekstraksi fitur atau TreeSHAP. Ukuran hanya menghitung bobot model. Metode aturan menghasilkan keputusan biner yang berbeda sifatnya dari skor kontinu.</p>`)}
   <p class="caption">${esc(d.meta.test_status)}</p>
  </section>
 </div>`;
}

function audit(s,d){
 const extra=active(d,'Uji tambahan');
 const menu=[['portal','Portal kampus'],['group','Kelompok URL'],['tld','Akhiran domain'],['cv','Validasi silang'],['shap','TreeSHAP global']];
 const table=(rows)=>dataTable(['Kelompok','URL','Sah','Phishing','Alarm palsu','Terlewat','Akurasi','Recall','FPR'],rows.map(t=>[t.Kelompok??t.tld,fmt(t.n),fmt(t.Sah),fmt(t.Phishing),fmt(t.fp),fmt(t.fn),pct(t.accuracy),pct(t.recall_phishing),pct(t.fpr)]));
 let section='';
 if(s.audit==='portal'){
  section=`<div class="panel-head"><h2 class="heading">${icon('uni')}Skor sembilan beranda kampus</h2><div class="legend"><span class="old">V5</span><span class="now">V6</span></div></div>
   <p>Skala 0–100. Batas V5 adalah 60 dan batas V6 adalah 30. Beranda berikut dipakai selama pengembangan sehingga hasilnya tidak mengukur akurasi umum.</p>
   <div class="portal-set"><div class="portal-row table-label"><span>Kampus</span><span>Skor model</span><span>V5</span><span>V6</span></div>
   ${d.portals.map(t=>`<div class="portal-row">
     <div><strong>${esc(t.campus)}</strong><code>${esc(t.host)}</code></div>
     <div class="tracks"><i style="width:${t.before*100}%"></i><i style="width:${t.after*100}%"></i><b title="Batas V6" style="left:${d.meta.threshold*100}%"></b></div>
     <span>${fmt(100*t.before,2)}</span><span class="blue">${fmt(100*t.after,2)}</span>
     </div>`).join('')}</div><p class="caption">Garis vertikal menandai batas V6. ${esc(d.meta.portal_limit)}</p>`;
 }else if(s.audit==='group'){
   section=`<h2 class="heading">${icon('layers')}Kelompok pada uji internal</h2><p>Satu URL bisa masuk ke beberapa kelompok. Tanda pisah menunjukkan metrik yang tidak dapat dihitung.</p>${table(d.groups)}`;
 }else if(s.audit==='tld'){
   const groups=d.domains.filter(t=>t.n>=s.min), n=12;
   section=`<div class="panel-head"><h2 class="heading">${icon('globe')}Akhiran domain</h2>${dropdown("minimum","Jumlah URL minimum",[1,10,50,100,500,1000].map(n=>[n,fmt(n)]),s.min)}</div>
    <p>Data uji internal dikelompokkan berdasarkan akhiran domain publik.</p>${table(groups.slice(n*s.page,n*(s.page+1)))}
    <div class="pager"><button data-do="prev" class="quiet" ${s.page===0?'disabled':''}>${icon('reset',16)} Kembali</button><span>${s.page+1} / ${Math.ceil(groups.length/n)}</span><button data-do="next" class="quiet" ${(s.page+1)*n>=groups.length?'disabled':''}>Lanjut ${icon('arrow',16)}</button></div>`;
 }else if(s.audit==='cv'){
   const ks=['accuracy','precision_phishing','recall_phishing','f1_phishing','roc_auc','fpr','fnr'];
   const mean=k=>d.folds.reduce((a,b)=>a+b[k],0)/d.folds.length;
   const sd=k=>Math.sqrt(d.folds.reduce((a,b)=>a+(b[k]-mean(k))**2,0)/(d.folds.length-1));
   const val=(k,n)=>k==='roc_auc'?fmt(n,4):pct(n);
   section=`<h2 class="heading">${icon('grid')}Validasi silang lima fold</h2><p>Domain yang sama berada pada satu fold. Model akademik dilatih ulang tanpa domain fold yang dinilai. Skor model umum berasal dari eksperimen sebelumnya.</p>
    ${dataTable(['Fold','URL','Akurasi','Presisi','Recall','F1','ROC-AUC','FPR','FNR'],[...d.folds.map(t=>[fmt(t.fold),fmt(t.n),...ks.map(k=>val(k,t[k]))]),['Rata-rata','—',...ks.map(k=>val(k,mean(k)))],['Simpangan baku','—',...ks.map(k=>val(k,sd(k)))]],5)}
    <p class="caption">Validasi silang ikut membantu pemilihan konfigurasi. Gunakan sampel lain untuk menilai kemampuan model menghadapi URL baru.</p>`;
 }else{
   section=`<h2 class="heading">${icon('chart')}Pengaruh fitur pada 1.500 URL uji</h2><p>Rata-rata nilai absolut TreeSHAP mengukur besar pengaruh tiap kelompok dalam log-odds. Angka ini tidak menunjukkan arah pengaruh.</p>
   <div class="global-bars">${d.features.map(t=>`<div><span>${esc(t.label)}</span><i><b style="width:${100*t.mean_abs_shap/d.features[0].mean_abs_shap}%"></b></i><strong>${fmt(t.mean_abs_shap,4)}</strong></div>`).join('')}</div>
    <p class="caption">Hanya satu dari 1.500 URL melewati model akademik. Grafik terutama menjelaskan model umum.</p>`;
 }
 return `<div class="page">${pageTitle('Audit pengujian','Telusuri kinerja model per kelompok dan periksa contoh yang masih sulit dikenali.')}
 <div class="tab-rail">${menu.map(([k,t])=>`<button data-audit="${k}" aria-pressed="${k===s.audit}">${t}</button>`).join('')}</div>
 <section class="panel wide-table">${section}</section>
 <div class="two audit-bottom"><section class="panel"><div class="panel-head"><h2 class="heading">${icon('db')}Uji tambahan</h2><button data-do="extra" class="text-btn">Buka hasil ${icon('arrow',14)}</button></div>
 <div class="numerals"><div><b>${pct(extra.accuracy)}</b><small>Akurasi</small></div><div><b>${fmt(extra.fp)}</b><small>Alarm palsu</small></div><div><b>${fmt(extra.fn)}</b><small>Phishing lolos</small></div></div>
 <p>${esc(d.meta.extra_sample)} Sampel ini juga dinilai pada V5.</p></section>
 <section class="panel"><h2 class="heading">${icon('info')}Batas hasil pengujian</h2><ul>${d.meta.limitations.slice(1).map(t=>`<li>${esc(t)}</li>`).join('')}</ul></section></div></div>`;
}

function method(s,d) {
 const m=d.meta;
 const steps=[
  ['link','Validasi URL','Periksa format HTTP atau HTTPS dan kenali domain terdaftar dari daftar akhiran publik lokal.'],
  ['scan','Ekstraksi fitur','Baca panjang URL, struktur host, jalur, parameter, serta potongan karakter yang disebut n-gram.'],
  ['cpu','Prediksi model','Boosted Random Forest berbasis XGBoost menghitung skor. Portal tertentu juga dinilai model akademik.'],
  ['layers','Penjelasan SHAP','TreeSHAP menunjukkan fitur yang menaikkan atau menurunkan skor untuk tautan tersebut.']
 ];
 return `<div class="page">${pageTitle("Metode & privasi","Dari teks URL hingga prediksi yang bisa dijelaskan.")}
 <div class="steps">${steps.map(([ic,label,content],i)=>`<section class="panel"><div class="panel-head"><div class="square-icon">${icon(ic,23)}</div><span>0${i+1}</span></div><h3>${label}</h3><p>${content}</p></section>`).join('')}</div>
 <div class="two method-grid">
   <section class="panel"><h2 class="heading">${icon('db')}Data dan model</h2>
    <div class="numerals">${[['Latih',m.train_rows],['Validasi',m.validation_rows],['Uji internal',m.test_rows]].map(([t,n])=>`<div><b>${fmt(n)}</b><small>${t}</small></div>`).join('')}</div>
    <p>Pembagian data mengikuti domain terdaftar. Terdapat ${fmt(m.domain_overlap_count)} domain yang sama antarbagian.</p>
    <div class="specs">${[['Versi antarmuka','V7'],['Versi model',m.active_model],['Fitur umum',m.feature_count],['Fitur akademik',m.academic_features],['URL latih akademik',fmt(m.academic_rows)],['Model dan tabel',sizeLabel(m.size_bytes)]].map(([a,b])=>`<div><span>${a}</span><b>${esc(b)}</b></div>`).join('')}</div>
    ${faq('Sumber data',`<ul>${m.dataset_sources.map(item=>`<li>${esc(item)}</li>`).join('')}</ul><p>Daftar sumber dan atribusi tersedia di SUMBER.md dalam paket.</p>`)}
    ${faq('Catatan eksperimen',`<p>${esc(m.methodology)}</p><p>Model akademik merupakan pengembangan proposal. Rincian pemilihan dan pengujian tersedia di METODE.md.</p>`)}
   </section>
   <div class="side-stack">
    <section class="panel"><h2 class="heading">${icon('lock')}Privasi pemeriksaan</h2>
      <p>URL yang dikirim diproses di server aplikasi. PhishGuard tidak membuka situs tujuan, meminta DNS atau WHOIS, maupun meneruskan URL ke model AI eksternal.</p>
      <p>Hindari mengirim tautan berisi kata sandi dan token pribadi. Kode aplikasi tidak menulis URL ke berkas atau basis data.</p>
      <p>Riwayat bersifat opsional dan hanya tersimpan di memori tab. Menghapus riwayat tidak menghapus hasil yang sedang ditampilkan.</p>
      <button class="text-btn" data-do="history">Kelola riwayat ${icon('arrow',16)}</button>
    </section>
    <section class="panel"><h2 class="heading">${icon('book')}Pertanyaan umum</h2>
    ${faq('Mengapa batasnya 30?',`<p>Batas ${m.threshold*100} dipilih untuk memberi peringatan lebih awal. Lebih banyak phishing bisa dikenali, tetapi lebih banyak URL sah juga berpotensi terkena peringatan. Skor rendah tidak menjamin situs aman.</p>`)}
    ${faq('Kapan model akademik ikut menilai?',`<p>Model tambahan membaca struktur URL HTTPS sederhana berakhiran edu, edu.xx, atau ac.xx. Aplikasi memeriksa host dan jalur sebelum mengaktifkannya. Tautan dengan kueri atau informasi akun tetap memakai model umum. Tidak ada daftar kampus yang otomatis dipercaya.</p><p>Pada jalur gabungan, setiap model menyumbang setengah margin log-odds. Kontribusi SHAP juga digabung dengan bobot yang sama.</p>`)}
    ${faq('Kenapa satu situs bisa punya beberapa skor?',`<p>Jalur dan parameter ikut memengaruhi fitur. Alamat beranda bisa dinilai berbeda dari halaman masuk akun pada host yang sama. Model tidak memeriksa isi halaman.</p>`)}
    ${faq('Apa yang bisa dijelaskan TreeSHAP?',`<p>TreeSHAP mengukur kontribusi fitur terhadap prediksi pada jalur model yang aktif. Besar pengaruh tidak membuktikan niat pemilik situs. Riwayat data yang terbatas dapat memengaruhi hasil.</p>`)}
    </section></div>
 </div></div>`;
}
