/* MARS escritorio (web): conversación en directo con la voz de James (ElevenLabs). */
(function(){
  const AG='agent_6801mact4cgre2gvg2p1nq54013v',LIB='/vz-elevenlabs.js';
  let C=null,starting=null,queued=[];
  const run=async(name,args)=>{const t=tools0([]).find(x=>x.name===name);if(!t)return'No existe la acción '+name;
    try{const r=await t.execute(args||{});return String(r==null?'Hecho':r)}catch(e){return'Error: '+(e&&e.message||e)}finally{setMars(C?'listen':'idle')}};
  const T={
    planner:async({accion,datos})=>{let a={};try{a=typeof datos==='string'?JSON.parse(datos||'{}'):(datos||{})}catch(e){return'datos no es JSON válido'}accion=String(accion||'');
      if(/^gcal_/.test(accion)){if(!MCP)return'Calendario no conectado';try{const r=await MCP.callTool('Google Calendar',accion.slice(5),a);return JSON.stringify(r&&r.payload||r)}catch(e){return'Error: '+(e&&e.message||e)}}
      return run(accion,a)},
    registrar:async({tipo,cantidad})=>{const n=Number(cantidad)||0,t=String(tipo||'').toLowerCase();
      if(/agua/.test(t))return run('registrar_agua',{vasos:n||1});if(/paso/.test(t))return run('registrar_pasos',{pasos:n});
      if(/medit/.test(t))return run('registrar_meditacion',{minutos:n});if(/sue/.test(t))return run('registrar_sueno',{horas:n});
      if(/animo|ánimo/.test(t))return run('registrar_animo',{animo:n});if(/peso/.test(t))return run('registrar_peso',{kg:n});
      if(/pagin|lect/.test(t))return run('registrar_paginas',{paginas:n});return'Tipo no reconocido: use planner'},
    marcar_hecho:async({que})=>run('marcar_habito',{nombre:String(que||''),hecho:true}),
    estado_hoy:async()=>{const k=today(),d=day(k);return JSON.stringify({fecha:k,agua:d.water+'/'+S.set.water,pasos:d.steps,sueno_h:sleepH(d),meditacion_min:d.med,
      ejercicio_min:exMin(d),kcal:kcal(d),animo:d.mood,habitos:S.set.habits.map(h=>({h:h.n,hecho:!!d.hab[h.id]})),agenda:itemsFor(k).map(x=>({t:x.t,hora:x.time,hecho:!!x.done})),
      top3:(d.top||[]).map(x=>x.t+(x.done?' ✓':'')),lista:S.list.items.filter(x=>!x.done).map(x=>x.t).slice(0,15)})}};
  const log=(r,t)=>{if(!t)return;S.chat.items.push({r,t:String(t)});if(S.chat.items.length>200)S.chat.items.splice(0,S.chat.items.length-200);drawLog();save('chat')};
  async function start(first){if(C){if(first)C.sendUserMessage(first);return}if(starting){if(first)queued.push(first);return starting}
    if(first)queued.push(first);
    CONV.on=false;CONV.stand=false;clearTimeout(CONV.idle);clearTimeout(CONV.timer);try{stopSpeak()}catch(e){}
    try{if(DICT&&DICT.active&&DICT.active())await DICT.stop()}catch(e){}
    setMars('think');hint('CONECTANDO CON MARS…');
    starting=(async()=>{try{const s=await navigator.mediaDevices.getUserMedia({audio:true});s.getTracks().forEach(t=>t.stop());
        const m=await import(LIB);
        C=await m.Conversation.startSession({agentId:AG,connectionType:'websocket',clientTools:T,
          onConnect:()=>{setMars('listen');setTimeout(()=>{try{const mem=JSON.stringify(S.set.mem||[]).slice(0,3000);C&&C.sendContextualUpdate('MEMORIA del Señor: '+mem+' | Hoy es '+today()+'. Está en el ordenador: tienes la herramienta planner.')}catch(e){}},200);hint('HABLE CON MARS · TOQUE EL NÚCLEO PARA TERMINAR');const q=queued.splice(0);setTimeout(()=>q.forEach(x=>C&&C.sendUserMessage(x)),400)},
          onDisconnect:()=>{C=null;setMars('idle');hint('TOQUE EL NÚCLEO O DIGA «HOLA, MARS»');setTimeout(()=>{try{armStandby()}catch(e){}},800)},
          onError:e=>{console.error(e);hint('SIN CONEXIÓN CON MARS · TOQUE PARA REINTENTAR')},
          onModeChange:({mode})=>{if(C)setMars(mode==='speaking'?'speak':'listen')},
          onMessage:({source,message})=>log(source==='user'?'u':'a',message)})}
      catch(e){console.error(e);C=null;setMars('idle');hint(e&&e.name==='NotAllowedError'?'PERMITA EL MICRÓFONO PARA HABLAR CON MARS':'NO SE HA PODIDO CONECTAR · TOQUE PARA REINTENTAR')}
      finally{starting=null}})();return starting}
  async function end(){const c=C;C=null;try{c&&await c.endSession()}catch(e){}setMars('idle');hint('TOQUE EL NÚCLEO O DIGA «HOLA, MARS»')}
  window.MARSVOZ={start,end,active:()=>!!C,tools:()=>tools0([]),S:()=>S,T};
  openTalk=()=>{C||starting?end():start()};
  startConv=()=>start();
  wakeUp=cmd=>start(cmd||'');
  const _play=playVO;playVO=k=>{if(C||starting)return;return _play&&_play(k)};
  const _ask=ask;
  ask=(txt,voice)=>{txt=String(txt||'').trim();if(!txt)return;
    if(/^(hola\s+)?(mars\s+)?(buenos dias|buen dia)(\s+(mars|senor))?$/.test(noAcc(txt).toLowerCase().replace(/[^a-z\s]/g,' ').replace(/\s+/g,' ').trim()))return _ask(txt,voice);
    try{SAY().value=''}catch(e){}if(!C)log('u',txt);start(txt)};
  setTimeout(()=>{try{hint('TOQUE EL NÚCLEO O DIGA «HOLA, MARS»')}catch(e){}},1500);
})();
