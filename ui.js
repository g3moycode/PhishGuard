function modalBody(s,d) {
 const cut = d.meta.threshold * 100;
 if(s.modal==='history'){
   return `<div class="panel-head"><h2 id="modal-title">Riwayat sesi</h2>${iconButton("close","Tutup","x")}</div>
     <label class="preference"><span>Simpan hasil selama sesi ini</span><input type="checkbox" id="remember" ${s.remember?'checked':''} role="switch"/></label>
     <p class="modal-copy">Saat aktif, tab ini menyimpan maksimal 20 nama host, skor, waktu, dan prediksi di memori. Alamat lengkap tidak masuk riwayat. Muat ulang halaman untuk mengakhiri sesi.</p>
     ${s.history.length?`<div class="logs">${s.history.map(r=>`<div class="log ${r.flag?'danger':'low'}"><span class="stamp">${icon(r.flag?'alert':'shield')}</span><div><strong>${esc(r.hostname)}</strong><small>${esc(r.time)} · ${r.flag?'Indikasi phishing':'Risiko rendah'}</small></div><b>${esc(r.score)}</b></div>`).join('')}</div>
     <button data-do="clear-history" class="quiet wide">${icon('trash',16)}Hapus riwayat</button>`:
     `<div class="empty">${icon('history',34)}<b>Belum ada hasil tersimpan</b><span>${s.remember?'Hasil berikutnya akan muncul di sini.':'Aktifkan penyimpanan untuk mencatat pemeriksaan berikutnya.'}</span></div>`}`;
 }
 return `<div class="panel-head"><h2 id="modal-title">Cara membaca hasil</h2>${iconButton("close","Tutup","x")}</div>
 ${scoreGuide(cut).replace(iconButton('guide','Tentang batas risiko','info'),'')}
 <p class="modal-copy">Angka ${cut} adalah batas peringatan di PhishGuard. Skor persis ${cut} sudah termasuk indikasi phishing. Keputusan diambil sebelum pembulatan.</p>
 <p class="modal-copy">Skor menunjukkan seberapa mirip pola URL dengan data yang dipelajari model. Skor ${cut} dari 100 tidak berarti peluang phishing ${cut}%.</p>
 <button class="quiet wide" data-view="method">Pelajari metode ${icon('arrow',16)}</button>`;
}
function download(name,content,type){
 const u=URL.createObjectURL(new Blob([content],{type})), a=document.createElement('a');
 a.href=u;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(u),5000);
}
function initialState(){
 return {view:'scan',split:'Uji internal',choice:'academic_brf_v6',audit:'portal',min:100,
    page:0,history:[],remember:false,draft:'',result:null,error:'',busy:false,simulation:false,
    mobile:false,day:false,modal:null,all:false,last:null,pending:'',timer:null};
}
export default function(component) {
 const {parentElement:host,data,setTriggerValue}=component;
 const root = host.querySelector('#phishguard');
 if(!root || !data?.evidence) return;
 const s=host.pgState || (host.pgState=initialState());
 const d=data.evidence;
 const $=q=>root.querySelector(q);
 function atTop(){
   const frame=document.querySelector('[data-testid="stMain"]');
   if(frame) frame.scrollTop=0;
   window.scrollTo(0,0);
 }
 function entry(){
   if(s.view==='models')return evaluation(s,d);
   if(s.view==='audit')return audit(s,d);
   if(s.view==='method')return method(s,d);
   return s.result ? resultView(s,d) : landing(s,d);
 }
 function render(){
   root.className=s.day?'day':'night';
   root.innerHTML=`<div class="pg-app">${nav(s)}<main class="wrap">${entry()}</main>
   <footer class="wrap"><span>${icon('lock',14)}URL diproses sebagai teks tanpa membuka situs tujuan.</span><span>PhishGuard <i>·</i> Kelompok 15 <i>·</i> BINUS University</span></footer>
   <dialog aria-labelledby="modal-title"></dialog><div id="toast" role="status"></div></div>`;
   if(s.modal) openModal(s.modal);
 }
 function toast(msg){
   const el=$('#toast'); if(!el)return;
   el.textContent=msg;el.classList.add('show');clearTimeout(s.timer);s.timer=setTimeout(()=>el.classList.remove('show'),3000);
 }
 function openModal(kind){
   s.modal=kind;const dialog=$('dialog');dialog.innerHTML=modalBody(s,d);
   dialog.oncancel=e=>{e.preventDefault();closeModal()};
   if(!dialog.open)dialog.showModal();
 }
 function closeModal(){
   s.modal=null;const dia=$('dialog');if(dia.open)dia.close();
 }
 function sync(v){
   const field=$('#url');if(!field)return;
   field.value=v;s.draft=v;
   const node=$('.field-tool'),tool=v?'erase':'paste';
   if(node.firstElementChild?.dataset.do!==tool)node.innerHTML=fieldTool(v);
   s.error='';$('.scan-box').classList.remove('invalid');field.setAttribute('aria-invalid','false');
   $('#form-message').textContent='';
   if(s.result&&v!==s.lastInput){
     // A previous result must never appear as a prediction for a different input.
     $('.results').classList.add('editing');
   }else if(s.result) $('.results').classList.remove('editing');
 }
 function run(v){
   if(s.busy)return;
   s.simulation=v===SAMPLE;s.draft=v;s.error='';s.result=null;s.all=false;
   if(!v.trim()){s.error='Masukkan URL lengkap yang ingin diperiksa.';render();$('#url')?.focus();return;}
   s.busy=true;s.pending=String(Date.now())+'-'+Math.random().toString(36).slice(2);
   const id=s.pending;
   render();
   setTriggerValue("scan",{op:'analyse',id,text:v});
   clearTimeout(s.deadline);
   s.deadline=setTimeout(()=>{
     if(s.busy && s.pending===id){
       s.pending='';s.busy=false;s.error='Belum ada respons dari server. Periksa koneksi lalu ulangi.';render();
     }
   },45000);
 }
 function home(focus){
   s.view='scan';s.mobile=false;s.all=false;s.error='';s.result=null;s.draft='';s.lastInput='';s.pending='';s.busy=false;
   clearTimeout(s.deadline);render();atTop();
   if(focus)$('#url')?.focus({preventScroll:true});
   if(data.reply)setTriggerValue('scan',{op:'reset'});
 }
 const reply=data.reply;
 if(reply&&reply.id===s.pending&&reply.id!==s.last){
   clearTimeout(s.deadline);s.busy=false;s.last=reply.id;s.pending='';
   s.result=reply.result||null;s.error=reply.error||'';s.lastInput=s.draft;
   if(s.result && s.remember){
     s.history.unshift({hostname:s.result.hostname,score:s.result.score_text,flag:s.result.prediction===0,
       time:new Date().toLocaleTimeString('id-ID',{hour:'2-digit',minute:'2-digit',second:'2-digit',hour12:false})});
     s.history.length=Math.min(20,s.history.length);
   }
   if(s.view==='scan') atTop();
 }
 root.onsubmit=e=>{e.preventDefault();run($('#url').value.trim());};
 root.oninput=e=>{if(e.target.id==='url')sync(e.target.value);};
 root.onkeydown=e=>{
    if(e.key==='Escape' && s.mobile && !s.modal){s.mobile=false;render();$('.mobile-menu').focus();}
 };
 root.onchange=e=>{
   const el=e.target;
   switch(el.id) {
     case 'remember':s.remember=el.checked;openModal('history');return;
     case 'split':s.split=el.value;s.choice=active(d,s.split).tag;break;
     case 'choice':s.choice=el.value;break;
     case 'minimum':s.min=Number(el.value);s.page=0;break;
     default:return;
   }
   render();$('#'+el.id)?.focus({preventScroll:true});
 };
 root.onclick=async e=>{
   const btn=e.target.closest('button');
   if(!btn){
     if(e.target.tagName==='DIALOG'){
       const b=e.target.getBoundingClientRect();
       if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)closeModal();
     }
     return;
   }
   const cmd=btn.dataset.do,tab=btn.dataset.view;
   if(tab){closeModal();s.mobile=false;s.view=tab;render();atTop();return;}
   if(btn.dataset.example!=null){run(EXAMPLES[Number(btn.dataset.example)][2]);return;}
   if(btn.dataset.audit){s.audit=btn.dataset.audit;render();return;}
   if(btn.dataset.model){s.choice=btn.dataset.model;render();$('#matrix')?.scrollIntoView({block:'center',behavior:'smooth'});return;}
   switch(cmd){
    case 'extra':s.view='models';s.split='Uji tambahan';s.choice=active(d,s.split).tag;render();atTop();break;
    case 'history':openModal('history');break;
    case 'guide':openModal('guide');break;
    case 'close':closeModal();break;
    case 'clear-history':s.history=[];render();break;
    case 'theme':s.day=!s.day;render();break;
    case 'menu':s.mobile=!s.mobile;render();break;
    case 'home':home(true);break;
    case 'paste':
      try{const text=await navigator.clipboard.readText();if(!s.busy && $('#url'))sync(text.trim());}
      catch{toast('Tempel langsung di kolom URL dengan Ctrl+V atau tahan kolom di HP.');}
      $('#url')?.focus();break;
    case 'erase':if(!s.busy){if(s.result)home(true);else{sync('');$('#url').focus();}}break;
    case 'copy':
      try{await navigator.clipboard.writeText(s.result.hostname);toast('Nama host disalin.');}
      catch{toast('Pilih nama host untuk menyalinnya secara manual.');}break;
    case 'more':s.all=!s.all;render();break;
    case 'prev':s.page=Math.max(0,s.page-1);render();break;
    case 'next':s.page+=1;render();break;
    case 'csv':download('PhishGuard_perbandingan_model.csv','\uFEFF'+d.csv,'text/csv;charset=utf-8');break;
    case 'download-result':{
      const r=s.result;
      const report=['PhishGuard  |  Hasil analisis URL', '', 'Host tujuan    '+r.hostname,
        'Domain         '+r.registrable_domain,'Skor           '+r.score_text+'/100',
        'Batas          '+r.threshold*100+'/100','Prediksi       '+(r.prediction?'Risiko rendah':'Indikasi phishing'),
        'Model          '+r.model_name, ...r.notes, '', 'Kontribusi TreeSHAP (log-odds)',
        ...r.factors.map(t=>'• '+t.name+'    '+fmt(t.delta,4)), '',
        'PhishGuard hanya membaca teks URL. Skor belum dikalibrasi sebagai probabilitas. Skor rendah tidak menjamin keamanan situs.'];
      download('PhishGuard_hasil.txt',report.join('\r\n'),'text/plain;charset=utf-8');break;
    }
   }
 };
 render();
}
