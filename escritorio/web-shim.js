/* MARS escritorio (web): sustituye el entorno de Claude por GitHub (datos) y ElevenLabs (voz). */
(function(){
  const FILE='https://api.github.com/repos/msocarrades/mars-data/contents/planner.json';
  const tok=()=>{try{return localStorage.getItem('ce27tok')||''}catch(e){return''}};
  const H=()=>({Authorization:'Bearer '+tok(),Accept:'application/vnd.github+json'});
  const dec=b=>{const s=atob(String(b).replace(/\n/g,''));const u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);return new TextDecoder().decode(u)};
  const enc=t=>{const u=new TextEncoder().encode(t);let s='';for(let i=0;i<u.length;i+=0x8000)s+=String.fromCharCode.apply(null,u.subarray(i,i+0x8000));return btoa(s)};
  let sha=null,docs={},subs=[],mine=new Set(),wt=null,pushing=null;
  async function load(){const r=await fetch(FILE+'?ref=main&t='+Date.now(),{headers:H(),cache:'no-store'});
    if(r.status===404){sha=null;return{}}if(!r.ok)throw new Error('GitHub '+r.status);const j=await r.json();sha=j.sha;
    try{return(JSON.parse(dec(j.content))||{}).docs||{}}catch(e){return{}}}
  function emit(ids){const snap={docs:(ids||Object.keys(docs)).filter(id=>id in docs).map(id=>({id,data:()=>JSON.parse(JSON.stringify(docs[id]))}))};subs.forEach(f=>{try{f(snap)}catch(e){console.error(e)}})}
  async function push(){if(pushing)return pushing;pushing=(async()=>{for(let n=0;n<4&&mine.size;n++){const sent=new Set(mine);
      const body={message:'MARS escritorio',content:enc(JSON.stringify({v:1,docs})),branch:'main'};if(sha)body.sha=sha;
      const r=await fetch(FILE,{method:'PUT',headers:{...H(),'Content-Type':'application/json'},body:JSON.stringify(body)});
      if(r.ok){sha=(await r.json()).content.sha;sent.forEach(id=>mine.delete(id));continue}
      if(r.status===409||r.status===422){const remote=await load();for(const id in remote)if(!mine.has(id))docs[id]=remote[id];continue}
      throw new Error('GitHub '+r.status)}})().finally(()=>{pushing=null});return pushing}
  function sched(){clearTimeout(wt);wt=setTimeout(()=>push().catch(e=>console.error(e)),1200)}
  async function poll(){if(document.hidden||mine.size||pushing)return;try{const remote=await load(),ch=[];
    for(const id in remote)if(JSON.stringify(remote[id])!==JSON.stringify(docs[id])){docs[id]=remote[id];ch.push(id)}if(ch.length)emit(ch)}catch(e){}}
  const db={collection(){return{onSnapshot(ok,err){subs.push(ok);load().then(d=>{docs=d;emit();setInterval(poll,45000);addEventListener('focus',poll)}).catch(e=>err&&err(e))}}},
    doc(path){const id=String(path).split('/').pop();return{set(v){docs[id]=JSON.parse(JSON.stringify(v));mine.add(id);sched();return Promise.resolve()},get(){return Promise.resolve({exists:id in docs,data:()=>docs[id]})}}}};
  window.MARSDB={docs:()=>docs,set:(id,v)=>db.doc(id).set(v),flush:()=>push()};
  addEventListener('pagehide',()=>{if(mine.size)push()});

  /* Calendario: lectura de la copia que guarda la sincronización en la nube (doc «gcal») */
  const pay=o=>({payload:o,content:[{type:'text',text:JSON.stringify(o)}]});
  const mcp={async callTool(srv,name,a){a=a||{};
      if(srv==='Google Calendar'){const g=docs.gcal||{};
        if(name==='list_calendars')return pay({calendars:[{id:'primary',summary:'MANU'}]});
        if(name==='list_events'){const s=String(a.startTime||'').slice(0,16),e=String(a.endTime||'9999').slice(0,16);
          const ev=(g.events||[]).filter(x=>{const st=x.start||{},d=String(st.dateTime||st.date||'').slice(0,16);return d>=s.slice(0,d.length)&&d<e.slice(0,d.length)&&(a.calendarId==null||a.calendarId==='primary'||x.cal===a.calendarId)});
          return pay({events:ev})}
        if(/create_event|update_event|delete_event/.test(name)){const q=docs.gcalq||{items:[]};q.items=(q.items||[]).concat([{op:name,args:a,at:new Date().toISOString()}]);await db.doc('gcalq').set(q);
          return pay({ok:true,queued:true,note:'Se aplicará en Google Calendar en la próxima sincronización (máx. 1 hora).'})}
        return pay({events:[]})}
      const e=new Error('No disponible en la web');e.code='server_not_connected';throw e},
    async describeTool(){const e=new Error('No disponible en la web');e.code='server_not_connected';throw e}};

  /* Llave: llega por el enlace del móvil (#k=…) o se pega en la pantalla de conexión */
  try{const m=location.hash.match(/[#&]k=([^&]+)/);if(m){localStorage.setItem('ce27tok',decodeURIComponent(m[1]));history.replaceState(null,'',location.pathname)}}catch(e){}
  if(!tok())addEventListener('DOMContentLoaded',()=>{const d=document.createElement('div');d.id='mkey';
    d.innerHTML='<div style="max-width:440px;padding:28px;border:1px solid rgba(255,56,0,.5);background:#0b0604;font:14px/1.5 system-ui;color:#ffd9c9"><div style="font:600 12px/1 monospace;letter-spacing:.2em;color:#ff3800;margin-bottom:14px">MARS · CONECTAR DATOS</div><p style="margin:0 0 14px">En el móvil abra MARS › Ajustes › Sincronización y pulse «Copiar enlace para el ordenador». Pegue aquí ese enlace o la llave.</p><input id="mkin" placeholder="Enlace o llave" style="width:100%;box-sizing:border-box;padding:10px;background:#000;border:1px solid #5a2410;color:#fff;font:13px monospace"><div style="display:flex;gap:10px;margin-top:12px"><button id="mkok" style="flex:1;padding:10px;background:#ff3800;border:0;color:#000;font-weight:700;cursor:pointer">Conectar</button><button id="mkno" style="padding:10px;background:none;border:1px solid #5a2410;color:#ffd9c9;cursor:pointer">Ahora no</button></div></div>';
    d.style.cssText='position:fixed;inset:0;z-index:99999;display:flex;align-items:center;justify-content:center;background:rgba(0,0,0,.85)';document.body.appendChild(d);
    d.querySelector('#mkok').onclick=()=>{let v=d.querySelector('#mkin').value.trim();const m=v.match(/[#&]k=([^&\s]+)/);if(m)v=decodeURIComponent(m[1]);
      if(!/^(github_pat_|ghp_)\w+/.test(v)){d.querySelector('#mkin').style.borderColor='#ff453a';return}try{localStorage.setItem('ce27tok',v)}catch(e){}location.reload()};
    d.querySelector('#mkno').onclick=()=>d.remove()});

  window.claude={use(n){
    if(n==='db')return Promise.resolve(tok()?db:null);
    if(n==='user')return Promise.resolve({id:async()=>'web',name:async()=>'Señor'});
    if(n==='mcp')return Promise.resolve(tok()?mcp:null);
    return Promise.resolve(null)}};
})();
