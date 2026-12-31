// mag.js: one reader for both magazines. Give it an issue (see long-game.js) and it lays out the pages,
// the reading mode, bookmarks, the contents list and "carry on where you stopped".
(function(){
const D=document,$=(s,r=D)=>r.querySelector(s),el=(t,c,h)=>{const e=D.createElement(t);if(c)e.className=c;if(h!=null)e.innerHTML=h;return e};
const get=(k,d)=>{try{const v=localStorage.getItem(k);return v==null?d:JSON.parse(v)}catch(e){return d}},put=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const IC={list:'<path d="M4 6h16M4 12h16M4 18h10"/>',read:'<path d="M12 6C9 4 6 4 3 5v14c3-1 6-1 9 1 3-2 6-2 9-1V5c-3-1-6-1-9 1zM12 6v14"/>',save:'<path d="M6 3h12v18l-6-5-6 5z"/>',x:'<path d="M5 5l14 14M19 5L5 19"/>',back:'<path d="M15 5l-7 7 7 7"/>',nx:'<path d="M9 5l7 7-7 7"/>'};
const ic=n=>`<svg viewBox="0 0 24 24" aria-hidden="true">${IC[n]}</svg>`;
const ART={};
// ---- one block of a story, on the page or in reading mode
function block(b,plain){
  if(b.readerOnly&&!plain)return null;
  if(typeof b==='string')return el('p','',b);
  if(b.li){const u=el('ul','st');b.li.forEach(([a,t])=>u.append(el('li','',`<b>${a}</b><span>${t}</span>`)));return u}
  if(b.steps){const o=el('ol','sp');b.steps.forEach(t=>o.append(el('li','',t)));return o}
  if(b.no){return el('div','ww',`<div><b>Not like this</b>${b.no}</div><div class="ok"><b>Like this</b>${b.ok}</div>`)}
  if(b.q)return el('blockquote','',b.q);
  if(b.box)return el('div','bx',`<b>${b.box[0]}</b>${b.box[1]}`);
  if(b.src)return el('small','',b.src);
  if(b.h)return el('h3','',b.h);
  if(b.ask){const w=el('div','ask');b.ask.forEach(([q,a])=>w.append(el('div','',`<b>${q}</b><span>${a}</span>`)));return w}
  if(b.traf){const u=el('ul','traf');b.traf.forEach(([c,h,t])=>u.append(el('li','',`<i style="background:${c}"></i><span><b>${h}</b>${t}</span>`)));return u}
  if(b.ph)return el('figure','ph'+(b.cr?' real':''),`<img src="p/${b.ph}.jpg" alt="${b.alt||''}" loading="lazy">${b.cap?`<figcaption>${b.cap}</figcaption>`:''}${b.cr?`<cite>${b.cr}</cite>`:''}`);
  if(b.coins){const n=b.coins[1],f=Math.floor(n),h=n%1?1:0;return el('div','coin',`<b>${b.coins[0]}</b><span role="img" aria-label="${n} out of 5 quarters">${'<i></i>'.repeat(f)}${h?'<i class="h"></i>':''}${'<i class="e"></i>'.repeat(5-f-h)}</span>${b.coins[2]?`<p>${b.coins[2]}</p>`:''}`)}
  if(b.tb){const t=el('table','hs');b.tb.forEach(r=>t.append(el('tr','',`<td>${r[0]}${r[2]?`<i>${r[2]}</i>`:''}</td><td>${r[1]}</td>`)));return t}
  if(b.pad)return el('div','pad',b.pad);
  if(b.tick){const w=el('div','tk');b.tick.forEach((t,i)=>{const k=b.key+i,l=el('button','',`<i></i><span>${t}</span>`);const s=()=>l.setAttribute('aria-pressed',!!get(k,0));s();l.onclick=()=>{put(k,get(k,0)?0:1);s()};w.append(l)});return w}
  if(b.demo)return demo(b.demo,plain);
  if(b.rate)return rate(b.rate);
  if(b.quiz)return quiz(b.quiz);
  if(b.html)return plain?null:el('div','',b.html);
  return null}
// ---- a move, shown: she does it, the numbers follow her body, and you can see it done wrong
let LIVE=null;const eng=()=>eng.p||(eng.p=import(new URL(CFG.eng||'./moves3d.js',D.baseURI).href));
function demo(d,plain){const w=el('div','demo');const ol=el('ol','nt');d.n.forEach(([,h,t],i)=>ol.append(el('li','',`<b>${h}</b>${t}`)));
  if(plain){w.append(ol,el('p','',`<b>The usual mistake:</b> ${d.wrong}.`));return w}
  const st=el('div','stg','<div class="ld">Getting her ready</div>'),dots=el('div','pins');d.n.forEach((x,i)=>dots.append(el('i','',i+1)));
  const r=el('div','sg'),bs=['Play',...d.st].map((t,i)=>{const b=el('button','',t);b.setAttribute('aria-pressed',i===0);b.onclick=()=>step(i);r.append(b);return b});
  const x=el('button','mis','See the mistake'),cap=el('p','cap');let S=null,wrong=0,M=null,cur=0;
  const place=()=>{if(!S||wrong)return;d.n.forEach(([j],i)=>{const[a,b]=S.spot(j);dots.children[i].style.transform=`translate(${a}px,${b}px)`})};
  const times=()=>{const k=(wrong?M.WRONG:M.MOVES)[d.m].k;let a=0;const o=k.map(q=>{const z=a;a+=q[0];return z});return k.length>2?[o[0],o[1]+(o[2]-o[1])*.98,o[2]+(a-o[2])*.5]:[o[0],o[1],o[1]+(a-o[1])*.5]};
  const step=i=>{cur=i;bs.forEach((b,j)=>b.setAttribute('aria-pressed',i===j));if(!S)return;if(i===0)S.play();else{S.pause();S.at(times()[i-1]+.001);place()}};
  const say=()=>{cap.textContent=wrong?'Not like this: '+d.wrong+'.':'Like this. Turn her with your finger.';w.classList.toggle('bad',!!wrong);x.textContent=wrong?'Show me the right way':'See the mistake'};
  x.onclick=()=>{wrong=wrong?0:1;say();if(S){S.set(d.m+(wrong?'!':''));step(cur)}};
  w.append(st,cap,r,x,ol);st.append(dots);say();
  w.wake=async()=>{if(S||w.busy)return;w.busy=1;try{M=await eng();if(LIVE&&LIVE!==w)LIVE.sleep();if(!w.isConnected||!w.want)return;const q=await M.stage(st,{glb:'art/trainer.glb',move:d.m+(wrong?'!':''),light:1.2,sky:0xffffff,ground:0x9a8a78,rough:.8,zoom:.93,tick:()=>place()});if(!w.want){q.stop();return}S=q;LIVE=w;w.classList.add('on');step(cur)}catch(e){st.firstChild.textContent='The moving picture did not load. The notes still work.'}finally{w.busy=0}};
  w.sleep=()=>{if(S){S.stop();S=null;w.classList.remove('on')}if(LIVE===w)LIVE=null};
  return w}
const RL={0:'Tap a quarter. Tap it again for half',.5:'Kicked the machine',1:'Walk past it',1.5:'Somebody else paid',2:'One credit',2.5:'One more, then home',3:'Another go',3.5:'Borrowed a dollar',4:'Broke a five',4.5:'Broke a ten',5:'Broke a twenty'};
function rate(k){const w=el('div','rate'),t=el('span'),r=el('div');t.setAttribute('aria-live','polite');const up=()=>{const v=get('mag_rate_'+k,0);[...r.children].forEach((b,i)=>{b.className=v>=i+1?'f':v===i+.5?'h':''});t.textContent=(v?v+': ':'')+RL[v]};for(let i=1;i<6;i++){const b=el('button','','<i></i>');b.setAttribute('aria-label',i+(i>1?' quarters':' quarter')+', tap again for half');b.onclick=()=>{const v=get('mag_rate_'+k,0);put('mag_rate_'+k,v===i?i-.5:v===i-.5?0:i);up()};r.append(b)}w.append(r,t);up();return w}
function quiz(z){const w=el('div','qz');let i=0,s={};const go=()=>{w.innerHTML='';if(i<z.q.length){const [q,as]=z.q[i];w.append(el('b','',q));as.forEach(([t,k])=>{const b=el('button','',t);b.onclick=()=>{s[k]=(s[k]||0)+1;i++;go()};w.append(b)})}else{const k=Object.keys(s).sort((a,b)=>s[b]-s[a])[0];w.append(el('b','',z.r[k][0]),el('p','',z.r[k][1]));const b=el('button','','Go again');b.onclick=()=>{i=0;s={};go()};w.append(b)}};go();return w}
const words=p=>{const t=el('div');p.b&&p.b.forEach(x=>{const n=block(x,1);n&&t.append(n)});return ((p.s||'')+' '+t.textContent).split(/\s+/).length};
const mins=p=>Math.max(1,Math.round(words(p)/190));
const CFG=window.MAGCFG||{};const open=p=>!p.b&&!p.locked||p.free||!CFG.member||CFG.member();
const wall=()=>{const w=el('div','wall',`<b>${CFG.wall?CFG.wall[0]:'This one is for members'}</b><p>${CFG.wall?CFG.wall[1]:''}</p>`),b=el('button','',CFG.btn||'See Premium');b.onclick=()=>CFG.pay&&CFG.pay();w.append(b);return w};
class Mag{
  constructor(I,host){this.I=I;this.k='mag_'+I.key+'_'+(I.issue||'')+'_';this.host=host;this.root=el('div','mg '+I.key);host.append(this.root);
    this.st=el('main','pgs');this.root.append(this.st);
    I.pages.forEach((p,i)=>{p.n=i;this.st.append(this.page(p))});
    const bar=el('nav','bar');bar.innerHTML=`${CFG.home?`<button data-a="home" aria-label="${CFG.homeName||'Back to the app'}">${ic('back')}</button>`:''}<button data-a="list">${ic('list')}<span>Pages</span></button><button data-a="read">${ic('read')}<span>Read</span></button><button data-a="save">${ic('save')}<span>Save</span></button><i class="pn"></i>`;
    this.root.append(bar);this.bar=bar;bar.onclick=e=>{const b=e.target.closest('button');if(b)this[b.dataset.a]()};
    this.st.addEventListener('scroll',()=>{clearTimeout(this.t);this.t=setTimeout(()=>this.mark(),90)},{passive:true});
    this.st.addEventListener('click',e=>{const g=e.target.closest('[data-go]');if(g)this.go(g.dataset.go)});
    this.i=0;this.mark(1)}
  page(p){const s=el('section','pg '+(p.c||'')+(p.lay?' l-'+p.lay:''));s.dataset.id=p.id;
    if(p.make){p.make(s,this);if(!open(p)){s.classList.add('shutp');s.append(wall())}return s}
    if(p.img&&p.lay!=='text'){const f=el('div','shot');f.dataset.bg=`p/${p.img}.jpg`;if(p.pos)f.style.backgroundPosition=p.pos;if(p.h)f.style.height=p.h;s.append(f)}
    const d=el('div','in');if(p.d)d.append(el('p','sec',p.d));d.append(el('h2','',p.t));if(p.s)d.append(el('p','big',p.s));if(open(p))(p.b||[]).forEach(x=>{const n=block(x);n&&d.append(n)});else d.append(wall());s.append(d);return s}
  home(){CFG.home()}
  cur(){return this.I.pages[this.i]}
  near(){const k=this.st.children;for(let i=Math.max(0,this.i-1);i<=Math.min(k.length-1,this.i+3);i++)k[i].querySelectorAll('[data-bg]').forEach(e=>{e.style.backgroundImage=`url(${e.dataset.bg})`;e.removeAttribute('data-bg')})}
  mark(first){const w=this.st.clientWidth||1;if(!first)this.i=Math.min(this.I.pages.length-1,Math.round(this.st.scrollLeft/w));this.near();const p=this.cur();
    $('.pn',this.bar).textContent=(this.i+1)+' / '+this.I.pages.length;const has=!!p.b;$('[data-a=read]',this.bar).disabled=!has;const sv=$('[data-a=save]',this.bar);sv.disabled=!has;const on=this.saved().includes(p.id);sv.classList.toggle('on',on);$('span',sv).textContent=on?'Saved':'Save';
    if(!first&&this.i)put(this.k+'at',p.id);this.root.querySelectorAll('.demo').forEach(w=>{const on=!this.root.hidden&&w.closest('.pg').dataset.id===p.id;w.want=on;on?w.wake():w.sleep()})}
  saved(){return get(this.k+'sv',[])}
  save(id){id=id||this.cur().id;let s=this.saved();s=s.includes(id)?s.filter(x=>x!==id):[id,...s];put(this.k+'sv',s);this.mark();return s.includes(id)}
  go(id,jump){const n=this.I.pages.findIndex(p=>p.id===id);if(n<0)return;this.st.scrollTo({left:n*this.st.clientWidth,behavior:jump||matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})}
  sheet(c,lab){const o=el('div','sheet '+c+(c==='rd'?'':' '+this.I.key));o.setAttribute('role','dialog');o.setAttribute('aria-label',lab);D.body.append(o);const back=D.activeElement;const shut=()=>{o.remove();D.removeEventListener('keydown',k);back&&back.focus&&back.focus()};const k=e=>{if(e.key==='Escape')shut()};D.addEventListener('keydown',k);o.shut=shut;return o}
  list(){const o=this.sheet('lst','Pages'),h=el('header','',`<b>${this.I.name}</b>`),x=el('button','ix',ic('x'));x.setAttribute('aria-label','Close');x.onclick=o.shut;h.append(x);o.append(h);
    const tabs=el('div','tabs'),body=el('div','bd');o.append(tabs,body);
    const row=p=>{const b=el('button','row',`${p.img?`<img src="p/${p.img}.jpg" alt="" loading="lazy" style="object-position:${p.pos||'50% 20%'}">`:`<em>${p.n+1}</em>`}<span><b>${p.lt||p.t}</b><i>${p.d||''}${p.b?` · ${mins(p)} min`:''}${CFG.member&&!CFG.member()&&p.b?(open(p)?' · free':' · members'):''}</i></span>`);b.onclick=()=>{o.shut();this.go(p.id,1)};return b};
    const rack=()=>{const g=el('div','rack');(this.I.rack||[]).forEach(r=>{const here=r.issue===this.I.issue,b=el('button',r.soon?'soon':'',`<span class="cv"${r.img?` style="background-image:url(p/${r.img}.jpg)"`:''}><em>${this.I.name}</em></span><b>${r.name}</b><i>${here?'You are reading it':r.soon||r.line||''}</i>`);if(r.soon)b.disabled=true;else b.onclick=()=>{o.shut();here?this.go(this.I.pages[0].id,1):this.I.open&&this.I.open(r.issue)};g.append(b)});body.append(g)};
    const show=t=>{[...tabs.children].forEach(b=>b.setAttribute('aria-pressed',b.dataset.t===t));body.innerHTML='';if(t==='r')return rack();const s=this.saved();const L=t==='a'?this.I.pages.filter(p=>p.t):s.map(id=>this.I.pages.find(p=>p.id===id)).filter(Boolean);if(!L.length)body.append(el('p','nil','Nothing saved yet. Tap Save on any page and it waits for you here.'));L.forEach(p=>body.append(row(p)))};
    [['a','All pages'],['s','Saved'],['r','Back issues']].forEach(([k,t])=>{const b=el('button','',t);b.dataset.t=k;b.onclick=()=>show(k);tabs.append(b)});show('a');x.focus()}
  read(id){const L=this.I.pages.filter(p=>p.b);let p=id?L.find(q=>q.id===id):this.cur();if(!p||!p.b)return;
    const o=this.sheet('rd','Reading mode'),R=get('mag_rd',{z:20,p:this.I.key==='qc'?'dk':'lt',f:'s'});
    const h=el('header'),x=el('button','ix',ic('x')),a=el('button','aa','Aa'),sv=el('button','ix sv',ic('save'));x.setAttribute('aria-label','Close');a.setAttribute('aria-label','Text size and paper');sv.setAttribute('aria-label','Save');const pr=el('div','pr','<i></i>');h.append(x,el('span','ti',''),a,sv);o.append(h,pr);
    const set=el('div','set');set.hidden=true;o.append(set);const art=el('article');o.append(art);
    const ap=()=>{o.dataset.p=R.p;o.dataset.f=R.f;o.style.setProperty('--z',R.z+'px');put('mag_rd',R);[...set.querySelectorAll('[data-v]')].forEach(b=>b.setAttribute('aria-pressed',R[b.dataset.k]===b.dataset.v))};
    set.innerHTML=`<div><button data-z="-2" aria-label="Smaller">A</button><button data-z="2" aria-label="Bigger" style="font-size:28px">A</button></div><div><button data-k="p" data-v="lt">White</button><button data-k="p" data-v="sp">Cream</button><button data-k="p" data-v="dk">Night</button></div><div><button data-k="f" data-v="s">Book letters</button><button data-k="f" data-v="n">Plain letters</button></div>`;
    set.onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.z)R.z=Math.max(16,Math.min(32,R.z+ +b.dataset.z));else R[b.dataset.k]=b.dataset.v;ap()};
    a.onclick=()=>set.hidden=!set.hidden;
    const fill=()=>{const i=L.indexOf(p),nx=L[i+1];art.innerHTML='';$('.ti',h).textContent=mins(p)+' min read';art.append(el('p','k',p.d||this.I.name),el('h1','',p.t));if(p.s)art.append(el('p','big',p.s));if(p.img)art.append(el('figure','ph',`<img src="p/${p.img}.jpg" alt="">`));if(open(p))p.b.forEach(b=>{const n=block(b,1);n&&art.append(n)});else art.append(wall());
      if(nx){const b=el('button','nx',`<i>Next</i><b>${nx.t}</b>`);b.onclick=()=>{p=nx;fill();this.go(p.id,1)};art.append(b)}
      sv.classList.toggle('on',this.saved().includes(p.id));o.scrollTop=0;pr.firstChild.style.width='0'};
    sv.onclick=()=>sv.classList.toggle('on',this.save(p.id));x.onclick=o.shut;
    o.addEventListener('scroll',()=>{pr.firstChild.style.width=Math.min(100,100*o.scrollTop/Math.max(1,o.scrollHeight-o.clientHeight))+'%'},{passive:true});
    ap();fill();x.focus()}
  resume(){const id=get(this.k+'at');const p=id&&this.I.pages.find(q=>q.id===id);if(!p||this.i)return;const b=el('button','res',`Carry on: ${p.lt||p.t||'page '+(p.n+1)}`);b.onclick=()=>{b.remove();this.go(id,1)};this.root.append(b);setTimeout(()=>b.remove(),7000)}
}
window.Mag=Mag;window.magEl=el;window.magMins=mins;
})();
