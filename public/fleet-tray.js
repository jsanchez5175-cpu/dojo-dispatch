/* Fleet tray + shelf v2 (Nov 15, 2026).
   TRAY: gathers the floating doors (Legend, card, bell, 3D room, Audiobook) behind one round button.
   SHELF: one shared sheet in every app: Shop (printed goods, "coming soon" until a product has a url),
   Follow (YouTube, socials, website) and the sister apps.
   The lists live in ONE place: https://aethel-pantheon.netlify.app/shelf.json  (edit that file, deploy the Pantheon,
   and every app picks it up). A copy is built in below so the shelf also works offline.
   Nothing about the reader is sent anywhere: the only request is a plain download of that public file.
   Optional before this file: window.FLEET_TRAY={color,border,bg,side:'left'|'right',top:px | bottom:px,title:'Shop & Links',collect:false,app:'celtic',art:'art/x.jpg'} */
(function(){
 if(window.__fleetShelf) return; window.__fleetShelf=2;
 var O=window.FLEET_TRAY||{}, C=O.color||'#d4af37', BD=O.border||'rgba(212,175,55,.45)', BG=O.bg||'rgba(10,8,12,.97)', SIDE=O.side==='left'?'left':'right', BOT=(typeof O.bottom==='number'), OFF=BOT?O.bottom:((typeof O.top==='number')?O.top:10), EDGE=BOT?'bottom':'top', INSET=BOT?'env(safe-area-inset-bottom)':'env(safe-area-inset-top)';
 var DATA_URL='https://aethel-pantheon.netlify.app/shelf.json', LS='fleet_shelf_data', LST='fleet_shelf_at', SEEN='fleet_shelf_seen';
 var DEF={"v": 9, "follow": [{"k": "youtube", "n": "YouTube", "s": "Ouroboros", "url": "https://www.youtube.com/channel/UCjUDKE_5W-tHFPLXe65Gzdg"}, {"k": "tiktok", "n": "TikTok", "s": "@enkiurmah", "url": "https://www.tiktok.com/@enkiurmah"}, {"k": "x", "n": "X", "s": "@AethelAPPS", "url": "https://x.com/AethelAPPS"}, {"k": "bluesky", "n": "Bluesky", "s": "enkiurmah.bsky.social", "url": "https://bsky.app/profile/enkiurmah.bsky.social"}, {"k": "pinterest", "n": "Pinterest", "s": "@aethelapps", "url": "https://www.pinterest.com/aethelapps"}, {"k": "hub", "n": "All our links", "s": "Apps, videos and games in one place", "url": "https://ouroboros-hub.netlify.app"}, {"k": "web", "n": "Website", "s": "The Pantheon: every app in one place", "url": "https://aethel-pantheon.netlify.app"}], "apps": [{"k": "aethel", "h": "aethel-app.netlify.app", "n": "Aethel", "l": "Metaphysical practice"}, {"k": "veil", "h": "veil-bureau.netlify.app", "n": "Veil", "l": "Paranormal investigator"}, {"k": "shem", "h": "shem-hearth.netlify.app", "n": "Shem", "l": "The Celestial Hearth"}, {"k": "redacted", "h": "vault-seven.netlify.app", "n": "REDACTED", "l": "Vault Seven dossiers"}, {"k": "celtic", "h": "celtic-heart.netlify.app", "n": "Celtic Hearth", "l": "Ogham, the Wheel, the Otherworld"}, {"k": "valhalla", "h": "valhalla-app.netlify.app", "n": "Valhalla", "l": "Runes and the nine realms"}, {"k": "rostau", "e": 1, "h": "rostau-app.netlify.app", "n": "Rostau", "l": "The Egyptian mysteries"}, {"k": "daemon", "e": 1, "h": "daemon-terminal.netlify.app", "n": "DÆMON", "l": "The terminal"}, {"k": "attune", "h": "attune-sound.netlify.app", "n": "Attune", "l": "Sound and tone"}, {"k": "mint", "h": "fascinating-concha-88bc76.netlify.app", "n": "Mint", "l": "Your collection, valued"}, {"k": "mirror", "e": 1, "h": "soulmirror-app.netlify.app", "n": "The Soul Mirror", "l": "Hermetic training"}, {"k": "blackstar", "e": 1, "h": "blackstar-app.netlify.app", "n": "The Black Star", "l": "The star lore"}, {"k": "sumer", "e": 1, "h": "sumerian-app.netlify.app", "n": "Sumer", "l": "The first cities"}, {"k": "fifthsun", "e": 1, "h": "fifthsun.netlify.app", "n": "The Fifth Sun", "l": "Mesoamerica"}, {"k": "nommo", "e": 1, "h": "nommo-app.netlify.app", "n": "Nommo", "l": "The ones who came from water"}, {"k": "greenwomb", "e": 1, "h": "greenwomb-app.netlify.app", "n": "The Green Womb", "l": "Twelve beads, twelve stories"}, {"k": "delphi", "e": 1, "h": "delphi-hearth.netlify.app", "n": "Delphi", "l": "The Olympus Hearth"}, {"k": "lotus", "e": 1, "h": "lotus-hearth.netlify.app", "n": "The Lotus Hearth", "l": "The lore of India"}, {"k": "jade", "e": 1, "h": "jade-hearth.netlify.app", "n": "The Jade Hearth", "l": "The lore of China"}, {"k": "torii", "e": 1, "h": "torii-app.netlify.app", "n": "The Torii Hearth", "l": "The lore of Japan"}, {"k": "babayaga", "e": 1, "h": "babayaga-hut.netlify.app", "n": "Baba Yaga's Hut", "l": "Slavic lore"}, {"k": "dreamcatcher", "e": 1, "h": "dreamcatcher-hearth.netlify.app", "n": "Dreamcatcher", "l": "The Native Hearth"}, {"k": "crossroads", "e": 1, "h": "crossroads-hearth.netlify.app", "n": "The Crossroads Hearth", "l": "Vodou and the Atlantic crossing"}, {"k": "apu", "e": 1, "h": "apu-hearth.netlify.app", "n": "Apu", "l": "The Andean Hearth"}, {"k": "wayfinder", "e": 1, "h": "wayfinder-hearth.netlify.app", "n": "Wayfinder", "l": "The Ocean Hearth"}, {"k": "simurgh", "e": 1, "h": "simurgh-hearth.netlify.app", "n": "Simurgh", "l": "The Persian Hearth"}, {"k": "lararium", "e": 1, "h": "lararium-hearth.netlify.app", "n": "Lararium", "l": "The Roman Hearth"}, {"k": "sampo", "e": 1, "h": "sampo-hearth.netlify.app", "n": "Sampo", "l": "The Northern Hearth"}, {"k": "luminary", "e": 1, "h": "luminary-sky.netlify.app", "n": "Luminary", "l": "Money, private and offline"}, {"k": "bon", "h": "bon-appetit-app.netlify.app", "n": "Bon Appétit", "l": "Cook, move, live long"}, {"k": "sf6", "h": "dojo-dispatch.vercel.app", "n": "SF6 Coach", "l": "Your corner between rounds"}, {"k": "pantheon", "h": "aethel-pantheon.netlify.app", "n": "The Pantheon", "l": "The whole fleet"}], "shop": {"default": [{"t": "book", "n": "The Night Book", "s": "Printed edition"}, {"t": "calendar", "n": "2027 Wall Calendar", "s": "Twelve plates from the app"}, {"t": "print", "n": "Art prints", "s": "The plates, framed"}, {"t": "journal", "n": "Practice journal", "s": "Lined, with the app’s art"}], "by": {"mint": [{"t": "journal", "n": "Collector’s logbook", "s": "Record every piece"}, {"t": "calendar", "n": "2027 Wall Calendar", "s": "Twelve plates"}, {"t": "print", "n": "Art prints", "s": "Framed"}], "luminary": [{"t": "journal", "n": "Budget planner", "s": "A year on paper"}, {"t": "calendar", "n": "2027 Wall Calendar", "s": "Twelve plates"}, {"t": "print", "n": "Art prints", "s": "Framed"}], "attune": [{"t": "journal", "n": "Listening journal", "s": "Sessions and notes"}, {"t": "calendar", "n": "2027 Wall Calendar", "s": "Twelve plates"}, {"t": "print", "n": "Art prints", "s": "Framed"}], "shem": [{"t": "book", "n": "The Night Book", "s": "Printed edition"}, {"t": "calendar", "n": "2027 Wall Calendar", "s": "Twelve plates from the app"}, {"t": "deck", "n": "The angel deck", "s": "Printed cards"}, {"t": "print", "n": "Art prints", "s": "The plates, framed"}], "valhalla": [{"t": "book", "n": "The Night Book", "s": "Printed edition"}, {"t": "calendar", "n": "2027 Wall Calendar", "s": "Twelve plates from the app"}, {"t": "deck", "n": "Rune cards", "s": "Printed deck"}, {"t": "print", "n": "Art prints", "s": "The plates, framed"}], "celtic": [{"t": "book", "n": "The Night Book", "s": "Printed edition"}, {"t": "calendar", "n": "The Wheel 2027", "s": "Festivals and moons, on the wall"}, {"t": "deck", "n": "Ogham cards", "s": "Printed deck"}, {"t": "print", "n": "Art prints", "s": "The plates, framed"}], "pantheon": [{"t": "book", "n": "The Night Books", "s": "Printed editions"}, {"t": "calendar", "n": "2027 Fleet Calendar", "s": "A plate from every app"}, {"t": "print", "n": "Art prints", "s": "Framed"}], "bon": [{"t": "book", "n": "The Long Game", "s": "The yearly annual, in print"}, {"t": "book", "n": "The house cookbook", "s": "Ten dinners, one step at a time"}, {"t": "calendar", "n": "Twelve months", "s": "The challenge, on the wall"}, {"t": "journal", "n": "Kitchen journal", "s": "What you cooked, and who came"}], "sf6": [{"t": "book", "n": "Quarter Circle", "s": "The yearly annual, in print"}, {"t": "print", "n": "Arcade posters", "s": "Our own art, on real paper"}, {"t": "journal", "n": "Match notebook", "s": "Who beat you, and how"}]}}};
 var T={en:{shelf:'The Shelf',shop:'Shop',soon:'Coming soon',order:'Order',shopNote:'Printed editions made from this app. They are on the way.',follow:'Follow',more:'More from Aethel Apps',moreS:'Our apps',open:'Open',early:'Early release',worlds:'3D worlds',worldsN:'Places you can walk into.',earlyH:'Early release',earlyN:'New worlds we are still building. The doors are already open, so walk in and look around.',row:'Shop · Follow · More apps',close:'Close',night:'Good Night',nightS:'A living picture, music, and something read to you'},
        es:{shelf:'El Estante',shop:'Tienda',soon:'Próximamente',order:'Pedir',shopNote:'Ediciones impresas hechas a partir de esta app. Ya vienen en camino.',follow:'Síguenos',more:'Más de Aethel Apps',moreS:'Nuestras apps',open:'Abrir',early:'Acceso anticipado',worlds:'Mundos 3D',worldsN:'Lugares donde puedes entrar.',earlyH:'Acceso anticipado',earlyN:'Mundos nuevos que seguimos construyendo. Las puertas ya están abiertas, entra y mira.',row:'Tienda · Síguenos · Más apps',close:'Cerrar',night:'Buenas noches',nightS:'Una imagen viva, música y una lectura'}};
 function lang(){ try{ if(/^es/i.test(document.documentElement.lang||'')) return 'es'; for(var i=0;i<localStorage.length;i++){ var k=localStorage.key(i); if(/lang$/i.test(k)&&/^es/i.test(localStorage.getItem(k)||'')) return 'es'; } }catch(e){} return 'en'; }
 function t(k){ if(k==='shelf'&&O.title) return O.title; return (T[lang()]||T.en)[k]||T.en[k]; }
 function okUrl(u){ return typeof u==='string'&&/^https:\/\/[a-z0-9.-]+\.[a-z]{2,}(\/|$)/i.test(u); }
 function str(x,n){ return (typeof x==='string')?x.slice(0,n||80):''; }
 function valid(d){ return d&&typeof d==='object'&&Array.isArray(d.follow)&&Array.isArray(d.apps)&&d.shop&&Array.isArray(d.shop['default']); }
 function data(){ try{ var d=JSON.parse(localStorage.getItem(LS)||'null'); if(valid(d)&&(d.v||0)>=DEF.v) return d; }catch(e){} return DEF; }
 function refresh(done){ try{
   var at=+localStorage.getItem(LST)||0; if(Date.now()-at<12*3600*1000) return;
   localStorage.setItem(LST,String(Date.now()));
   var ac=('AbortController' in window)?new AbortController():null; if(ac) setTimeout(function(){ try{ac.abort();}catch(e){} },6000);
   fetch(DATA_URL+'?d='+Math.floor(Date.now()/864e5),{cache:'no-store',credentials:'omit',signal:ac?ac.signal:undefined}).then(function(r){ return r.ok?r.json():null; }).then(function(d){ if(valid(d)){ localStorage.setItem(LS,JSON.stringify(d)); if(done) done(); } }).catch(function(){});
 }catch(e){} }
 function me(d){ var k=O.app||''; if(!k){ var h=location.hostname; for(var i=0;i<d.apps.length;i++) if(d.apps[i].h===h) k=d.apps[i].k; } return k; }
 function el(tag,css,txt){ var e=document.createElement(tag); if(css) e.style.cssText=css; if(txt!=null) e.textContent=txt; return e; }

 /* the app's own art, for the product pictures */
 var ART=null, ARTQ=[];
 function art(cb){ if(ART!==null) return cb(ART); ARTQ.push(cb); if(ARTQ.length>1) return;
  var list=(O.art?[O.art]:[]).concat(['art/hero-loop.jpg','art/hero-nave.jpg','art/hero-hall.jpg','art/hero-ziggurat.jpg','art/caves.jpg','icon-512.png']), i=0;
  (function next(){ if(i>=list.length){ ART=''; return flush(); } var im=new Image(), u=list[i++]; im.onload=function(){ ART=u; flush(); }; im.onerror=next; im.src=u; })();
  function flush(){ ARTQ.forEach(function(f){ try{f(ART);}catch(e){} }); ARTQ=[]; } }
 function bg(u){ return u?('background:#1a1620 url("'+u+'") center/cover no-repeat;'):'background:linear-gradient(160deg,#2a2233,#0e0c12);'; }
 function mock(type,u,title){ var w=el('div','position:relative;width:100%;height:150px;display:flex;align-items:center;justify-content:center;');
  var sh='box-shadow:0 10px 22px rgba(0,0,0,.6);';
  if(type==='book'){ var b=el('div','position:relative;width:96px;height:136px;border-radius:2px 5px 5px 2px;overflow:hidden;transform:perspective(500px) rotateY(-16deg);'+sh+bg(u));
    b.appendChild(el('div','position:absolute;left:0;top:0;bottom:0;width:9px;background:linear-gradient(90deg,rgba(0,0,0,.65),rgba(255,255,255,.12) 60%,rgba(0,0,0,.25))'));
    b.appendChild(el('div','position:absolute;left:0;right:0;bottom:0;padding:22px 8px 9px 14px;background:linear-gradient(transparent,rgba(0,0,0,.85));color:#f3e6c4;font:600 9.5px/1.25 Georgia,serif;letter-spacing:.08em;text-transform:uppercase;text-align:center',title));
    w.appendChild(b); }
  else if(type==='calendar'){ var c=el('div','position:relative;width:100px;height:140px;background:#f4eee0;border-radius:3px;overflow:hidden;'+sh);
    c.appendChild(el('div','height:84px;'+bg(u)));
    c.appendChild(el('div','position:absolute;left:0;right:0;top:0;height:7px;background:repeating-linear-gradient(90deg,#222 0 3px,transparent 3px 9px);opacity:.8'));
    c.appendChild(el('div','font:700 8px/1 Georgia,serif;color:#3a2f22;text-align:center;letter-spacing:.2em;margin-top:6px','2027'));
    c.appendChild(el('div','margin:5px 8px 0;height:30px;background:linear-gradient(#b9ad94 1px,transparent 1px) 0 0/100% 7.5px,linear-gradient(90deg,#b9ad94 1px,transparent 1px) 0 0/12px 100%;border-right:1px solid #b9ad94;border-bottom:1px solid #b9ad94'));
    w.appendChild(c); }
  else if(type==='print'){ var f=el('div','width:104px;height:136px;padding:6px;background:linear-gradient(135deg,#3b2a1a,#1c130b);border-radius:2px;box-sizing:border-box;'+sh);
    var m=el('div','width:100%;height:100%;padding:9px;background:#efe8d8;box-sizing:border-box'); m.appendChild(el('div','width:100%;height:100%;'+bg(u))); f.appendChild(m); w.appendChild(f); }
  else if(type==='deck'){ [-13,0,13].forEach(function(r,i){ w.appendChild(el('div','position:absolute;width:72px;height:112px;border-radius:7px;border:3px solid #efe8d8;box-sizing:border-box;transform:translateX('+(r*2.2)+'px) rotate('+r+'deg);transform-origin:50% 100%;z-index:'+(i===1?2:1)+';'+sh+bg(u))); }); }
  else { var j=el('div','position:relative;width:94px;height:134px;border-radius:3px 7px 7px 3px;background:linear-gradient(160deg,#2b2233,#141018);border:1px solid rgba(212,175,55,.35);box-sizing:border-box;'+sh);
    j.appendChild(el('div','position:absolute;left:50%;top:34px;width:48px;height:48px;margin-left:-24px;border-radius:50%;border:1px solid rgba(212,175,55,.6);'+bg(u)));
    j.appendChild(el('div','position:absolute;right:11px;top:0;bottom:0;width:4px;background:rgba(0,0,0,.55)'));
    j.appendChild(el('div','position:absolute;left:8px;right:18px;bottom:16px;color:#d9c48e;font:600 8px/1.3 Georgia,serif;letter-spacing:.14em;text-transform:uppercase;text-align:center',title));
    w.appendChild(j); }
  return w; }

 var sheet=null;
 function head(txt){ return el('div','margin:22px 2px 10px;font:600 12px/1 Georgia,serif;letter-spacing:.22em;text-transform:uppercase;color:'+C,txt); }
 function sec(id,h){ h.id='fs-'+id; h.style.scrollMarginTop='132px'; h.style.fontSize='17px'; h.style.letterSpacing='.12em'; h.style.marginTop='34px'; return h; }
 function render(){ if(!sheet) return; var d=data(), k=me(d), body=sheet.querySelector('[data-b]'); body.textContent='';
  var cur=null; d.apps.forEach(function(a){ if(a.k===k) cur=a; });
  /* the good-night page, at any hour (Dec 28, 2026). Only where goodnight-door.js is loaded, so an app without the page never shows it */
  if(document.querySelector('script[src*="goodnight-door"]')){ var gn=el('a','display:block;position:relative;margin:16px 0 4px;min-height:148px;border-radius:14px;overflow:hidden;border:1px solid '+BD+';text-decoration:none;background:linear-gradient(180deg,#1a2148,#0a0c1c)'); gn.href='goodnight.html';
   var gp=el('div','position:absolute;inset:0;background-size:cover;background-position:50% 35%;opacity:.62'); gn.appendChild(gp); art(function(u){ if(u) gp.style.backgroundImage='url("'+u+'")'; });
   gn.appendChild(el('div','position:absolute;inset:0;background:linear-gradient(180deg,rgba(8,10,30,.15),rgba(8,8,20,.9))'));
   var mo=el('div','position:absolute;right:18px;top:16px;width:34px;height:34px;border-radius:50%;box-shadow:inset -10px 3px 0 0 #f6e8c0;transform:rotate(-20deg);filter:drop-shadow(0 0 9px rgba(246,232,192,.7))'); gn.appendChild(mo);
   var gt=el('div','position:absolute;left:16px;right:16px;bottom:14px'); gt.appendChild(el('div','font:600 20px/1.2 Georgia,serif;color:#f6ecd6',t('night'))); gt.appendChild(el('div','font:14px/1.35 Georgia,serif;color:#cfc6b4;margin-top:3px',t('nightS'))); gn.appendChild(gt); body.appendChild(gn); }
  /* the 3D worlds of this app (Dec 30, 2026). early-shelf.js keeps the list */
  function worlds(){ var L=window.FLEET_WORLDS||[]; if(!L.length) return; body.appendChild(sec('worlds',head(t('worlds')))); body.appendChild(el('div','margin:0 2px 6px;font:16px/1.45 Georgia,serif;color:#cfc6b4',t('worldsN')));
   L.forEach(function(w){ var a=el('a','display:flex;align-items:center;justify-content:space-between;gap:12px;min-height:56px;padding:6px 2px;box-sizing:border-box;text-decoration:none;color:#f3e9d2;border-bottom:1px solid rgba(255,255,255,.12);font:20px/1.25 Georgia,serif',lang()==='es'?w.es:w.n); a.href=w.u; a.appendChild(el('span','color:'+C+';font-size:20px','›')); body.appendChild(a); }); }
  function apps(w){
  /* sister apps */
  body.appendChild(sec(w?'early':'more',head(t(w?'earlyH':'more')))); if(w) body.appendChild(el('div','margin:0 2px 12px;font:16px/1.45 Georgia,serif;color:#cfc6b4',t('earlyN')));
  var ag=el('div','display:grid;gap:'+(w?'22px 14px':'10px')+';grid-template-columns:repeat('+(w?2:3)+',1fr)'); body.appendChild(ag);
  d.apps.forEach(function(a){ if(!!a.e!==!!w||a.k===k||!a.h||!/^[a-z0-9.-]+$/.test(a.h)) return; var url=okUrl(a.play)?a.play:('https://'+a.h+'/');
   var c=el('a','display:block;text-decoration:none;text-align:center;padding:10px 4px;border-radius:12px;background:rgba(255,255,255,.03);border:1px solid rgba(255,255,255,.07)'); c.href=url; c.target='_blank'; c.rel='noopener';
   var ic=el('div','width:54px;height:54px;margin:0 auto 7px;border-radius:13px;overflow:hidden;background:#1c1822;display:flex;align-items:center;justify-content:center;color:'+C+';font:700 20px/1 Georgia,serif',str(a.n,1));
   var im=new Image(); im.alt=''; im.style.cssText='width:100%;height:100%;object-fit:cover;display:block'; im.onload=function(){ ic.textContent=''; ic.appendChild(im); }; im.src='https://'+a.h+'/icon-192.png';
   if(w){ c.style.cssText='display:block;text-decoration:none;text-align:left'; var pc=new Image(); pc.alt=''; pc.loading='lazy'; pc.style.cssText='display:block;width:100%;aspect-ratio:300/440;object-fit:cover;-webkit-mask:linear-gradient(#000 78%,transparent);mask:linear-gradient(#000 78%,transparent)'; pc.onerror=function(){ pc.onerror=function(){ pc.replaceWith(ic); }; pc.style.objectFit='contain'; pc.style.background='#0e0c14'; pc.src='https://'+a.h+'/icon-512.png'; }; pc.src='/art/early/'+(a.k==='sumer'?'sumerian':a.k)+'.webp'; c.appendChild(pc); } else c.appendChild(ic); c.appendChild(el('div','font:600 15px/1.2 Georgia,serif;color:#efe6d2',str(a.n,26))); c.appendChild(el('div','font:14px/1.25 Georgia,serif;color:#b9b0a2;margin-top:2px',str(a.l,40)));
   if(a.e) c.appendChild(el('div','margin-top:4px;color:'+C+';font:15px/1.2 Georgia,serif',t('early')));
   ag.appendChild(c); });
  }
  worlds();
  apps(1);
  /* shop */
  body.appendChild(sec('shop',head(t('shop')+', '+t('soon').toLowerCase())));
  body.appendChild(el('div','margin:0 2px 12px;font:16px/1.45 Georgia,serif;color:#cfc6b4',str(d.shop.note,200)||t('shopNote')));
  var items=(d.shop.by&&Array.isArray(d.shop.by[k]))?d.shop.by[k]:d.shop['default'];
  var grid=el('div','display:grid;grid-template-columns:1fr 1fr;gap:10px'); body.appendChild(grid);
  items.slice(0,8).forEach(function(p){ var live=okUrl(p.url);
   var card=el(live?'a':'div','display:block;text-decoration:none;padding:12px 10px 12px;border-radius:12px;background:rgba(255,255,255,.035);border:1px solid rgba(255,255,255,.09);text-align:center;box-sizing:border-box');
   if(live){ card.href=p.url; card.target='_blank'; card.rel='noopener'; }
   var holder=el('div','height:150px'); card.appendChild(holder);
   art(function(u){ holder.textContent=''; holder.appendChild(mock(str(p.t,12),okUrl(p.img)?p.img:u,str(p.cover,40)||(cur?cur.n:str(p.n,40)))); });
   card.appendChild(el('div','margin-top:8px;font:600 14px/1.25 Georgia,serif;color:#efe6d2',str(p.n,48)));
   card.appendChild(el('div','margin-top:3px;font:15px/1.3 Georgia,serif;color:#b9b0a2;min-height:16px',str(p.s,60)));
   card.appendChild(el('div','display:inline-block;margin-top:8px;padding:5px 11px;border-radius:999px;font:600 10px/1 system-ui,sans-serif;letter-spacing:.12em;text-transform:uppercase;'+(live?('background:'+C+';color:#14100a'):('border:1px solid '+BD+';color:'+C)),live?(str(p.price,14)||t('order')):t('soon')));
   grid.appendChild(card); });
  /* follow */
  var fl=d.follow.filter(function(f){ return okUrl(f.url); });
  if(fl.length){ body.appendChild(sec('follow',head(t('follow'))));
   fl.slice(0,8).forEach(function(f){ var a=el('a','display:flex;align-items:center;gap:12px;padding:13px 14px;margin-bottom:8px;border-radius:12px;background:rgba(255,255,255,.035);border:1px solid rgba(255,255,255,.09);text-decoration:none;min-height:48px;box-sizing:border-box');
    a.href=f.url; a.target='_blank'; a.rel='noopener';
    a.appendChild(el('div','flex:0 0 36px;height:36px;border-radius:50%;border:1px solid '+BD+';color:'+C+';display:flex;align-items:center;justify-content:center;font:700 14px/1 Georgia,serif',({youtube:'▶',tiktok:'♪',instagram:'◎',facebook:'f',x:'X',web:'✦',email:'@'})[f.k]||'✦'));
    var tx=el('div','flex:1;min-width:0'); tx.appendChild(el('div','font:600 15px/1.2 Georgia,serif;color:#efe6d2',str(f.n,30))); tx.appendChild(el('div','font:15px/1.3 Georgia,serif;color:#b9b0a2;margin-top:2px',str(f.s,60))); a.appendChild(tx);
    a.appendChild(el('div','color:'+C+';font-size:16px','›')); body.appendChild(a); }); }
  apps(0);
  body.appendChild(el('div','height:28px'));
 }
 function openShelf(where){ try{
  if(!sheet){ sheet=el('div','position:fixed;inset:0;z-index:2147483003;color-scheme:only light;background:#0b090e;color:#efe6d2;overflow-y:auto;-webkit-overflow-scrolling:touch;display:none'); sheet.id='fleetShelf'; sheet.setAttribute('role','dialog'); sheet.setAttribute('aria-label','The Shelf');
   var bar=el('div','position:sticky;top:0;z-index:2;display:flex;align-items:center;justify-content:space-between;padding:calc(12px + env(safe-area-inset-top)) 16px 12px;background:#0b090e;border-bottom:1px solid '+BD);
   bar.appendChild(el('div','font:600 17px/1 Georgia,serif;letter-spacing:.14em;text-transform:uppercase;color:'+C,t('shelf')));
   var x=el('button','width:44px;height:44px;border-radius:50%;background:transparent;border:1px solid '+BD+';color:'+C+';font-size:18px;line-height:1;cursor:pointer;padding:0','✕'); x.setAttribute('aria-label',t('close')); x.onclick=closeShelf; bar.appendChild(x);
   var tb=el('div','display:flex;gap:20px;overflow-x:auto;padding:0 16px;scrollbar-width:none;position:sticky;top:calc(69px + env(safe-area-inset-top));z-index:2;background:#0b090e;border-bottom:1px solid '+BD); tb.setAttribute('data-t','1'); sheet.appendChild(bar); sheet.appendChild(tb); var b=el('div','max-width:560px;margin:0 auto;padding:0 14px calc(20px + env(safe-area-inset-bottom))'); b.setAttribute('data-b','1'); sheet.appendChild(b); document.body.appendChild(sheet); }
  sheet.firstChild.firstChild.textContent=t('shelf'); render(); sheet.style.display='block'; sheet.scrollTop=0; var tb2=sheet.querySelector('[data-t]'); tb2.textContent=''; [['worlds','worlds'],['early','earlyH'],['shop','shop'],['follow','follow'],['more','moreS']].forEach(function(q){ if(!document.getElementById('fs-'+q[0])) return; var bb=el('button','flex:0 0 auto;min-height:48px;padding:0;background:none;border:0;color:#efe6d2;font:17px/1 Georgia,serif;cursor:pointer',t(q[1])); bb.onclick=function(){ document.getElementById('fs-'+q[0]).scrollIntoView({behavior:'smooth',block:'start'}); }; tb2.appendChild(bb); }); if(typeof where==='string'&&document.getElementById('fs-'+where)) setTimeout(function(){ document.getElementById('fs-'+where).scrollIntoView({block:'start'}); },30);
  try{ localStorage.setItem(SEEN,'1'); }catch(e){} var dot=document.getElementById('fleetTrayDot'); if(dot) dot.style.display='none';
  refresh(render);
 }catch(e){} }
 function closeShelf(){ if(sheet) sheet.style.display='none'; }
 window.FleetShelf={open:openShelf,close:closeShelf};

 function doors(){ return ['fleetLegend','fleetCard','fleetBell','worldDoor','fabBanner'].map(function(i){return document.getElementById(i);}).filter(function(e){return e&&(e.id!=='fabBanner'||/float/.test(e.className));}); }
 function build(){ try{
  if(document.getElementById('fleetTrayBtn')) return;
  var tray=document.createElement('div'); tray.id='fleetTray';
  tray.style.cssText='display:none;position:fixed;'+SIDE+':10px;'+EDGE+':calc('+(OFF+46)+'px + '+INSET+');z-index:95;width:min(300px,82vw);max-height:72vh;overflow-y:auto;flex-direction:column;gap:8px;padding:12px;border-radius:14px;background:'+BG+';border:1px solid '+BD+';box-shadow:0 14px 44px rgba(0,0,0,.75)';
  var row=el('button','width:100%;padding:12px 10px;border-radius:10px;background:transparent;border:1px solid '+BD+';color:'+C+';font:600 13px/1.2 Georgia,serif;letter-spacing:.06em;cursor:pointer;min-height:44px'); row.id='fleetShelfRow';
  row.onclick=function(){ tray.style.display='none'; openShelf(); }; tray.appendChild(row);
  var took=0;
  function collect(){ if(O.collect===false) return; var els=doors().filter(function(e){ return e.parentNode!==tray; }); if(!took&&els.length<2) return;
   els.forEach(function(e){ e.style.position='static'; e.style.left='auto'; e.style.right='auto'; e.style.top='auto'; e.style.bottom='auto'; e.style.width='100%'; e.style.maxWidth='none'; e.style.margin='0'; e.style.boxSizing='border-box'; e.style.boxShadow='none'; e.style.opacity='1'; e.style.transform='none'; tray.insertBefore(e,row); took++; e.addEventListener('click',function(){ tray.style.display='none'; }); }); }
  collect();
  var b=document.createElement('button'); b.id='fleetTrayBtn'; b.setAttribute('aria-label','More'); b.innerHTML='&#9776;';
  b.style.cssText='position:fixed;'+SIDE+':10px;'+EDGE+':calc('+OFF+'px + '+INSET+');z-index:96;width:40px;height:40px;border-radius:50%;background:'+BG+';border:1px solid '+BD+';color:'+C+';font-size:17px;line-height:1;cursor:pointer;box-shadow:0 6px 18px rgba(0,0,0,.6);padding:0';
  var seen=false; try{ seen=!!localStorage.getItem(SEEN); }catch(e){}
  if(!seen){ var dot=el('span','position:absolute;right:1px;top:1px;width:9px;height:9px;border-radius:50%;background:'+C+';box-shadow:0 0 0 2px '+BG.replace(/[\d.]+\)$/,'1)')); dot.id='fleetTrayDot'; b.appendChild(dot); }
  b.onclick=function(ev){ ev.stopPropagation(); collect(); if(!took){ openShelf(); return; } row.textContent=t('row'); tray.style.display=(tray.style.display==='flex')?'none':'flex'; };
  document.addEventListener('click',function(ev){ if(tray.style.display==='flex'&&!tray.contains(ev.target)&&ev.target!==b&&!b.contains(ev.target)) tray.style.display='none'; });
  document.body.appendChild(tray); document.body.appendChild(b);
 }catch(e){} }
 if(document.readyState==='complete') setTimeout(build,700); else addEventListener('load',function(){ setTimeout(build,700); });
})();
