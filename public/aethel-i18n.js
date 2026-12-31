/* AETHEL — shared language engine (2026-11-08). One file for every app in the house.
   The app ships a dictionary as window.ES = { lsKey, ui:{en:es}, rx:[[regex,fn]], placeholders:{en:es}, data:fn }.
   English in the markup is the source of truth. When localStorage[lsKey]==='es' the engine walks every text node
   (now and on every repaint) and swaps whole strings it knows; unknown strings stay English. Nothing is lost by
   switching back — the page simply reloads in English. No network, no data leaves the device. */
window.AethelI18N=(function(){
  var busy=false, timer=0, ES=null;
  function key(){ var d=window.ES||ES; return (d&&d.lsKey)||'aethel_lang'; }
  function lang(){ try{ return localStorage.getItem(key())||'en'; }catch(e){ return 'en'; } }
  function setLang(l){ try{ localStorage.setItem(key(),l); }catch(e){} location.reload(); }
  function toggle(){ setLang(lang()==='es'?'en':'es'); }
  function on(){ return lang()==='es'&&!!(ES=window.ES); }
  function T(s){ if(!on()) return s; return (ES.ui&&ES.ui[s])||s; }
  /* Shared reader strings (the audiobook in every app). Used only when the app's own dictionary has no entry. Added 2026-11-14. */
  var CUI={"The Audiobook":"El audiolibro","Close":"Cerrar","▶ Play from the start":"▶ Reproducir desde el inicio","Unlock every chapter":"Desbloquear todos los capítulos",
    "✓ HEARD":"✓ ESCUCHADO","FREE":"GRATIS","OPEN":"ABIERTO","SEALED":"SELLADO","← Chapters":"← Capítulos","▶ Listen":"▶ Escuchar","▶ Resume":"▶ Continuar","❚❚ Pause":"❚❚ Pausa",
    "Next chapter":"Siguiente capítulo","Unlock the book":"Desbloquear el libro","Hear the free chapter":"Escuchar el capítulo gratis","The Night Book":"El libro de la noche","SMALL PLAYER":"REPRODUCTOR PEQUEÑO",
    "The first chapter is open to everyone. The rest of the book is for Premium.":"El primer capítulo está abierto para todos. El resto del libro es para Premium.",
    "Play or pause":"Reproducir o pausar","Back 15 seconds":"Retroceder 15 segundos","Next paragraph":"Siguiente párrafo","Reading speed":"Velocidad de lectura","Sleep timer":"Temporizador de sueño","Close player":"Cerrar el reproductor","Big buttons":"Botones grandes"};
  function own(s){ return (ES.ui&&ES.ui[s])||s; }
  var CRX=[
    [/^Continue · (.+)$/,function(m){return "Continuar · "+own(m[1]);}],
    [/^Chapter (\d+) of (\d+)$/,function(m){return "Capítulo "+m[1]+" de "+m[2];}],
    [/^Story (\d+) of (\d+)$/,function(m){return "Historia "+m[1]+" de "+m[2];}],
    [/^Chapter sealed · (\d+) minutes, narrated$/,function(m){return "Capítulo sellado · "+m[1]+" minutos, narrado";}],
    [/^(\d+) of (\d+) heard\.$/,function(m){return m[1]+" de "+m[2]+" escuchados.";}],
    [/^(.*?) ?(\d+) chapters · about (\d+) minutes · read by (.+?)\.$/,function(m){return (m[1]?own(m[1])+" ":"")+m[2]+" capítulos · unos "+m[3]+" minutos · leído por "+m[4]+".";}],
    [/^(.+) · (\d+) min · read by (.+?)( · free)?$/,function(m){return own(m[1])+" · "+m[2]+" min · leído por "+m[3]+(m[4]?" · gratis":"");}],
    [/^The audiobook · (\d+) chapters read by (.+?)( · first chapter free)?$/,function(m){return "El audiolibro · "+m[1]+" capítulos leídos por "+m[2]+(m[3]?" · primer capítulo gratis":"");}],
    [/^The night book · (\d+) stories read by (.+?) · for the dark$/,function(m){return "El libro de la noche · "+m[1]+" historias leídas por "+m[2]+" · para la oscuridad";}]
  ];
  function text(t){
    var k=t.replace(/\s+/g,' ').trim(); if(!k) return null;
    var lead=t.match(/^\s*/)[0], trail=t.match(/\s*$/)[0];
    var r=ES.ui&&ES.ui[k]; if(r!=null) return lead+r+trail;
    var rx=ES.rx||[]; for(var i=0;i<rx.length;i++){ var m=k.match(rx[i][0]); if(m){ try{ return lead+rx[i][1](m)+trail; }catch(e){} } }
    if(CUI[k]!=null) return lead+CUI[k]+trail;
    for(var j=0;j<CRX.length;j++){ var m2=k.match(CRX[j][0]); if(m2){ try{ return lead+CRX[j][1](m2)+trail; }catch(e){} } }
    return null;
  }
  function apply(root){
    if(!on()) return; root=root||document.body; busy=true;
    try{
      var w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,{acceptNode:function(n){ var p=n.parentNode; if(!p) return NodeFilter.FILTER_REJECT; var tg=p.nodeName; if(tg==='SCRIPT'||tg==='STYLE'||tg==='TEXTAREA'||tg==='INPUT'||tg==='CODE') return NodeFilter.FILTER_REJECT; if(p.closest&&p.closest('[data-noi18n],.said,.user-said')) return NodeFilter.FILTER_REJECT; return /[A-Za-z]{2,}/.test(n.nodeValue)?NodeFilter.FILTER_ACCEPT:NodeFilter.FILTER_REJECT; }});
      var nodes=[]; while(w.nextNode()) nodes.push(w.currentNode);
      nodes.forEach(function(n){ if(n.__es===n.nodeValue) return; var r=text(n.nodeValue); if(r!=null){ n.nodeValue=r; n.__es=r; } });
      var ph=ES.placeholders||{}; root.querySelectorAll('input[placeholder],textarea[placeholder]').forEach(function(el){ var r=ph[el.getAttribute('placeholder')]; if(r) el.setAttribute('placeholder',r); });
      root.querySelectorAll('[title],[aria-label]').forEach(function(el){ ['title','aria-label'].forEach(function(a){ var v=el.getAttribute(a); var r=v&&((ES.ui&&ES.ui[v])||CUI[v]); if(r) el.setAttribute(a,r); }); });
      document.documentElement.lang='es';
    }catch(e){} finally{ busy=false; }
  }
  function boot(){
    if(!on()) return;
    try{ if(typeof ES.data==='function') ES.data(); }catch(e){}
    apply(document.body);
    try{ new MutationObserver(function(){ if(busy||timer) return; timer=setTimeout(function(){ timer=0; apply(document.body); },120); }).observe(document.body,{childList:true,subtree:true,characterData:true}); }catch(e){}
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',function(){ setTimeout(boot,0); }); else setTimeout(boot,0);
  return {lang:lang,setLang:setLang,toggle:toggle,T:T,apply:apply};
})();
