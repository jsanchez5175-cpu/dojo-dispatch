/* ============================================================================
   FLEET AUDIOBOOK v5 — one reader for every Aethel app (Nov 13, 2026)
   v5: one audio element for the whole book (keeps playing with the screen off),
   resume to the second, back 15 seconds, reading speed, a sleep timer that fades
   out or stops at the end of the chapter, chapters marked as heard, lock-screen
   progress, and the next paragraph loaded ahead so there is no gap.
   v5.4: pictures inside a chapter. A book may give plates(name,count) returning {paragraphIndex: url};
   each shows after that paragraph, and the first one shows on a sealed chapter.
   v5.3: big buttons (the square on the player): three large controls on a black
   screen for the car or the dark; the screen stays on while it plays.
   "Our own Audible in every app": long-form chapters with art, read-along,
   recorded narration, a bookshelf, a mini player, a sleep timer, and one free
   chapter as the taste. Self-contained: it does not touch the host app's own
   codex code. The host supplies window.AUDIOBOOK (see <app>/book.js):
     app       voice-worker app key ("shem")
     book      title of the book          narrator  "Essie"
     blurb     one line under the title   taste     name of the free chapter
     premium   function -> true if the user has Premium
     wall      function that opens the app's paywall
     art       function(name) -> image url (or "")
     video     function(name) -> loop url (or "")   [optional]
     theme     {accent, ink, dim, bg, panel, line, font, body}
     launcher  {before:"#selector"} banner placed before that element,
               or omitted for a floating button
     voiceRole optional worker voice role ("night")
     Optional second book: window.NIGHTBOOK, same shape (see note below).
     chapters  {name:{t:"title", p:[paragraphs]}}
     audio     {name:N} recorded files audio/book-<slug>-NN.mp3 that exist
   Recorded files are plain app assets: playing them sends nothing anywhere.
   Without a recording, Premium falls back to the live fleet voice (cached on
   the device), then to the phone's own voice.
   ========================================================================== */
(function(){
"use strict";
var MAIN=window.AUDIOBOOK, NB=window.NIGHTBOOK;
/* An app can also carry only a Night Book (Veil keeps its own codex reader). */
if((!MAIN||!MAIN.chapters)&&NB&&NB.chapters){ MAIN=NB; NB=null; if(!MAIN.prefix)MAIN.prefix="night"; if(!MAIN.kicker)MAIN.kicker="The Night Book"; if(!MAIN.art)MAIN.art=function(){return MAIN.cover||"";}; }
if(!MAIN||!MAIN.chapters) return;
/* A second, optional book: window.NIGHTBOOK (the Night Book). It borrows the
   main book's app key, Premium check, paywall and theme unless it sets its own;
   its recordings are audio/night-<slug>-NN.mp3. */
var NIGHT=(NB&&NB.chapters)?NB:null;
if(NIGHT){["app","premium","wall","theme"].forEach(function(k){if(NIGHT[k]==null)NIGHT[k]=MAIN[k];}); if(!NIGHT.art)NIGHT.art=function(){return NIGHT.cover||"";}; if(!NIGHT.prefix)NIGHT.prefix="night"; if(!NIGHT.kicker)NIGHT.kicker="The Night Book";}
var B,CH,AUD,TASTE,K,ORDER;
var VOICE="https://fleet-voice.jsanchez5175.workers.dev/";
var T=MAIN.theme||{}, ac=T.accent||"#d9a441", ink=T.ink||"#f4ead6", dim=T.dim||"#9a8f7c", bg=T.bg||"#0d0907", panel=T.panel||"#19110c", line=T.line||"rgba(217,164,65,.28)", font=T.font||"Georgia,serif", body=T.body||"Georgia,serif";
var st={name:null,i:0,playing:false,all:false,audio:null,timer:null,sleepAt:0,sleepEnd:false,token:0,liveOk:null,open:null,at:0,blob:null,pre:null,lastSave:0};
var RATES=[1,1.15,1.3,0.85], rate=1; try{var _r=parseFloat(localStorage.getItem("ab_rate")); if(_r>=.5&&_r<=2) rate=_r;}catch(e){}
/* One element for every paragraph: Android keeps a single playing element alive with the screen off. */
var A=new Audio(); A.preload="auto"; A._tok=-1;
A.addEventListener("pause",function(){ if(A._tok===st.token&&st.playing&&!A.ended){ st.at=A.currentTime||0; st.playing=false; save(); paint(); media(); } });
A.addEventListener("play",function(){ if(A._tok===st.token&&!st.playing&&st.name){ st.playing=true; paint(); media(); } });
A.addEventListener("timeupdate",function(){ if(A._tok!==st.token||!st.playing) return; st.at=A.currentTime||0; var n=Date.now(); if(n-st.lastSave>5000){st.lastSave=n; save(); pos();} });
function use(b){ if(B===b) return; if(B) stop(); B=b; CH=b.chapters; AUD=b.audio||{}; TASTE=b.taste; K="ab_"+b.app+(b===MAIN?"":"_night"); ORDER=[TASTE].concat(Object.keys(CH).filter(function(n){return n!==TASTE;})); if(window.FAB) window.FAB.order=ORDER; }
use(MAIN);
function slug(n){var s=n.toLowerCase(); try{s=s.normalize("NFD").replace(/[\u0300-\u036f]/g,"");}catch(e){} return s.replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");}
function prem(){try{return !!B.premium();}catch(e){return false;}}
function ok(n){return n===TASTE||prem();}
function wall(){try{pause();}catch(e){} ["fabRead","fabShelf"].forEach(function(id){var e=document.getElementById(id); if(e) e.style.display="none";}); st.open=null; try{B.wall();}catch(e){}}
function $(id){return document.getElementById(id);}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c];});}
function save(){ if(!st.name) return; try{localStorage.setItem(K,JSON.stringify({n:st.name,i:st.i,t:Math.floor(st.at||0)}));}catch(e){}}
function heard(){try{return JSON.parse(localStorage.getItem(K+"_done")||"{}")||{};}catch(e){return {};}}
function markHeard(n){try{var d=heard(); if(!d[n]){d[n]=1; localStorage.setItem(K+"_done",JSON.stringify(d));}}catch(e){}}
function saved(){try{return JSON.parse(localStorage.getItem(K)||"null");}catch(e){return null;}}
function mins(n){return Math.max(1,Math.round(CH[n].p.join(" ").split(/\s+/).length/150));}
function art(n){try{return (B.art&&B.art(n))||"";}catch(e){return "";}}
function vid(n){try{return (B.video&&B.video(n))||"";}catch(e){return "";}}
function pad(n){return (n<10?"0":"")+n;}
function hash(t){var h=2166136261;for(var i=0;i<t.length;i++){h^=t.charCodeAt(i);h=Math.imul(h,16777619);}return (h>>>0).toString(16);}

var css=document.createElement("style");
css.textContent=
".fab-btn{background:"+ac+";color:"+bg+";border:none;border-radius:22px;padding:10px 18px;font-family:"+font+";font-size:12px;letter-spacing:.12em;cursor:pointer;text-transform:uppercase}"+
".fab-btn.g{background:transparent;color:"+ac+";border:1px solid "+ac+"}"+
"#fabBanner,#fabBanner2{display:flex;align-items:center;gap:12px;margin:12px 0;padding:13px 14px;border:1px solid "+line+";border-radius:12px;background:"+panel+";cursor:pointer}"+
"#fabBanner2.float{bottom:190px !important}#fabBanner.float,#fabBanner2.float{position:fixed;right:12px;bottom:140px;z-index:40;margin:0;padding:9px 13px;box-shadow:0 6px 22px rgba(0,0,0,.55)}"+
"#fabBanner b,#fabBanner2 b{font-family:"+font+";font-size:15px;letter-spacing:.05em;color:"+ink+";display:block}"+
"#fabBanner span,#fabBanner2 span{font-size:11px;color:"+dim+";letter-spacing:.04em}"+
"#fabShelf,#fabRead{position:fixed;inset:0;z-index:9990;background:"+bg+";display:none;overflow:auto;-webkit-overflow-scrolling:touch;padding:18px 16px 120px;color:"+ink+"}"+
"#fabRead{z-index:9991}"+
".fab-in{max-width:560px;margin:0 auto}"+
".fab-k{font-size:10px;letter-spacing:.2em;color:"+dim+";text-transform:uppercase}"+
".fab-h{font-family:"+font+";font-size:22px;color:"+ink+";margin:8px 0 6px;letter-spacing:.03em}"+
".fab-row{display:flex;gap:12px;align-items:center;padding:10px;margin:0 0 9px;border:1px solid "+line+";border-radius:10px;background:"+panel+";cursor:pointer}"+
".fab-row.cur{border-color:"+ac+"}"+
".fab-th{width:48px;height:64px;border-radius:5px;background:#000 center/cover no-repeat;flex:0 0 48px}"+
".fab-row b{font-family:"+font+";font-size:14.5px;color:"+ink+";display:block}"+
".fab-row span{font-size:11px;color:"+dim+"}"+
".fab-tag{margin-left:auto;font-size:9px;letter-spacing:.16em;padding:2px 7px;border-radius:3px;border:1px solid "+ac+";color:"+ac+";white-space:nowrap}"+
".fab-tag.lk{border-color:"+dim+";color:"+dim+"}"+
".fab-art{position:relative;width:100%;aspect-ratio:4/5;max-height:56vh;border-radius:12px;overflow:hidden;background:#000 center/cover no-repeat;margin:12px 0 14px;border:1px solid "+line+"}"+
".fab-art video{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}"+
"#fabRead p.fp{font-family:"+body+";font-size:16px;line-height:1.78;margin:0 0 14px;color:"+ink+";opacity:.9;border-left:2px solid transparent;padding-left:11px;margin-left:-13px;transition:border-color .3s,opacity .3s}"+
"#fabRead p.fp.on{border-left-color:"+ac+";opacity:1}"+
"#fabRead p.fp.fade{opacity:.3;filter:blur(2.5px);user-select:none}"+
"#fabBar{position:fixed;left:10px;right:10px;bottom:76px;z-index:9995;display:none;align-items:center;gap:4px;padding:8px 10px;border-radius:14px;background:"+panel+";border:1px solid "+ac+";box-shadow:0 8px 28px rgba(0,0,0,.6);max-width:540px;margin:0 auto}"+
"#fabBar .t{flex:1;min-width:0;font-size:11px;color:"+ink+";white-space:nowrap;overflow:hidden;text-overflow:ellipsis}"+
"#fabBar button{background:none;border:none;color:"+ac+";font-size:17px;cursor:pointer;padding:4px 5px;min-width:30px;min-height:34px}"+
"#fabBar button.sm{font-size:11px}"+
".fab-plate{display:block;width:100%;border-radius:10px;margin:4px 0 18px}"+
"#fabBig{position:fixed;inset:0;z-index:9999;background:#000;display:none;flex-direction:column;align-items:center;justify-content:center;gap:5vh;padding:24px;text-align:center;font-family:"+font+"}"+
"#fabBig .bt{font-size:20px;color:"+ink+";max-width:90%;line-height:1.35}"+
"#fabBig .bs{font-size:13px;color:"+dim+";letter-spacing:.12em}"+
"#fabBig .row{display:flex;gap:6vw;align-items:center;justify-content:center;width:100%}"+
"#fabBig button{background:none;border:2px solid "+ac+";color:"+ac+";border-radius:50%;width:24vw;height:24vw;max-width:150px;max-height:150px;font-size:34px;cursor:pointer;flex:none;padding:0}"+
"#fabBig button.pp{width:34vw;height:34vw;max-width:210px;max-height:210px;font-size:52px;background:"+ac+";color:#000}"+
"#fabBig button.x{border:none;border-radius:10px;width:auto;height:auto;font-size:14px;letter-spacing:.14em;color:"+dim+";padding:14px 22px;white-space:nowrap}";
document.head.appendChild(css);

/* ---------- reader ---------- */
function read(n){
  var c=CH[n]; if(!c) return; st.open=n;
  var el=$("fabRead"), o=ok(n), k=ORDER.indexOf(n)+1, a=art(n), v=o?vid(n):"";
  var h='<div class="fab-in"><div style="display:flex;justify-content:space-between;align-items:center"><button class="fab-btn g" id="fabBack">← Chapters</button><div class="fab-k">'+(B.prefix==="night"?'Story ':'Chapter ')+k+' of '+ORDER.length+'</div></div>'+
    (a||v?'<div class="fab-art" style="background-image:url('+a+')">'+(v?'<video src="'+v+'" poster="'+a+'" autoplay muted loop playsinline onerror="this.remove()"></video>':'')+'</div>':'')+
    '<div class="fab-k" style="margin-top:6px">'+esc(B.book)+' · '+mins(n)+' min · read by '+esc(B.narrator)+(n===TASTE&&!prem()?' · free':'')+'</div><div class="fab-h">'+esc(c.t)+'</div>';
  var PL={}; try{ PL=(B.plates&&B.plates(n,c.p.length))||{}; }catch(e){ PL={}; } var PK=Object.keys(PL);
  if(o){
    h+='<div style="display:flex;gap:8px;flex-wrap:wrap;margin:8px 0 16px"><button class="fab-btn" id="fabPlay">▶ Listen</button><button class="fab-btn g" id="fabNextCh">Next chapter</button></div>';
    c.p.forEach(function(t,i){h+='<p class="fp" data-i="'+i+'">'+esc(t)+'</p>'; if(PL[i]) h+='<img class="fab-plate" src="'+PL[i]+'" alt="" loading="lazy" onerror="this.remove()">';});
  }else{
    h+='<p class="fp">'+esc(c.p[0])+'</p><p class="fp fade">'+esc((c.p[1]||"").slice(0,240))+'…</p>'+(PK.length?'<img class="fab-plate" src="'+PL[PK[0]]+'" alt="" loading="lazy" onerror="this.remove()">':'')+
      '<div style="border:1px solid '+line+';border-radius:12px;padding:16px;background:'+panel+';text-align:center"><div class="fab-k">'+(B.sealLabel?esc(B.sealLabel):'Chapter sealed · '+mins(n)+' minutes, narrated')+'</div>'+
      '<div style="font-size:13px;color:'+dim+';margin:9px 0 13px;line-height:1.6">'+esc(B.sealNote||'The first chapter is open to everyone. The rest of the book is for Premium.')+'</div>'+
      '<button class="fab-btn" id="fabUnseal">'+esc(B.sealBtn||'Unlock the book')+'</button> <button class="fab-btn g" id="fabTaste" style="margin-top:8px">Hear the free chapter</button></div>';
  }
  el.innerHTML=h+'</div>'; el.style.display="block"; el.scrollTop=0;
  $("fabBack").onclick=function(){el.style.display="none";st.open=null;shelf();};
  var b=$("fabPlay"); if(b) b.onclick=function(){ if(st.playing&&st.name===n) pause(); else {st.all=true; var sv0=saved(); if(st.name===n) play(n,st.i); else if(sv0&&sv0.n===n) play(n,sv0.i||0,sv0.t||0); else play(n,0);} };
  var nx=$("fabNextCh"); if(nx) nx.onclick=function(){var j=ORDER.indexOf(n)+1; if(j<ORDER.length) read(ORDER[j]);};
  var u=$("fabUnseal"); if(u) u.onclick=wall;
  var t=$("fabTaste"); if(t) t.onclick=function(){read(TASTE);st.all=false;play(TASTE,0);};
  [].forEach.call(el.querySelectorAll("p.fp[data-i]"),function(p){p.onclick=function(){st.all=true;play(n,+p.dataset.i);};});
  paint();
}
function paint(){
  var el=$("fabRead");
  if(el&&st.open){[].forEach.call(el.querySelectorAll("p.fp[data-i]"),function(p){p.classList.toggle("on",st.playing&&st.open===st.name&&+p.dataset.i===st.i);});
    var b=$("fabPlay"); if(b) b.textContent=(st.playing&&st.open===st.name)?"❚❚ Pause":(((st.name===st.open&&(st.i>0||st.at>1))||(function(){var v=saved();return v&&v.n===st.open&&((v.i||0)>0||(v.t||0)>1);})())?"▶ Resume":"▶ Listen");}
  var bar=$("fabBar"); if(bar){bar.style.display=st.name?"flex":"none"; if(st.name){$("fabBarT").textContent=CH[st.name].t+" · "+(st.i+1)+"/"+CH[st.name].p.length; $("fabBarP").textContent=st.playing?"❚❚":"▶"; $("fabBarS").textContent=st.sleepEnd?"☾ ch":(st.sleepAt?("☾ "+Math.max(1,Math.round((st.sleepAt-Date.now())/60000))+"m"):"☾"); $("fabBarR").textContent=(rate===1?"1":String(rate))+"×";}}
  var bg2=$("fabBig"); if(bg2&&st.big){ if(!st.name){bigMode(false);} else {$("fabBigT").textContent=CH[st.name].t; $("fabBigS").textContent=B.book.toUpperCase()+" · "+(st.i+1)+" OF "+CH[st.name].p.length; $("fabBigP").textContent=st.playing?"❚❚":"▶"; awake();} }
}
/* Big buttons: three large controls on a black screen, for the car, the kitchen or the dark. Keeps the screen on while it plays. */
function awake(){ try{ if(st.big&&st.playing){ if(!st.wl&&navigator.wakeLock) navigator.wakeLock.request("screen").then(function(w){st.wl=w; w.addEventListener("release",function(){st.wl=null;});}).catch(function(){}); } else if(st.wl){ st.wl.release(); st.wl=null; } }catch(e){} }
function bigMode(on){ st.big=!!on; var e=$("fabBig"); if(e) e.style.display=on?"flex":"none"; if(!on) awake(); paint(); }

/* ---------- playback ---------- */
async function source(name,i){
  var text=CH[name].p[i];
  if(AUD[name]&&i<AUD[name]) return {url:"audio/"+(B.prefix||"book")+"-"+slug(name)+"-"+pad(i+1)+".mp3"};
  if(prem()&&st.liveOk!==false){
    try{var key="/__voice/"+hash(text),c=await caches.open(B.app+"-voice"),r=await c.match(key);
      if(!r){var body={app:B.app,text:text}; if(B.voiceRole) body.voice=B.voiceRole;
        var res=await fetch(VOICE+"say",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(body)});
        if(res.ok&&/audio/.test(res.headers.get("content-type")||"")){st.liveOk=true;await c.put(key,res.clone());r=res;}else st.liveOk=false;}
      if(r) return {url:URL.createObjectURL(await r.blob())};
    }catch(e){st.liveOk=false;}
  }
  return {tts:text};
}
function halt(){st.token++; try{if(st.audio){st.at=A.ended?0:(A.currentTime||0); A.pause(); st.audio=null;}}catch(e){} try{speechSynthesis.cancel();}catch(e){}}
function pause(){halt();st.playing=false;save();paint();media();}
function stop(){halt();save();st.playing=false;st.name=null;st.all=false;st.at=0;clearSleep();paint();media();}
async function play(name,i){
  if(!CH[name]) return;
  if(!ok(name)){pause();wall();return;}
  var ii=Math.max(0,Math.min(i||0,CH[name].p.length-1));
  var from=(arguments.length>2&&arguments[2]>0)?arguments[2]:((st.name===name&&st.i===ii&&!st.playing&&st.at>1)?st.at:0);
  halt(); var my=st.token; st.name=name; st.i=ii; st.at=from; st.playing=true; save(); paint(); media();
  if(st.open===name){var p=document.querySelector('#fabRead p.fp[data-i="'+st.i+'"]'); if(p){try{p.scrollIntoView({block:"center",behavior:"smooth"});}catch(e){}}}
  var src=await source(name,st.i); if(my!==st.token) return;
  var next=function(){ if(my!==st.token) return;
    st.at=0;
    if(st.sleepAt&&Date.now()>=st.sleepAt){ if(st.i+1<CH[name].p.length) st.i++; pause(); clearSleep(); paint(); return; }
    if(st.i+1<CH[name].p.length){play(name,st.i+1);return;}
    markHeard(name);
    var k=ORDER.indexOf(name), nx=(k+1<ORDER.length)?ORDER[k+1]:null;
    if(st.sleepEnd){ clearSleep(); halt(); st.at=0; st.playing=false; if(nx&&ok(nx)){st.name=nx;st.i=0;} else st.i=0; save(); paint(); media(); return; }
    if(st.all&&nx){ if(ok(nx)){ if(st.open) read(nx); play(nx,0);} else {st.playing=false;st.i=0;paint();media(); if(st.open) read(nx);} return;}
    st.playing=false; st.i=0; save(); paint(); media(); };
  if(src.url){
    if(st.blob&&st.blob!==src.url){try{URL.revokeObjectURL(st.blob);}catch(e){}} st.blob=/^blob:/.test(src.url)?src.url:null;
    st.audio=A; A._tok=my; A.onended=next; A.onerror=function(){ if(my!==st.token)return; st.audio=null; tts(CH[name].p[st.i],next); };
    A.src=src.url; A.volume=1; try{A.playbackRate=rate; A.preservesPitch=true;}catch(e){}
    if(from>0){ var sk=function(){ A.removeEventListener("loadedmetadata",sk); try{ if(my===st.token&&from<(A.duration||1e9)-1) A.currentTime=from; }catch(e){} }; A.addEventListener("loadedmetadata",sk); }
    A.play().then(pos).catch(function(){ if(my===st.token){st.playing=false;paint();media();} });
    /* warm the next paragraph so there is no gap */
    var j=st.i+1; if(AUD[name]&&j<AUD[name]&&j<CH[name].p.length){ try{ st.pre=new Audio(); st.pre.preload="auto"; st.pre.src="audio/"+(B.prefix||"book")+"-"+slug(name)+"-"+pad(j+1)+".mp3"; }catch(e){} }
  } else tts(src.tts,next);
}
function tts(text,done){try{var u=new SpeechSynthesisUtterance(text);u.rate=.92*rate;var vs=speechSynthesis.getVoices();var pk=vs.find(function(v){return /en/i.test(v.lang)&&/female|woman|Samantha|Karen|Moira|Tessa|Fiona|Serena/i.test(v.name);})||vs.find(function(v){return /en-GB/i.test(v.lang);})||vs.find(function(v){return /en/i.test(v.lang);});if(pk)u.voice=pk;u.onend=done;u.onerror=done;speechSynthesis.speak(u);}catch(e){done();}}
function skip(d){ if(!st.name) return; var n=st.i+d; if(n<0) n=0; if(n>=CH[st.name].p.length){var k=ORDER.indexOf(st.name); if(k+1<ORDER.length){var nx=ORDER[k+1]; if(ok(nx)){ if(st.open) read(nx); play(nx,0);} else {pause();wall();}} return;} play(st.name,n); }
function back(){ if(!st.name) return; if(st.audio===A&&(A.currentTime||0)>3){ try{A.currentTime=Math.max(0,A.currentTime-15);}catch(e){} st.at=A.currentTime||0; pos(); return; } if(st.i>0) play(st.name,st.i-1); else play(st.name,0,0.01); }
function speed(){ var k=RATES.indexOf(rate); rate=RATES[(k+1)%RATES.length]; try{localStorage.setItem("ab_rate",String(rate));}catch(e){} try{A.playbackRate=rate;}catch(e){} paint(); pos(); }
var FADE=30000;
function clearSleep(){st.sleepAt=0; st.sleepEnd=false; if(st.timer){clearInterval(st.timer);st.timer=null;} try{A.volume=1;}catch(e){}}
/* ☾ cycles: 15, 30, 45, 60 minutes, end of this chapter, off. The last half minute fades out. */
function sleep(){
  var opts=[15,30,45,60], cur=st.sleepAt?Math.round((st.sleepAt-Date.now())/60000):0, was=st.sleepEnd, nx=was?0:(opts.find(function(o){return o>cur;})||-1);
  clearSleep();
  if(nx===-1) st.sleepEnd=true;
  else if(nx>0){ st.sleepAt=Date.now()+nx*60000;
    st.timer=setInterval(function(){ var left=st.sleepAt-Date.now();
      if(left<=0){ pause(); clearSleep(); }
      else if(left<FADE){ try{A.volume=Math.max(.04,left/FADE);}catch(e){} }
      if(left>FADE? (Math.round(left/1000)%20===0) : true) paint(); },1000); }
  paint();
}
function pos(){ try{ if(("mediaSession" in navigator)&&navigator.mediaSession.setPositionState&&st.audio===A&&isFinite(A.duration)&&A.duration>0) navigator.mediaSession.setPositionState({duration:A.duration,position:Math.min(A.currentTime||0,A.duration),playbackRate:rate}); }catch(e){} }
function media(){ if(!("mediaSession" in navigator)) return; try{
  if(!st.name){navigator.mediaSession.metadata=null;return;}
  var a=art(st.name); try{ if(a) a=new URL(a,location.href).href; }catch(e){}
  navigator.mediaSession.metadata=new MediaMetadata({title:CH[st.name].t,artist:"Read by "+B.narrator,album:B.book,artwork:a?[{src:a,sizes:"512x512",type:/\.png$/i.test(a)?"image/png":"image/jpeg"}]:[]});
  navigator.mediaSession.playbackState=st.playing?"playing":"paused";
  navigator.mediaSession.setActionHandler("play",function(){play(st.name,st.i);});
  navigator.mediaSession.setActionHandler("pause",pause);
  navigator.mediaSession.setActionHandler("nexttrack",function(){skip(1);});
  navigator.mediaSession.setActionHandler("previoustrack",function(){skip(-1);});
  try{navigator.mediaSession.setActionHandler("seekbackward",back);}catch(e){}
  try{navigator.mediaSession.setActionHandler("seekforward",function(){skip(1);});}catch(e){}
  try{navigator.mediaSession.setActionHandler("stop",pause);}catch(e){}
}catch(e){} }

/* ---------- shelf, bar, launcher ---------- */
function shelf(){
  var sh=$("fabShelf"), sv=saved(), tot=ORDER.reduce(function(a,n){return a+mins(n);},0), hd=heard(), nh=ORDER.filter(function(n){return hd[n];}).length;
  var h='<div class="fab-in"><div style="display:flex;justify-content:space-between;align-items:center"><div class="fab-k">'+esc(B.kicker||"The Audiobook")+'</div><button class="fab-btn g" id="fabShelfX">Close</button></div>'+
    '<div class="fab-h">'+esc(B.book)+'</div><div style="font-size:13px;color:'+dim+';line-height:1.6;margin-bottom:14px">'+esc(B.blurb||"")+' '+ORDER.length+' chapters · about '+tot+' minutes · read by '+esc(B.narrator)+'.'+(nh?' <span style="color:'+ac+'">'+nh+' of '+ORDER.length+' heard.</span>':'')+'</div>'+
    '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:16px"><button class="fab-btn" id="fabAll">▶ Play from the start</button>'+((sv&&CH[sv.n]&&ok(sv.n))?'<button class="fab-btn g" id="fabRes">Continue · '+esc(CH[sv.n].t)+'</button>':'')+'</div>';
  ORDER.forEach(function(n,k){var o=ok(n);
    h+='<div class="fab-row'+(st.name===n?' cur':'')+'" data-n="'+esc(n)+'"><div class="fab-th" style="background-image:url('+art(n)+')"></div><div style="min-width:0"><b>'+(k+1)+'. '+esc(CH[n].t)+'</b><span>'+esc(n)+' · '+mins(n)+' min</span></div><div class="fab-tag'+(o?'':' lk')+'">'+(hd[n]&&o?'✓ HEARD':(n===TASTE&&!prem()?'FREE':(o?'OPEN':'SEALED')))+'</div></div>';});
  if(!prem()) h+='<div style="text-align:center;margin-top:16px"><button class="fab-btn" id="fabShelfUn">Unlock every chapter</button></div>';
  sh.innerHTML=h+'</div>'; sh.style.display="block";
  $("fabShelfX").onclick=function(){sh.style.display="none";};
  $("fabAll").onclick=function(){sh.style.display="none";st.all=true;read(ORDER[0]);play(ORDER[0],0);};
  var r=$("fabRes"); if(r) r.onclick=function(){sh.style.display="none";st.all=true;read(sv.n);play(sv.n,sv.i||0,sv.t||0);};
  var u=$("fabShelfUn"); if(u) u.onclick=wall;
  [].forEach.call(sh.querySelectorAll(".fab-row"),function(el){el.onclick=function(){sh.style.display="none";read(el.dataset.n);};});
}
function init(){
  if(!ORDER.length||$("fabShelf")) return;
  ["fabShelf","fabRead"].forEach(function(id){var d=document.createElement("div");d.id=id;document.body.appendChild(d);});
  var bar=document.createElement("div"); bar.id="fabBar";
  bar.innerHTML='<button id="fabBarP" aria-label="Play or pause">▶</button><div class="t" id="fabBarT"></div><button id="fabBarB" aria-label="Back 15 seconds">↺</button><button id="fabBarN" aria-label="Next paragraph">⏭</button><button class="sm" id="fabBarR" aria-label="Reading speed">1×</button><button class="sm" id="fabBarS" aria-label="Sleep timer">☾</button><button class="sm" id="fabBarG" aria-label="Big buttons">▣</button><button id="fabBarX" aria-label="Close player">✕</button>';
  document.body.appendChild(bar);
  var big=document.createElement("div"); big.id="fabBig";
  big.innerHTML='<div class="bs" id="fabBigS"></div><div class="bt" id="fabBigT"></div><div class="row"><button id="fabBigB" aria-label="Back 15 seconds">↺</button><button class="pp" id="fabBigP" aria-label="Play or pause">▶</button><button id="fabBigN" aria-label="Next paragraph">⏭</button></div><button class="x" id="fabBigX">SMALL PLAYER</button>';
  document.body.appendChild(big);
  $("fabBarG").onclick=function(){bigMode(true);}; $("fabBigX").onclick=function(){bigMode(false);};
  $("fabBigP").onclick=function(){ if(st.playing) pause(); else if(st.name) play(st.name,st.i); };
  $("fabBigN").onclick=function(){skip(1);}; $("fabBigB").onclick=back;
  $("fabBarP").onclick=function(){ if(st.playing) pause(); else play(st.name,st.i); };
  $("fabBarN").onclick=function(){skip(1);}; $("fabBarB").onclick=back; $("fabBarR").onclick=speed; $("fabBarS").onclick=sleep; $("fabBarX").onclick=stop;
  $("fabBarT").onclick=function(){ if(st.name) read(st.name); };
  var bn=document.createElement("div"); bn.id="fabBanner"; bn.setAttribute("role","button"); bn.tabIndex=0;
  bn.innerHTML='<div style="font-size:22px;color:'+ac+'">◉</div><div><b>'+esc(MAIN.book)+'</b><span>'+(MAIN.prefix==="night"?'The night book · '+ORDER.length+' stories read by '+esc(MAIN.narrator)+' · for the dark':'The audiobook · '+ORDER.length+' chapters read by '+esc(MAIN.narrator)+(prem()?'':' · first chapter free'))+'</span></div>';
  if(MAIN.prefix==="night") bn.firstChild.textContent="☾";
  bn.onclick=function(){use(MAIN);shelf();};
  var anchor=MAIN.launcher&&MAIN.launcher.before&&document.querySelector(MAIN.launcher.before);
  if(anchor) anchor.parentNode.insertBefore(bn,anchor); else {bn.className="float"; bn.innerHTML='<div style="font-size:18px;color:'+ac+'">◉</div><div><b style="font-size:12px">'+esc(MAIN.kicker||"The Audiobook")+'</b></div>'; document.body.appendChild(bn);}
  if(NIGHT){ var b2=document.createElement("div"); b2.id="fabBanner2"; b2.setAttribute("role","button"); b2.tabIndex=0;
    var nn=Object.keys(NIGHT.chapters).length;
    b2.innerHTML='<div style="font-size:22px;color:'+ac+'">☾</div><div><b>'+esc(NIGHT.book)+'</b><span>The night book · '+nn+' stories read by '+esc(NIGHT.narrator)+' · for the dark</span></div>';
    b2.onclick=function(){use(NIGHT);shelf();};
    if(anchor) anchor.parentNode.insertBefore(b2,anchor); else {b2.className="float"; b2.innerHTML='<div style="font-size:18px;color:'+ac+'">☾</div><div><b style="font-size:12px">The Night Book</b></div>'; document.body.appendChild(b2);} }
  try{speechSynthesis.getVoices();}catch(e){}
  window.FAB={version:5.4,big:bigMode,shelf:shelf,read:read,play:play,pause:pause,stop:stop,back:back,speed:speed,sleep:sleep,heard:heard,audio:A,order:ORDER,state:st,use:use,main:function(){use(MAIN);shelf();},night:function(){ if(NIGHT){use(NIGHT);shelf();} }};
}
if(document.readyState==="loading") document.addEventListener("DOMContentLoaded",init); else init();
})();
