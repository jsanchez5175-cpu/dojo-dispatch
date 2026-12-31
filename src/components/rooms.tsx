'use client'
import { useState, useRef, useEffect } from 'react'
import toast from 'react-hot-toast'
import { FIGHTERS } from '@/lib/fighters'
import { today as localDay } from '@/lib/dojoStore'
import { initBilling, isPro as checkProStatus, restorePro, billingLive, openPay } from '@/lib/billing'




const MU: Record<string,Record<string,[number,number]>> = {
  ryu:{luke:[42,58],juri:[45,55],ken:[50,50],cammy:[48,52],zangief:[62,38],kimberly:[51,49],chunli:[47,53],alex:[52,48]},
  luke:{ryu:[58,42],juri:[52,48],ken:[54,46],cammy:[55,45],zangief:[48,52],kimberly:[57,43],chunli:[51,49],alex:[56,44]},
  juri:{ryu:[55,45],luke:[48,52],ken:[50,50],cammy:[53,47],zangief:[40,60],kimberly:[52,48],chunli:[49,51],alex:[54,46]},
  ken:{ryu:[50,50],luke:[46,54],juri:[50,50],cammy:[51,49],zangief:[44,56],kimberly:[50,50],chunli:[48,52],alex:[52,48]},
  cammy:{ryu:[52,48],luke:[45,55],juri:[47,53],ken:[49,51],zangief:[55,45],kimberly:[50,50],chunli:[46,54],alex:[54,46]},
  zangief:{ryu:[38,62],luke:[52,48],juri:[60,40],ken:[56,44],cammy:[45,55],kimberly:[50,50],chunli:[47,53],alex:[50,50]},
  kimberly:{ryu:[49,51],luke:[43,57],juri:[48,52],ken:[50,50],cammy:[50,50],zangief:[50,50],chunli:[47,53],alex:[52,48]},
  chunli:{ryu:[53,47],luke:[49,51],juri:[51,49],ken:[52,48],cammy:[54,46],zangief:[53,47],kimberly:[53,47],alex:[55,45]},
  alex:{ryu:[48,52],luke:[44,56],juri:[46,54],ken:[48,52],cammy:[46,54],zangief:[50,50],kimberly:[48,52],chunli:[45,55]},
}

const SC: Record<string,string> = {power:'#E24B4A',speed:'#F5A623',range:'#00D4FF',defense:'#00FF88',combo:'#D4537E',drive:'#7F77DD'}

const QUIZ_DATA = [
  {q:'How many SF6 entrants did Evo Japan 2026 draw — a Guinness World Record?',opts:['2,414','5,083','7,168','10,240'],ans:2,exp:'7,168 entrants — the largest fighting-game bracket ever recorded, beating Evo 2023\'s 7,083. Yamaguchi (Mai) won it over Punk.'},
  {q:'Who won Evo 2026 in Las Vegas, and with what?',opts:['Punk · Cammy','MenaRD · Blanka','Tokido · JP','Sahara · Ed'],ans:1,exp:'MenaRD beat Shigematsu in a Blanka mirror — the first mirror grand final in SF6 Evo history — for his fourth Evo title in three years.'},
  {q:'Who is the youngest Esports World Cup champion ever?',opts:['Hinao','Craime','Yamaguchi','Blaz'],ans:1,exp:'Craime, a 15-year-old from Chile, won EWC 2026 (Ryu) over Hibiki\'s Lily, beating MenaRD and Yamaguchi on the way — $250,000.'},
  {q:'Which Year 4 fighter launched on August 3, 2026?',opts:['Arjun','Tifa Lockhart','Yasmine','Bosch'],ans:2,exp:'Yasmine — crescent karambits and Eskrima — opened Year 4 with the Season 4 balance update. Arjun followed Oct 13; Tifa and Bosch are due in 2027.'},
  {q:'Capcom Cup 12 paid its winner how much?',opts:['$250,000','$500,000','$1,000,000','$2,100,000'],ans:2,exp:'Sahara (Good 8 Squad, Ed) beat Kilzyou 5-1 for $1,000,000 — and Capcom Cup 13 keeps the million for the third straight year.'},
  {q:'In the Season 4 patch, Jamie\'s Full Moon Kick damage went from 1000 to…',opts:['800','1200','1500','2000'],ans:3,exp:'2000 — doubled, one of the headline Season 4 buffs alongside Cammy\'s OD Quick Spin Knuckle going from -2 to +3 on block.'},
  {q:'Where and when is Capcom Cup 13?',opts:['Las Vegas · Feb 2027','Ryogoku Kokugikan, Tokyo · Mar 10–14, 2027','Riyadh · Jul 2027','Paris · Mar 2027'],ans:1,exp:'The Kokugikan again — 48 players, $1M first prize, with the SFL World Championship on Mar 12 and 14.'},
  {q:'Who won EVO 2023 — the first ever SF6 EVO championship?',opts:['Punk','MenaRD','Tokido','AngryBird'],ans:3,exp:'AngryBird won EVO 2023 with Ken, becoming the first-ever SF6 EVO champion.'},
]

const PLAYER_PORTRAITS: Record<string,string> = {
  endingwalker:`<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="ewg" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#0d1a2e"/><stop offset="100%" stop-color="#1a2a44"/></linearGradient></defs><rect width="120" height="120" rx="4" fill="url(#ewg)"/><circle cx="60" cy="40" r="22" fill="#c8a882"/><rect x="28" y="58" width="64" height="44" rx="8" fill="#1a3a6a"/><rect x="14" y="62" width="18" height="32" rx="6" fill="#1a3a6a"/><rect x="88" y="62" width="18" height="32" rx="6" fill="#1a3a6a"/><rect x="32" y="59" width="56" height="7" rx="2" fill="#2a5a9a"/><circle cx="60" cy="30" r="10" fill="#c8a882"/><rect x="44" y="18" width="32" height="12" rx="3" fill="#c8a070"/><text x="60" y="113" text-anchor="middle" font-family="Arial" font-size="8" font-weight="700" fill="#00D4FF">MOUZ · GERMANY</text><circle cx="102" cy="18" r="7" fill="#00D4FF" opacity="0.5"/><circle cx="102" cy="18" r="3" fill="#00D4FF"/></svg>`,
  punk:`<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="pkg" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#1a0a0a"/><stop offset="100%" stop-color="#2a1010"/></linearGradient></defs><rect width="120" height="120" rx="4" fill="url(#pkg)"/><circle cx="60" cy="40" r="22" fill="#d4a574"/><rect x="26" y="58" width="68" height="44" rx="8" fill="#1a1a1a"/><rect x="12" y="62" width="18" height="32" rx="6" fill="#1a1a1a"/><rect x="90" y="62" width="18" height="32" rx="6" fill="#1a1a1a"/><rect x="30" y="59" width="60" height="7" rx="2" fill="#E24B4A"/><rect x="12" y="76" width="18" height="6" rx="2" fill="#d4a574"/><rect x="90" y="76" width="18" height="6" rx="2" fill="#d4a574"/><circle cx="60" cy="30" r="10" fill="#d4a574"/><rect x="40" y="18" width="40" height="12" rx="3" fill="#d4a574"/><rect x="16" y="100" width="88" height="14" rx="3" fill="#E24B4A"/><text x="60" y="111" text-anchor="middle" font-family="Arial" font-size="8" font-weight="900" fill="#fff">EVO 2024 CHAMPION</text></svg>`,
  tokido:`<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="tkg" x1="0" y1="1" x2="1" y2="0"><stop offset="0%" stop-color="#0a0a1a"/><stop offset="100%" stop-color="#1a0a2e"/></linearGradient></defs><rect width="120" height="120" rx="4" fill="url(#tkg)"/><circle cx="60" cy="40" r="22" fill="#c8a070"/><rect x="26" y="58" width="68" height="44" rx="8" fill="#111122"/><rect x="12" y="62" width="18" height="32" rx="6" fill="#111122"/><rect x="90" y="62" width="18" height="32" rx="6" fill="#111122"/><rect x="30" y="59" width="60" height="7" rx="2" fill="#6633AA"/><circle cx="60" cy="30" r="10" fill="#c8a070"/><rect x="40" y="18" width="40" height="12" rx="3" fill="#c8a070"/><circle cx="18" cy="18" r="9" fill="#9933CC" opacity="0.3"/><circle cx="102" cy="18" r="9" fill="#9933CC" opacity="0.3"/><circle cx="18" cy="18" r="4" fill="#9933CC" opacity="0.7"/><circle cx="102" cy="18" r="4" fill="#9933CC" opacity="0.7"/><text x="60" y="113" text-anchor="middle" font-family="Arial" font-size="8" font-weight="700" fill="#9933CC">REJECT · JAPAN</text></svg>`,
  menard:`<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="mng" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#0a1400"/><stop offset="100%" stop-color="#1a2800"/></linearGradient></defs><rect width="120" height="120" rx="4" fill="url(#mng)"/><circle cx="60" cy="40" r="22" fill="#8B5E3C"/><rect x="26" y="58" width="68" height="44" rx="8" fill="#1a2a00"/><rect x="12" y="62" width="18" height="32" rx="6" fill="#1a2a00"/><rect x="90" y="62" width="18" height="32" rx="6" fill="#1a2a00"/><rect x="30" y="59" width="60" height="7" rx="2" fill="#F5A623"/><circle cx="60" cy="30" r="10" fill="#8B5E3C"/><rect x="40" y="18" width="40" height="12" rx="3" fill="#8B5E3C"/><rect x="16" y="100" width="88" height="14" rx="3" fill="#F5A623"/><text x="60" y="111" text-anchor="middle" font-family="Arial" font-size="8" font-weight="900" fill="#000">EVO 2025 CHAMPION</text></svg>`,
  daigo:`<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="dgg" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#0a0a0a"/><stop offset="100%" stop-color="#1a0000"/></linearGradient></defs><rect width="120" height="120" rx="4" fill="url(#dgg)"/><rect x="0" y="0" width="120" height="4" fill="#cc2200" opacity="0.8"/><rect x="0" y="116" width="120" height="4" fill="#cc2200" opacity="0.8"/><circle cx="60" cy="40" r="22" fill="#c8a070"/><rect x="26" y="58" width="68" height="44" rx="8" fill="#0a0a0a"/><rect x="12" y="62" width="18" height="32" rx="6" fill="#0a0a0a"/><rect x="90" y="62" width="18" height="32" rx="6" fill="#0a0a0a"/><rect x="30" y="59" width="60" height="7" rx="2" fill="#cc2200"/><circle cx="60" cy="30" r="10" fill="#c8a070"/><rect x="38" y="16" width="44" height="14" rx="3" fill="#c8a070"/><path d="M5 55 Q15 45 25 55 Q15 65 5 55" fill="#cc2200" opacity="0.5"/><path d="M95 55 Q105 45 115 55 Q105 65 95 55" fill="#cc2200" opacity="0.5"/><text x="60" y="113" text-anchor="middle" font-family="Arial" font-size="8" font-weight="700" fill="#cc2200">THE BEAST · JAPAN</text></svg>`,
  justinwong:`<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="jwg" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#001a33"/><stop offset="100%" stop-color="#002a44"/></linearGradient></defs><rect width="120" height="120" rx="4" fill="url(#jwg)"/><circle cx="60" cy="40" r="22" fill="#c8a882"/><rect x="26" y="58" width="68" height="44" rx="8" fill="#001a33"/><rect x="12" y="62" width="18" height="32" rx="6" fill="#001a33"/><rect x="90" y="62" width="18" height="32" rx="6" fill="#001a33"/><rect x="30" y="59" width="60" height="7" rx="2" fill="#0066cc"/><circle cx="60" cy="30" r="10" fill="#c8a882"/><rect x="40" y="18" width="40" height="12" rx="3" fill="#c8a882"/><rect x="12" y="78" width="18" height="6" rx="2" fill="#c8a882"/><rect x="90" y="78" width="18" height="6" rx="2" fill="#c8a882"/><rect x="48" y="0" width="24" height="5" rx="2" fill="#0066cc" opacity="0.6"/><text x="60" y="113" text-anchor="middle" font-family="Arial" font-size="8" font-weight="700" fill="#0066cc">NEW YORK · 9x EVO</text></svg>`,
  angrybird:`<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="abg" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#001a0a"/><stop offset="100%" stop-color="#002a14"/></linearGradient></defs><rect width="120" height="120" rx="4" fill="url(#abg)"/><circle cx="60" cy="40" r="22" fill="#8B5E3C"/><rect x="26" y="58" width="68" height="44" rx="8" fill="#001a0a"/><rect x="12" y="62" width="18" height="32" rx="6" fill="#001a0a"/><rect x="90" y="62" width="18" height="32" rx="6" fill="#001a0a"/><rect x="30" y="59" width="60" height="7" rx="2" fill="#00aa44"/><circle cx="60" cy="30" r="10" fill="#8B5E3C"/><rect x="40" y="18" width="40" height="12" rx="3" fill="#8B5E3C"/><rect x="16" y="100" width="88" height="14" rx="3" fill="#00aa44"/><text x="60" y="111" text-anchor="middle" font-family="Arial" font-size="8" font-weight="900" fill="#fff">EVO 2023 CHAMPION</text></svg>`,
  nuckledu:`<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="ndg" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#0a1422"/><stop offset="100%" stop-color="#1a2a3a"/></linearGradient></defs><rect width="120" height="120" rx="4" fill="url(#ndg)"/><circle cx="60" cy="40" r="22" fill="#d4a574"/><rect x="26" y="58" width="68" height="44" rx="8" fill="#1a3a1a"/><rect x="12" y="62" width="18" height="32" rx="6" fill="#1a3a1a"/><rect x="90" y="62" width="18" height="32" rx="6" fill="#1a3a1a"/><rect x="30" y="59" width="60" height="7" rx="2" fill="#4a7a4a"/><circle cx="60" cy="30" r="10" fill="#d4a574"/><rect x="38" y="17" width="44" height="14" rx="3" fill="#d4a574"/><text x="60" y="113" text-anchor="middle" font-family="Arial" font-size="8" font-weight="700" fill="#4a7a4a">CAPCOM CUP 2016</text></svg>`,
  sahara:`<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="shg" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#1a1400"/><stop offset="100%" stop-color="#2a2200"/></linearGradient></defs><rect width="120" height="120" rx="4" fill="url(#shg)"/><circle cx="60" cy="40" r="22" fill="#c8a070"/><rect x="26" y="58" width="68" height="44" rx="8" fill="#1a1400"/><rect x="12" y="62" width="18" height="32" rx="6" fill="#1a1400"/><rect x="90" y="62" width="18" height="32" rx="6" fill="#1a1400"/><rect x="30" y="59" width="60" height="7" rx="2" fill="#F5A623"/><circle cx="60" cy="30" r="10" fill="#c8a070"/><rect x="40" y="18" width="40" height="12" rx="3" fill="#c8a070"/><rect x="16" y="100" width="88" height="14" rx="3" fill="#F5A623"/><text x="60" y="111" text-anchor="middle" font-family="Arial" font-size="8" font-weight="900" fill="#000">CC12 CHAMPION</text></svg>`,
  kawano:`<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="kwg" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#001420"/><stop offset="100%" stop-color="#002438"/></linearGradient></defs><rect width="120" height="120" rx="4" fill="url(#kwg)"/><circle cx="60" cy="40" r="22" fill="#c8a070"/><rect x="26" y="58" width="68" height="44" rx="8" fill="#001420"/><rect x="12" y="62" width="18" height="32" rx="6" fill="#001420"/><rect x="90" y="62" width="18" height="32" rx="6" fill="#001420"/><rect x="30" y="59" width="60" height="7" rx="2" fill="#00D4FF"/><circle cx="60" cy="30" r="10" fill="#c8a070"/><rect x="40" y="18" width="40" height="12" rx="3" fill="#c8a070"/><text x="60" y="113" text-anchor="middle" font-family="Arial" font-size="8" font-weight="700" fill="#00D4FF">CC12 TOP 8 · JAPAN</text></svg>`,
  nemo:`<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="nmg" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#1a0000"/><stop offset="100%" stop-color="#2a0a0a"/></linearGradient></defs><rect width="120" height="120" rx="4" fill="url(#nmg)"/><circle cx="60" cy="40" r="22" fill="#d4a882"/><rect x="24" y="58" width="72" height="44" rx="8" fill="#1a0000"/><rect x="10" y="62" width="20" height="32" rx="6" fill="#1a0000"/><rect x="90" y="62" width="20" height="32" rx="6" fill="#1a0000"/><rect x="28" y="59" width="64" height="7" rx="2" fill="#880000"/><circle cx="60" cy="30" r="10" fill="#d4a882"/><rect x="40" y="18" width="40" height="12" rx="3" fill="#d4a882"/><text x="60" y="113" text-anchor="middle" font-family="Arial" font-size="8" font-weight="700" fill="#cc4444">JAPAN</text></svg>`,
  fuudo:`<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="fdg" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#1a0f00"/><stop offset="100%" stop-color="#2a1a00"/></linearGradient></defs><rect width="120" height="120" rx="4" fill="url(#fdg)"/><circle cx="60" cy="40" r="22" fill="#c8a070"/><rect x="26" y="58" width="68" height="44" rx="8" fill="#1a0f00"/><rect x="12" y="62" width="18" height="32" rx="6" fill="#1a0f00"/><rect x="90" y="62" width="18" height="32" rx="6" fill="#1a0f00"/><rect x="30" y="59" width="60" height="7" rx="2" fill="#CC6600"/><circle cx="60" cy="30" r="10" fill="#c8a070"/><rect x="40" y="18" width="40" height="12" rx="3" fill="#c8a070"/><text x="60" y="113" text-anchor="middle" font-family="Arial" font-size="8" font-weight="700" fill="#CC6600">DHALSIM VETERAN</text></svg>`,
}

const AVT: Record<string,string> = {
  ryu:`<svg viewBox="0 0 72 72" xmlns="http://www.w3.org/2000/svg"><circle cx="36" cy="36" r="36" fill="#1a2744"/><ellipse cx="36" cy="22" rx="9" ry="10" fill="#c8a882"/><rect x="20" y="30" width="32" height="22" rx="6" fill="#cc2200"/><rect x="16" y="30" width="8" height="16" rx="4" fill="#cc2200"/><rect x="48" y="30" width="8" height="16" rx="4" fill="#cc2200"/><rect x="10" y="44" width="12" height="5" rx="2" fill="#f0f0f0"/><rect x="50" y="44" width="12" height="5" rx="2" fill="#f0f0f0"/><rect x="24" y="52" width="10" height="14" rx="3" fill="#2244aa"/><rect x="38" y="52" width="10" height="14" rx="3" fill="#2244aa"/><rect x="28" y="31" width="16" height="3" rx="1" fill="#aa1100"/><rect x="25" y="18" width="22" height="5" rx="2" fill="#f0f0f0"/><circle cx="36" cy="14" r="4" fill="#c8a882"/></svg>`,
  luke:`<svg viewBox="0 0 72 72" xmlns="http://www.w3.org/2000/svg"><circle cx="36" cy="36" r="36" fill="#1a1a2e"/><ellipse cx="36" cy="21" rx="9" ry="10" fill="#d4a574"/><rect x="19" y="30" width="34" height="22" rx="5" fill="#2a2a2a"/><rect x="15" y="30" width="9" height="18" rx="4" fill="#2a2a2a"/><rect x="48" y="30" width="9" height="18" rx="4" fill="#2a2a2a"/><rect x="8" y="42" width="13" height="6" rx="3" fill="#d4a574"/><rect x="51" y="42" width="13" height="6" rx="3" fill="#d4a574"/><rect x="22" y="31" width="28" height="4" rx="2" fill="#E24B4A"/><rect x="27" y="14" width="18" height="8" rx="2" fill="#d4a574"/></svg>`,
  juri:`<svg viewBox="0 0 72 72" xmlns="http://www.w3.org/2000/svg"><circle cx="36" cy="36" r="36" fill="#1a0a2e"/><ellipse cx="36" cy="21" rx="9" ry="10" fill="#c8a882"/><rect x="21" y="30" width="30" height="20" rx="5" fill="#6622aa"/><rect x="17" y="30" width="9" height="16" rx="4" fill="#6622aa"/><rect x="46" y="30" width="9" height="16" rx="4" fill="#6622aa"/><rect x="11" y="40" width="12" height="5" rx="2" fill="#c8a882"/><rect x="49" y="40" width="12" height="5" rx="2" fill="#c8a882"/><ellipse cx="36" cy="14" rx="8" ry="4" fill="#c8a882"/></svg>`,
  ken:`<svg viewBox="0 0 72 72" xmlns="http://www.w3.org/2000/svg"><circle cx="36" cy="36" r="36" fill="#1a1000"/><ellipse cx="36" cy="21" rx="9" ry="10" fill="#c8a050"/><rect x="20" y="30" width="32" height="22" rx="5" fill="#cc4400"/><rect x="15" y="30" width="9" height="16" rx="4" fill="#cc4400"/><rect x="48" y="30" width="9" height="16" rx="4" fill="#cc4400"/><rect x="9" y="42" width="12" height="6" rx="3" fill="#f0f0f0"/><rect x="51" y="42" width="12" height="6" rx="3" fill="#f0f0f0"/><path d="M27 12 Q36 6 45 12 Q44 18 36 20 Q28 18 27 12Z" fill="#d4a030"/></svg>`,
  cammy:`<svg viewBox="0 0 72 72" xmlns="http://www.w3.org/2000/svg"><circle cx="36" cy="36" r="36" fill="#0a1a0a"/><ellipse cx="36" cy="21" rx="9" ry="10" fill="#d4a882"/><rect x="21" y="30" width="30" height="20" rx="5" fill="#2a6622"/><rect x="17" y="30" width="9" height="15" rx="4" fill="#2a6622"/><rect x="46" y="30" width="9" height="15" rx="4" fill="#2a6622"/><rect x="11" y="40" width="12" height="5" rx="2" fill="#d4a882"/><rect x="49" y="40" width="12" height="5" rx="2" fill="#d4a882"/><circle cx="36" cy="13" r="5" fill="#d4a882"/></svg>`,
  zangief:`<svg viewBox="0 0 72 72" xmlns="http://www.w3.org/2000/svg"><circle cx="36" cy="36" r="36" fill="#0a0a2a"/><ellipse cx="36" cy="20" rx="12" ry="11" fill="#b07060"/><rect x="14" y="30" width="44" height="26" rx="6" fill="#880000"/><rect x="8" y="30" width="11" height="20" rx="5" fill="#880000"/><rect x="53" y="30" width="11" height="20" rx="5" fill="#880000"/><rect x="6" y="44" width="14" height="6" rx="3" fill="#b07060"/><rect x="52" y="44" width="14" height="6" rx="3" fill="#b07060"/><circle cx="36" cy="10" r="5" fill="#b07060"/></svg>`,
  kimberly:`<svg viewBox="0 0 72 72" xmlns="http://www.w3.org/2000/svg"><circle cx="36" cy="36" r="36" fill="#0a1422"/><ellipse cx="36" cy="21" rx="9" ry="10" fill="#8B5E3C"/><rect x="21" y="30" width="30" height="20" rx="5" fill="#cc6600"/><rect x="16" y="30" width="9" height="16" rx="4" fill="#cc6600"/><rect x="47" y="30" width="9" height="16" rx="4" fill="#cc6600"/><rect x="10" y="40" width="12" height="5" rx="2" fill="#8B5E3C"/><rect x="50" y="40" width="12" height="5" rx="2" fill="#8B5E3C"/><circle cx="36" cy="12" r="5" fill="#8B5E3C"/></svg>`,
  chunli:`<svg viewBox="0 0 72 72" xmlns="http://www.w3.org/2000/svg"><circle cx="36" cy="36" r="36" fill="#0a1a2a"/><ellipse cx="36" cy="21" rx="9" ry="10" fill="#d4a882"/><rect x="21" y="30" width="30" height="20" rx="5" fill="#2244aa"/><rect x="17" y="30" width="9" height="15" rx="4" fill="#2244aa"/><rect x="46" y="30" width="9" height="15" rx="4" fill="#2244aa"/><rect x="11" y="40" width="12" height="5" rx="2" fill="#d4a882"/><rect x="49" y="40" width="12" height="5" rx="2" fill="#d4a882"/><circle cx="26" cy="13" r="6" fill="#ffcc00"/><circle cx="46" cy="13" r="6" fill="#ffcc00"/><circle cx="36" cy="17" r="5" fill="#d4a882"/></svg>`,
  alex:`<svg viewBox="0 0 72 72" xmlns="http://www.w3.org/2000/svg"><circle cx="36" cy="36" r="36" fill="#0a1a10"/><ellipse cx="36" cy="20" rx="10" ry="11" fill="#c8a070"/><rect x="17" y="30" width="38" height="24" rx="5" fill="#2a4a2a"/><rect x="11" y="30" width="11" height="18" rx="5" fill="#2a4a2a"/><rect x="50" y="30" width="11" height="18" rx="5" fill="#2a4a2a"/><rect x="7" y="40" width="14" height="8" rx="3" fill="#c8a070"/><rect x="51" y="40" width="14" height="8" rx="3" fill="#c8a070"/><rect x="26" y="12" width="20" height="8" rx="2" fill="#c8a070"/><circle cx="36" cy="10" r="5" fill="#c8a070"/></svg>`,
  guile:`<svg viewBox="0 0 72 72" xmlns="http://www.w3.org/2000/svg"><circle cx="36" cy="36" r="36" fill="#0a1422"/><ellipse cx="36" cy="21" rx="9" ry="10" fill="#d4a574"/><rect x="20" y="30" width="32" height="22" rx="5" fill="#2a4a2a"/><rect x="16" y="30" width="9" height="16" rx="4" fill="#2a4a2a"/><rect x="47" y="30" width="9" height="16" rx="4" fill="#2a4a2a"/><rect x="10" y="43" width="13" height="5" rx="2" fill="#d4a574"/><rect x="49" y="43" width="13" height="5" rx="2" fill="#d4a574"/><rect x="22" y="11" width="28" height="12" rx="2" fill="#d4a574"/></svg>`,
  dhalsim:`<svg viewBox="0 0 72 72" xmlns="http://www.w3.org/2000/svg"><circle cx="36" cy="36" r="36" fill="#1a0a00"/><ellipse cx="36" cy="20" rx="8" ry="9" fill="#8B5E1C"/><rect x="22" y="28" width="28" height="18" rx="4" fill="#cc6600"/><rect x="4" y="28" width="20" height="10" rx="3" fill="#8B5E1C"/><rect x="48" y="28" width="20" height="10" rx="3" fill="#8B5E1C"/><circle cx="36" cy="12" r="6" fill="#8B5E1C"/></svg>`,
  blanka:`<svg viewBox="0 0 72 72" xmlns="http://www.w3.org/2000/svg"><circle cx="36" cy="36" r="36" fill="#0a2200"/><ellipse cx="36" cy="22" rx="12" ry="11" fill="#2a8a2a"/><rect x="16" y="30" width="40" height="24" rx="5" fill="#228822"/><rect x="8" y="34" width="14" height="16" rx="4" fill="#228822"/><rect x="50" y="34" width="14" height="16" rx="4" fill="#228822"/></svg>`,
  ehonda:`<svg viewBox="0 0 72 72" xmlns="http://www.w3.org/2000/svg"><circle cx="36" cy="36" r="36" fill="#0a0a1a"/><ellipse cx="36" cy="20" rx="14" ry="13" fill="#e8c090"/><rect x="12" y="30" width="48" height="28" rx="5" fill="#1a1a6a"/><rect x="4" y="34" width="16" height="20" rx="5" fill="#1a1a6a"/><rect x="52" y="34" width="16" height="20" rx="5" fill="#1a1a6a"/></svg>`,
  deejay:`<svg viewBox="0 0 72 72" xmlns="http://www.w3.org/2000/svg"><circle cx="36" cy="36" r="36" fill="#1a0a00"/><ellipse cx="36" cy="21" rx="9" ry="10" fill="#8B5E3C"/><rect x="20" y="30" width="32" height="22" rx="5" fill="#cc9900"/><rect x="16" y="30" width="9" height="16" rx="4" fill="#cc9900"/><rect x="47" y="30" width="9" height="16" rx="4" fill="#cc9900"/><circle cx="36" cy="13" r="5" fill="#8B5E3C"/></svg>`,
  manon:`<svg viewBox="0 0 72 72" xmlns="http://www.w3.org/2000/svg"><circle cx="36" cy="36" r="36" fill="#1a0a1a"/><ellipse cx="36" cy="21" rx="9" ry="10" fill="#d4c0a0"/><rect x="21" y="30" width="30" height="20" rx="5" fill="#ddeeff" opacity="0.9"/><rect x="17" y="30" width="9" height="15" rx="4" fill="#ddeeff" opacity="0.9"/><rect x="46" y="30" width="9" height="15" rx="4" fill="#ddeeff" opacity="0.9"/><circle cx="36" cy="13" r="5" fill="#d4c0a0"/><circle cx="48" cy="8" r="4" fill="#FFD700"/></svg>`,
  marisa:`<svg viewBox="0 0 72 72" xmlns="http://www.w3.org/2000/svg"><circle cx="36" cy="36" r="36" fill="#0a0a0a"/><ellipse cx="36" cy="20" rx="13" ry="12" fill="#c8a070"/><rect x="12" y="28" width="48" height="28" rx="5" fill="#886633"/><rect x="4" y="32" width="16" height="22" rx="5" fill="#886633"/><rect x="52" y="32" width="16" height="22" rx="5" fill="#886633"/><circle cx="36" cy="12" r="6" fill="#c8a070"/></svg>`,
  jp:`<svg viewBox="0 0 72 72" xmlns="http://www.w3.org/2000/svg"><circle cx="36" cy="36" r="36" fill="#0a001a"/><ellipse cx="36" cy="21" rx="9" ry="10" fill="#c8c0d8"/><rect x="20" y="30" width="32" height="22" rx="5" fill="#1a0033"/><rect x="16" y="30" width="9" height="16" rx="4" fill="#1a0033"/><rect x="47" y="30" width="9" height="16" rx="4" fill="#1a0033"/><circle cx="36" cy="13" r="5" fill="#c8c0d8"/></svg>`,
  lily:`<svg viewBox="0 0 72 72" xmlns="http://www.w3.org/2000/svg"><circle cx="36" cy="36" r="36" fill="#0a0a00"/><ellipse cx="36" cy="21" rx="9" ry="10" fill="#8B5E3C"/><rect x="21" y="30" width="30" height="20" rx="5" fill="#cc5533"/><rect x="17" y="30" width="9" height="15" rx="4" fill="#cc5533"/><rect x="46" y="30" width="9" height="15" rx="4" fill="#cc5533"/><circle cx="36" cy="13" r="5" fill="#8B5E3C"/></svg>`,
  jamie:`<svg viewBox="0 0 72 72" xmlns="http://www.w3.org/2000/svg"><circle cx="36" cy="36" r="36" fill="#001433"/><ellipse cx="36" cy="21" rx="9" ry="10" fill="#c8a882"/><rect x="20" y="30" width="32" height="22" rx="5" fill="#3355aa"/><rect x="16" y="30" width="9" height="16" rx="4" fill="#3355aa"/><rect x="47" y="30" width="9" height="16" rx="4" fill="#3355aa"/><circle cx="36" cy="13" r="5" fill="#c8a882"/></svg>`,
  rashid:`<svg viewBox="0 0 72 72" xmlns="http://www.w3.org/2000/svg"><circle cx="36" cy="36" r="36" fill="#001422"/><ellipse cx="36" cy="21" rx="9" ry="10" fill="#d4b090"/><rect x="20" y="30" width="32" height="22" rx="5" fill="#ddeeff" opacity="0.9"/><rect x="16" y="30" width="9" height="16" rx="4" fill="#ddeeff" opacity="0.9"/><rect x="47" y="30" width="9" height="16" rx="4" fill="#ddeeff" opacity="0.9"/><circle cx="36" cy="13" r="5" fill="#d4b090"/></svg>`,
  aki:`<svg viewBox="0 0 72 72" xmlns="http://www.w3.org/2000/svg"><circle cx="36" cy="36" r="36" fill="#0a001a"/><ellipse cx="36" cy="21" rx="9" ry="10" fill="#e8e0f0"/><rect x="21" y="30" width="30" height="20" rx="5" fill="#220033"/><rect x="17" y="30" width="9" height="16" rx="4" fill="#220033"/><rect x="46" y="30" width="9" height="16" rx="4" fill="#220033"/><circle cx="36" cy="13" r="5" fill="#e8e0f0"/></svg>`,
  ed:`<svg viewBox="0 0 72 72" xmlns="http://www.w3.org/2000/svg"><circle cx="36" cy="36" r="36" fill="#0a0a2a"/><ellipse cx="36" cy="21" rx="9" ry="10" fill="#d4b882"/><rect x="20" y="30" width="32" height="22" rx="5" fill="#1a1a44"/><rect x="16" y="30" width="9" height="16" rx="4" fill="#1a1a44"/><rect x="47" y="30" width="9" height="16" rx="4" fill="#1a1a44"/><rect x="8" y="40" width="14" height="6" rx="3" fill="#4455cc"/><rect x="50" y="40" width="14" height="6" rx="3" fill="#4455cc"/><circle cx="36" cy="13" r="5" fill="#d4b882"/></svg>`,
  akuma:`<svg viewBox="0 0 72 72" xmlns="http://www.w3.org/2000/svg"><circle cx="36" cy="36" r="36" fill="#1a0000"/><ellipse cx="36" cy="21" rx="10" ry="11" fill="#8B3030"/><rect x="18" y="30" width="36" height="24" rx="5" fill="#440000"/><rect x="12" y="30" width="12" height="18" rx="4" fill="#440000"/><rect x="48" y="30" width="12" height="18" rx="4" fill="#440000"/><rect x="6" y="40" width="14" height="6" rx="3" fill="#8B3030"/><rect x="52" y="40" width="14" height="6" rx="3" fill="#8B3030"/><path d="M24 12 Q36 4 48 12 Q44 20 36 22 Q28 20 24 12Z" fill="#cc4400"/><circle cx="28" cy="18" r="3" fill="#ff0000" opacity="0.8"/><circle cx="44" cy="18" r="3" fill="#ff0000" opacity="0.8"/></svg>`,
  terry:`<svg viewBox="0 0 72 72" xmlns="http://www.w3.org/2000/svg"><circle cx="36" cy="36" r="36" fill="#1a0000"/><ellipse cx="36" cy="21" rx="9" ry="10" fill="#d4a574"/><rect x="20" y="30" width="32" height="22" rx="5" fill="#cc3300"/><rect x="16" y="30" width="9" height="16" rx="4" fill="#cc3300"/><rect x="47" y="30" width="9" height="16" rx="4" fill="#cc3300"/><rect x="8" y="42" width="14" height="6" rx="3" fill="#d4a574"/><rect x="50" y="42" width="14" height="6" rx="3" fill="#d4a574"/><rect x="24" y="10" width="24" height="10" rx="3" fill="#cc3300"/></svg>`,
  mai:`<svg viewBox="0 0 72 72" xmlns="http://www.w3.org/2000/svg"><circle cx="36" cy="36" r="36" fill="#1a0010"/><ellipse cx="36" cy="21" rx="9" ry="10" fill="#d4a882"/><rect x="21" y="30" width="30" height="20" rx="5" fill="#cc2244"/><rect x="17" y="30" width="9" height="15" rx="4" fill="#cc2244"/><rect x="46" y="30" width="9" height="15" rx="4" fill="#cc2244"/><circle cx="36" cy="13" r="5" fill="#d4a882"/><circle cx="52" cy="10" r="5" fill="#ff6688" opacity="0.6"/></svg>`,
  mbison:`<svg viewBox="0 0 72 72" xmlns="http://www.w3.org/2000/svg"><circle cx="36" cy="36" r="36" fill="#0a0022"/><ellipse cx="36" cy="21" rx="9" ry="10" fill="#c8c0d8"/><rect x="20" y="30" width="32" height="22" rx="5" fill="#220044"/><rect x="16" y="30" width="9" height="16" rx="4" fill="#220044"/><rect x="47" y="30" width="9" height="16" rx="4" fill="#220044"/><circle cx="36" cy="13" r="5" fill="#c8c0d8"/></svg>`,
  sagat:`<svg viewBox="0 0 72 72" xmlns="http://www.w3.org/2000/svg"><circle cx="36" cy="36" r="36" fill="#0a0800"/><ellipse cx="36" cy="19" rx="12" ry="12" fill="#8B5E3C"/><rect x="14" y="28" width="44" height="28" rx="5" fill="#cc4400" opacity="0.8"/><rect x="6" y="32" width="14" height="22" rx="5" fill="#cc4400" opacity="0.8"/><rect x="52" y="32" width="14" height="22" rx="5" fill="#cc4400" opacity="0.8"/><circle cx="36" cy="10" r="5" fill="#8B5E3C"/></svg>`,
  ingrid:`<svg viewBox="0 0 72 72" xmlns="http://www.w3.org/2000/svg"><circle cx="36" cy="36" r="36" fill="#1a1400"/><ellipse cx="36" cy="21" rx="9" ry="10" fill="#d4a574"/><rect x="21" y="30" width="30" height="20" rx="5" fill="#D4A017"/><rect x="17" y="30" width="9" height="16" rx="4" fill="#D4A017"/><rect x="46" y="30" width="9" height="16" rx="4" fill="#D4A017"/><circle cx="36" cy="13" r="6" fill="#F5A623" opacity="0.7"/><circle cx="36" cy="13" r="3" fill="#F5A623"/></svg>`,
}

function SL({ children }: { children: React.ReactNode }) {
  return (
    <div style={{ display:'flex', alignItems:'center', gap:7, marginBottom:4 }}>
      <div style={{ width:10, height:2, background:'var(--sf-gold)' }}/>
      <span style={{ fontFamily:'"Barlow Condensed"', fontSize:15, letterSpacing:0, color:'var(--sf-gold)', textTransform:'uppercase' }}>{children}</span>
    </div>
  )
}
function ST({ children }: { children: React.ReactNode }) {
  return <div style={{ fontFamily:'"Barlow Condensed"', fontSize:18, fontWeight:700, color:'#fff', textTransform:'uppercase', letterSpacing:0, marginBottom:10 }}>{children}</div>
}
export function NewsletterTab() {
  const articles = [
    { cat:'Patch', cc:'var(--sf-gold)', title:'December 17: Drive Impact Is Safer, and All 32 Fighters Changed', sub:'Capcom’s last balance patch of the year', body:'A Perfect Parry used to freeze the screen and hand you a punish on Drive Impact. Not any more. They recover at -3, the same as a normal parry, and you get half the Drive you used to. Capcom’s reasoning: you already have an answer, which is your own Drive Impact. So use it, above all when your back is to the wall.', hl:'Biggest one to learn: Ryu’s High Double Strike went from -8 to +3 on block. Tap any fighter on the front page to see what changed for them.', date:'Dec 17 · source: streetfighter.com battle change list' },
    { cat:'Road to Capcom Cup', cc:'var(--sf-red)', title:'Capcom Cup 13: 48 Seats, One Million Dollars, March 10–14', sub:'Ryogoku Kokugikan, Tokyo · SFL World Championship Mar 12 & 14 · tickets on sale', body:'The Premiers are done — Evo France was the last — and the field is filling: Sahara defends, every Premier winner is in, the eight points qualifiers are locked (Punk, Higuchi, Kobayan, Micky, Kilzyou, Cosa, Tantanmen, Tachikawa), and World Warrior finals run through December 13.', hl:'$1,000,000 to the winner for the third straight year · double-elim groups then a 16-player single-elim final · SFL WC: RED DUNES vs 2GAME vs the SFL JP champion', date:'Mar 10–14' },
    { cat:'Hot Take', cc:'#ff6666', title:'The Kids Are Coming: Craime, Blaz, Hinao', sub:'A 15-year-old won the Esports World Cup. That is the story of 2026.', body:'Craime (Chile, 15) beat MenaRD and Yamaguchi back to back and then Hibiki in the final for $250,000 — the youngest EWC champion ever. Blaz took third at Capcom Cup 12 and won SFL Americas with 2GAME. Hinao went 2nd–1st–3rd–5th across Combo Breaker, BAM, EWC and Evo France in his first full year.', hl:'The old guard still wins — Tokido took CEO, MenaRD took Evo — but the average age of a top 8 just dropped five years', date:'Hot topic' },
    { cat:'Event Report', cc:'var(--sf-gold)', title:'Evo 2026: MenaRD, Four Titles in Three Years', sub:'June 26–28 · Las Vegas · 2,414 entrants · first Blanka mirror grand final', body:'Shigematsu took the first set 3-1 and reset the bracket; MenaRD answered 3-0. Evo Japan 2024, Evo Japan 2025, Vegas 2025, Vegas 2026 — nobody has done that. Shigematsu took the Capcom Cup 13 slot because MenaRD was already in from Blink Respawn.', hl:'Top 8: MenaRD, Shigematsu, Kilzyou, Craime, Tantanmen, Dogura, Zhen, CrossoverRD', date:'Jun 26–28' },
    { cat:'Meta Report', cc:'var(--sf-accent)', title:"Season 4: Ryu Is the Strongest Character in the Game", sub:'Three months after the August 3 balance pass, the lists agree', body:"Coosco called it outright: Ryu barely changed while the field was trimmed, and he sits at the top of every list with Mai, Sagat, JP and Blanka. Yasmine opened Year 4 at the bottom of all three big lists; Arjun is unranked and already has a Capcom Cup qualifier.", hl:'Consensus S: Ryu · Mai · Sagat · JP · Blanka · Terry — bottom: Yasmine · E. Honda · Ingrid · Marisa · Lily', date:'Meta update' },
    { cat:'League', cc:'var(--sf-purple)', title:'RED DUNES Three-Peat, 2GAME Takes the Americas', sub:'SFL EMEAA finals Oct 24 (London) · SFL Americas finals Nov 8 (Pasadena)', body:"Phenom, AngryBird, Big Bird and Juicy Joe beat GTW 70-30 for a third straight EMEAA title. In Pasadena, 2GAME (Shaka22, Brayan_Job, Lugabo, Blaz) ran over BANDITS 70-20. Japan is still in group stage: ZETA DIVISION leads S Division, RIDDLE ORDER leads F — playoffs Jan 10–11, grand final Feb 23.", hl:'All three league champions meet at the SFL World Championship in Tokyo, March 12 and 14', date:'Oct 24 · Nov 8' },
    { cat:'Year 4', cc:'var(--sf-green)', title:'Yasmine, Arjun, Tifa, Bosch: The Year 4 Pass', sub:'Announced June 5 at Summer Game Fest', body:'Yasmine (Aug 3) and Arjun (Oct 13) are in. Tifa Lockhart — the first Final Fantasy guest, with Tetsuya Nomura signing off on her look — arrives early 2027; Bosch, World Tour\'s second protagonist, in spring. Ingrid was the last fighter added to World Tour.', hl:'Season 4 headline changes: Jamie Full Moon Kick 1000 → 2000 · Cammy OD Quick Spin +3 on block · Ken cr.MP 700 → 600 · throw-escape gauge halved', date:'Year 4' },
    { cat:'Community Corner', cc:'var(--sf-green)', title:'From Casual to Competitor: Your FGC Roadmap', sub:'How to go from SF6 online ranked to standing on stage', body:'The FGC is one of the most welcoming competitive communities in gaming. The jump from online to offline is real — but nothing accelerates improvement faster. Log every session here; bring the replay to a local.', hl:'Entry points: Find locals at start.gg · SF6 subreddit & Discord · CPT World Warrior qualifiers in 25 regions · Evo Singapore Jan 15–17 if you can travel', date:'Community' },
  ]
  return (
    <div>
      {articles.map((a,i)=>(
        <div key={i} style={{ background:'var(--sf-dark2)', border:'1px solid var(--sf-border)', borderRadius:4, marginBottom:10, overflow:'hidden' }}>
          <div style={{ padding:'12px 14px 10px', borderBottom:'1px solid var(--sf-border)' }}>
            <div style={{ fontFamily:'"Barlow Condensed"', fontSize:15, fontWeight:700, letterSpacing:0, textTransform:'uppercase', color:a.cc, marginBottom:4 }}>{a.cat}</div>
            <div style={{ fontFamily:'"Barlow Condensed"', fontWeight:900, fontSize:'clamp(20px,2.5vw,19px)', color:'#fff', textTransform:'uppercase', lineHeight:1.1, marginBottom:3 }}>{a.title}</div>
            <div style={{ fontSize:16, color:'var(--sf-muted)' }}>{a.sub}</div>
          </div>
          <div style={{ padding:'12px 14px', fontSize:17, color:'#d5d3e0', lineHeight:1.72 }}>
            <p style={{ marginBottom:10 }}>{a.body}</p>
            <div style={{ background:'rgba(232,28,42,0.07)', borderLeft:'2px solid var(--sf-red)', padding:'9px 12px', borderRadius:'0 3px 3px 0', fontSize:17, color:'var(--sf-text)', lineHeight:1.6 }}>{a.hl}</div>
          </div>
          <div style={{ padding:'9px 14px', borderTop:'1px solid var(--sf-border)' }}>
            <span style={{ fontFamily:'"Barlow Condensed"', fontSize:15, color:'var(--sf-muted)', textTransform:'uppercase', letterSpacing:0 }}>{a.date}</span>
          </div>
        </div>
      ))}
    </div>
  )
}

export function RosterTab() {
  const [sel, setSel] = useState<string|null>(null)
  const fighter = FIGHTERS.find(f=>f.id===sel)
  return (
    <div>
      <SL>Season 4 · {FIGHTERS.length} Characters · Tap to view</SL><ST>Roster</ST>
      <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(95px,1fr))', gap:6, marginBottom:14 }}>
        {FIGHTERS.map(f=>(
          <div key={f.id} onClick={()=>setSel(sel===f.id?null:f.id)} style={{ background:'var(--sf-dark2)', border:`1px solid ${sel===f.id?'var(--sf-red)':'var(--sf-border)'}`, borderRadius:4, cursor:'pointer', overflow:'hidden', position:'relative', transition:'border-color 0.15s' }}>
            <div style={{ width:'100%', aspectRatio:'1', overflow:'hidden', background:'#1a1a2e' }}>
              <img src={`/characters/s/${f.id}.webp`} alt={f.name} style={{ width:'100%', height:'100%', objectFit:'cover', objectPosition:'top center' }} onError={(e)=>{ const t=e.target as HTMLImageElement; t.style.display='none'; t.parentElement!.innerHTML=AVT[f.id]||''; }}/>
            </div>
            <span style={{ position:'absolute', top:4, right:4, fontFamily:'"Barlow Condensed"', fontSize:15, fontWeight:700, padding:'1px 4px', borderRadius:2 }} className={`tier-${f.tier.toLowerCase()}`}>{(f as any).isNew?'NEW':f.tier}</span>
            <div style={{ position:'absolute', bottom:0, left:0, right:0, background:'linear-gradient(transparent,rgba(0,0,0,0.9))', padding:'5px 5px 4px' }}>
              <div style={{ fontFamily:'"Barlow Condensed"', fontSize:15, fontWeight:700, color:'#fff', textTransform:'uppercase', letterSpacing:0 }}>{f.name}</div>
              <div style={{ fontSize:15, color:'var(--sf-muted)', textTransform:'uppercase' }}>{f.type}</div>
            </div>
          </div>
        ))}
      </div>
      {fighter && (
        <div style={{ background:'var(--sf-dark2)', border:'1px solid var(--sf-border)', borderRadius:4, overflow:'hidden', marginBottom:12 }}>
          <div style={{ background:'var(--sf-dark3)', borderBottom:'1px solid var(--sf-border)', padding:'12px 14px', display:'flex', alignItems:'flex-start', gap:12 }}>
            <div style={{ width:64, height:64, borderRadius:4, overflow:'hidden', flexShrink:0, border:`2px solid ${fighter.color}`, background:'#1a1a2e' }}>
              <img src={`/characters/s/${fighter.id}.webp`} alt={fighter.name} style={{ width:'100%', height:'100%', objectFit:'cover', objectPosition:'top center' }} onError={(e)=>{ const t=e.target as HTMLImageElement; t.style.display='none'; t.parentElement!.innerHTML=AVT[fighter.id]||''; }}/>
            </div>
            <div style={{ flex:1 }}>
              <div style={{ fontFamily:'"Barlow Condensed"', fontSize:20, fontWeight:900, color:'#fff', textTransform:'uppercase', lineHeight:1 }}>{fighter.name}</div>
              <div style={{ fontFamily:'"Barlow Condensed"', fontSize:16, color:'var(--sf-muted)', textTransform:'uppercase', letterSpacing:0, margin:'2px 0' }}>{fighter.type}</div>
              <div style={{ display:'flex', flexWrap:'wrap', gap:3, marginTop:4 }}>{fighter.tags.map(t=><span key={t} style={{ fontFamily:'"Barlow Condensed"', fontSize:15, fontWeight:700, textTransform:'uppercase', padding:'1px 6px', border:'1px solid var(--sf-border)', borderRadius:2, color:'var(--sf-muted)' }}>{t}</span>)}</div>
            </div>
            <span style={{ fontFamily:'"Barlow Condensed"', fontSize:17, fontWeight:700, padding:'3px 9px', borderRadius:2, flexShrink:0 }} className={`tier-${fighter.tier.toLowerCase()}`}>{fighter.tier}</span>
          </div>
          <div style={{ padding:'12px 14px' }}>
            <p style={{ fontSize:17, color:'#d5d3e0', lineHeight:1.65, marginBottom:10 }}>{fighter.profile}</p>
            {/* Difficulty + Combo */}
            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:6, marginBottom:10 }}>
              <div style={{ background:'var(--sf-dark3)', borderRadius:3, padding:'8px 10px' }}>
                <div style={{ fontFamily:'"Barlow Condensed"', fontSize:15, fontWeight:700, letterSpacing:0, textTransform:'uppercase', color:'var(--sf-muted)', marginBottom:3 }}>Difficulty</div>
                <div style={{ fontFamily:'"Barlow Condensed"', fontSize:17, fontWeight:700, color:(fighter as any).difficulty==='Beginner'?'var(--sf-green)':(fighter as any).difficulty==='Expert'?'var(--sf-red)':'var(--sf-gold)' }}>{(fighter as any).difficulty||'Intermediate'}</div>
              </div>
              <div style={{ background:'var(--sf-dark3)', borderRadius:3, padding:'8px 10px' }}>
                <div style={{ fontFamily:'"Barlow Condensed"', fontSize:15, fontWeight:700, letterSpacing:0, textTransform:'uppercase', color:'var(--sf-muted)', marginBottom:3 }}>Combo Starter</div>
                <div style={{ fontSize:15, color:'var(--sf-accent)', fontFamily:'monospace', lineHeight:1.4 }}>{(fighter as any).combo||'—'}</div>
              </div>
            </div>
            {/* Lore */}
            {(fighter as any).lore && <div style={{ marginBottom:10 }}><div style={{ fontFamily:'"Barlow Condensed"', fontSize:15, fontWeight:700, letterSpacing:0, textTransform:'uppercase', color:'var(--sf-gold)', marginBottom:4 }}>Character Lore</div><p style={{ fontSize:16, color:'#d5d3e0', lineHeight:1.6, margin:0 }}>{(fighter as any).lore}</p></div>}
            {/* S3 Changes */}
            {(fighter as any).s3 && <div style={{ background:'rgba(0,212,255,0.05)', border:'1px solid rgba(0,212,255,0.15)', borderRadius:3, padding:'8px 10px', marginBottom:10 }}><div style={{ fontFamily:'"Barlow Condensed"', fontSize:15, fontWeight:700, letterSpacing:0, textTransform:'uppercase', color:'var(--sf-accent)', marginBottom:4 }}>Season 3 Changes</div><p style={{ fontSize:16, color:'#d5d3e0', lineHeight:1.55, margin:0 }}>{(fighter as any).s3}</p></div>}
            {/* Top Players */}
            {(fighter as any).topPlayers && <div style={{ marginBottom:10, padding:'7px 10px', background:'rgba(245,166,35,0.05)', border:'1px solid rgba(245,166,35,0.15)', borderRadius:3 }}><div style={{ fontFamily:'"Barlow Condensed"', fontSize:15, fontWeight:700, letterSpacing:0, textTransform:'uppercase', color:'var(--sf-gold)', marginBottom:3 }}>Top Players</div><div style={{ fontSize:16, color:'#d5d3e0' }}>{(fighter as any).topPlayers}</div></div>}
            {/* Stats */}
            {Object.entries(fighter.stats).map(([k,v])=>(
              <div key={k} style={{ display:'flex', alignItems:'center', gap:8, marginBottom:6 }}>
                <div style={{ fontFamily:'"Barlow Condensed"', fontSize:15, fontWeight:700, letterSpacing:0, textTransform:'uppercase', color:'var(--sf-muted)', width:66, flexShrink:0 }}>{k}</div>
                <div style={{ flex:1, height:4, background:'var(--sf-border)', borderRadius:2, overflow:'hidden' }}><div style={{ height:'100%', width:`${v}%`, background:SC[k], borderRadius:2, transition:'width 0.5s ease' }}/></div>
                <div style={{ fontFamily:'"Barlow Condensed"', fontSize:16, fontWeight:700, color:'var(--sf-text)', width:22, textAlign:'right' }}>{v}</div>
              </div>
            ))}
            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:8, marginTop:12 }}>
              <div style={{ background:'var(--sf-dark3)', borderRadius:3, padding:'10px 12px' }}>
                <div style={{ fontFamily:'"Barlow Condensed"', fontSize:15, fontWeight:700, letterSpacing:0, textTransform:'uppercase', color:'var(--sf-green)', marginBottom:5 }}>Strengths</div>
                {fighter.strengths.map(s=><div key={s} style={{ fontSize:16, color:'var(--sf-muted)', padding:'2px 0', borderBottom:'1px solid var(--sf-border)' }}>✓ {s}</div>)}
              </div>
              <div style={{ background:'var(--sf-dark3)', borderRadius:3, padding:'10px 12px' }}>
                <div style={{ fontFamily:'"Barlow Condensed"', fontSize:15, fontWeight:700, letterSpacing:0, textTransform:'uppercase', color:'var(--sf-red)', marginBottom:5 }}>Weaknesses</div>
                {fighter.weaknesses.map(s=><div key={s} style={{ fontSize:16, color:'var(--sf-muted)', padding:'2px 0', borderBottom:'1px solid var(--sf-border)' }}>✗ {s}</div>)}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export function SenseiTab({ pendingPrompt, onConsumePrompt }: { pendingPrompt?: string | null; onConsumePrompt?: () => void }) {
  // Fleet rule (Nov 2026): a welcome bundle, then the wall. The wall only closes once Dojo Pro is purchasable
  // (RevenueCat key in place); until then the old five-a-day stays so nobody is locked out with no door.
  const WALL = billingLive()
  const FREE_LIMIT = WALL ? 10 : 5
  const [msgs, setMsgs] = useState([{ role:'assistant', content:'I am your AI Sensei. Ask me anything about SF6 — strategy, players, events, results, patch notes, meta or frame data.' }])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [isPro, setIsPro] = useState(false)
  const purchasing = false
  const [usedToday, setUsedToday] = useState(0)
  const [showPaywall, setShowPaywall] = useState(false)
  const bottomRef = useRef<HTMLDivElement>(null)
  useEffect(()=>{ bottomRef.current?.scrollIntoView({ behavior:'smooth' }) },[msgs])
  useEffect(()=>{
    initBilling()
    checkProStatus().then(p => { if (p) setIsPro(true) })
    const onPro = (e: Event) => { setIsPro(!!(e as CustomEvent).detail); if ((e as CustomEvent).detail) setShowPaywall(false) }
    addEventListener('dojo:pro', onPro)
    try {
      const today = localDay()
      if (WALL) { setUsedToday(parseInt(localStorage.getItem('senseiWelcome') || '0', 10) || 0) }
      else {
        const saved = JSON.parse(localStorage.getItem('senseiUsage') || '{}')
        if (saved.date === today) setUsedToday(saved.count || 0)
        else { localStorage.setItem('senseiUsage', JSON.stringify({ date:today, count:0 })); setUsedToday(0) }
      }
    } catch {}
    return () => removeEventListener('dojo:pro', onPro)
  },[])
  useEffect(()=>{
    if (pendingPrompt) { send(pendingPrompt); onConsumePrompt?.() }
  },[pendingPrompt])
  const bumpUsage = () => {
    try {
      if (WALL) { const n = (parseInt(localStorage.getItem('senseiWelcome') || '0', 10) || 0) + 1; localStorage.setItem('senseiWelcome', String(n)); setUsedToday(n); return }
      const today = localDay()
      const saved = JSON.parse(localStorage.getItem('senseiUsage') || '{}')
      const count = (saved.date === today ? (saved.count || 0) : 0) + 1
      localStorage.setItem('senseiUsage', JSON.stringify({ date:today, count }))
      setUsedToday(count)
    } catch {}
  }
  const unlockPro = () => openPay('sensei')
  const restore = async () => {
    const ok = await restorePro()
    if (ok) { setIsPro(true); setShowPaywall(false); toast.success('Dojo Pro restored') } else toast('No Dojo Pro purchase found on this Google account')
  }
  const send = async (text?: string) => {
    const msg = text || input.trim()
    if (!msg || loading) return
    if (!isPro && usedToday >= FREE_LIMIT) { setShowPaywall(true); return }
    setInput('')
    const newMsgs = [...msgs, { role:'user', content:msg }]
    setMsgs(newMsgs)
    setLoading(true)
    try {
      const res = await fetch('/api/sensei', { method:'POST', headers:{ 'Content-Type':'application/json' }, body:JSON.stringify({ messages:newMsgs.map(m=>({ role:m.role, content:m.content })), lang: localStorage.getItem('dojo_lang') || 'en' }) })
      const data = await res.json()
      setMsgs(prev=>[...prev, { role:'assistant', content:data.content || 'Sensei unavailable — please retry.' }])
      if (!isPro) bumpUsage()
    } catch {
      setMsgs(prev=>[...prev, { role:'assistant', content:'Sensei unavailable — please retry.' }])
    }
    setLoading(false)
  }
  const quick = ['Capcom Cup 13 field','MenaRD four Evo titles','Craime EWC 2026 upset','Justin Wong career story','Best Season 4 rank pick','Arjun first impressions','What changed December 17','Punk vs MenaRD who wins EVO','How to escape burnout']
  const remaining = Math.max(0, FREE_LIMIT - usedToday)
  return (
    <div>
      <div style={{ background:'var(--sf-dark2)', border:'1px solid var(--sf-border)', borderRadius:4, padding:14, marginBottom:12, display:'flex', gap:12, alignItems:'flex-start' }}>
        <div style={{ width:48, height:48, background:'var(--sf-dark3)', border:'1px solid var(--sf-border)', borderRadius:4, display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0, position:'relative' }}>
          <i className="ti ti-torii" style={{ fontSize:22, color:'var(--sf-red)' }}/>
          <div style={{ position:'absolute', top:-3, right:-3, width:9, height:9, borderRadius:'50%', background:'var(--sf-green)', border:'2px solid var(--sf-dark2)' }} className="animate-blink"/>
        </div>
        <div style={{ flex:1 }}>
          <div style={{ fontFamily:'"Barlow Condensed"', fontSize:18, fontWeight:900, color:'#fff', textTransform:'uppercase', lineHeight:1 }}>AI Sensei</div>
          <div style={{ fontFamily:'"Barlow Condensed"', fontSize:15, fontWeight:600, letterSpacing:0, textTransform:'uppercase', color:'var(--sf-red)', marginTop:2 }}>Master Strategist</div>
          <div style={{ fontSize:16, color:'var(--sf-muted)', marginTop:4, lineHeight:1.5 }}>Ask about matchups, routes, habits and history. For last week’s results, look in News and Results.</div>
        </div>
        <div style={{ flexShrink:0, textAlign:'right' }}>
          {isPro ? (
            <span style={{ fontFamily:'"Barlow Condensed"', fontSize:15, fontWeight:700, letterSpacing:0, textTransform:'uppercase', padding:'3px 8px', borderRadius:2, background:'rgba(245,166,35,0.1)', border:'1px solid rgba(245,166,35,0.3)', color:'var(--sf-gold)' }}>★ Dojo Pro</span>
          ) : (
            <span style={{ fontFamily:'"Barlow Condensed"', fontSize:15, fontWeight:700, letterSpacing:0, textTransform:'uppercase', padding:'3px 8px', borderRadius:2, background:'var(--sf-dark3)', border:'1px solid var(--sf-border)', color:'var(--sf-muted)' }}>{remaining}/{FREE_LIMIT} free today</span>
          )}
        </div>
      </div>
      <div style={{ display:'flex', flexWrap:'wrap', gap:5, marginBottom:9 }}>
        {quick.map(q=><button key={q} onClick={()=>send(q)} style={{ fontFamily:'"Barlow Condensed"', fontSize:15, fontWeight:700, letterSpacing:0, textTransform:'uppercase', padding:'3px 8px', border:'1px solid var(--sf-border)', borderRadius:2, background:'transparent', color:'var(--sf-muted)', cursor:'pointer' }}>{q}</button>)}
      </div>
      {showPaywall && (
        <div style={{ background:'rgba(245,166,35,0.05)', border:'1px solid rgba(245,166,35,0.25)', borderRadius:4, padding:16, marginBottom:12, textAlign:'center' }}>
          <div style={{ fontFamily:'"Barlow Condensed"', fontSize:16, fontWeight:900, color:'var(--sf-gold)', textTransform:'uppercase', letterSpacing:0 }}>{WALL ? '★ Your welcome questions are spent' : '★ Daily Free Limit Reached'}</div>
          <div style={{ fontSize:17, color:'var(--sf-muted)', margin:'6px 0 12px', lineHeight:1.5 }}>{WALL ? `That was the welcome: ${FREE_LIMIT} questions on the house. Sensei costs the dojo every time he answers.` : `You've used your ${FREE_LIMIT} free Sensei questions today.`} Unlock <strong style={{ color:'#fff' }}>Dojo Pro</strong> for unlimited access, from $4.99 a month.</div>
          <button onClick={unlockPro} disabled={purchasing} style={{ padding:'9px 22px', background:'var(--sf-gold)', color:'#1a1a1a', border:'none', borderRadius:3, fontFamily:'"Barlow Condensed"', fontSize:18, fontWeight:900, letterSpacing:0, textTransform:'uppercase', cursor:purchasing?'default':'pointer', opacity:purchasing?0.6:1 }}>{purchasing ? 'Processing…' : 'Unlock Dojo Pro'}</button>
          <div style={{ marginTop:8 }}><button onClick={restore} style={{ background:'none', border:'none', color:'var(--sf-muted)', fontSize:16, textDecoration:'underline', cursor:'pointer' }}>Already bought Dojo Pro? Restore</button></div>
        </div>
      )}
      <div style={{ background:'var(--sf-dark2)', border:'1px solid var(--sf-border)', borderRadius:4, overflow:'hidden' }}>
        <div style={{ background:'var(--sf-dark3)', borderBottom:'1px solid var(--sf-border)', padding:'8px 12px', display:'flex', alignItems:'center', gap:7 }}>
          <div style={{ width:8, height:8, borderRadius:'50%', background:'var(--sf-green)' }} className="animate-blink"/>
          <span style={{ fontFamily:'"Barlow Condensed"', fontSize:16, fontWeight:700, letterSpacing:0, textTransform:'uppercase', color:'#fff', flex:1 }}>AI Sensei</span>
          <span style={{ fontFamily:'"Barlow Condensed"', fontSize:15, color:'var(--sf-muted)' }}>Season 4</span>
        </div>
        <div style={{ padding:12, minHeight:160, maxHeight:400, overflowY:'auto', display:'flex', flexDirection:'column', gap:7 }}>
          {msgs.map((m,i)=><div key={i} style={{ padding:'8px 11px', borderRadius:3, fontSize:17, lineHeight:1.55, maxWidth:'90%', background:m.role==='user'?'rgba(232,28,42,0.1)':'var(--sf-dark3)', border:m.role==='user'?'1px solid rgba(232,28,42,0.2)':'1px solid var(--sf-border)', alignSelf:m.role==='user'?'flex-end':'flex-start', color:'var(--sf-text)' }}>{m.content}</div>)}
          {loading && <div style={{ padding:'8px 11px', borderRadius:3, fontSize:17, background:'var(--sf-dark3)', border:'1px solid var(--sf-border)', alignSelf:'flex-start', color:'var(--sf-muted)', display:'flex', alignItems:'center', gap:6 }}><div style={{ width:10, height:10, border:'2px solid rgba(255,255,255,0.2)', borderTopColor:'#fff', borderRadius:'50%' }} className="animate-spin-sm"/>Sensei is thinking...</div>}
          <div ref={bottomRef}/>
        </div>
        <div style={{ borderTop:'1px solid var(--sf-border)', display:'flex' }}>
          <input value={input} onChange={e=>setInput(e.target.value)} onKeyDown={e=>e.key==='Enter'&&send()} placeholder="Ask about events, players, strategy, frame data..." style={{ flex:1, padding:'10px 13px', background:'transparent', border:'none', fontSize:17, color:'var(--sf-text)', fontFamily:'Barlow, sans-serif', outline:'none' }}/>
          <button onClick={()=>send()} style={{ padding:'10px 14px', background:'var(--sf-red)', border:'none', color:'#fff', cursor:'pointer', fontSize:17 }}><i className="ti ti-send"/></button>
        </div>
      </div>
    </div>
  )
}

export function MetaTab() {
  const tiers = [
    { label:'S', color:'var(--sf-gold)', bg:'rgba(245,166,35,0.1)', border:'rgba(245,166,35,0.22)', chars:['Ryu','Mai','Sagat','JP','Blanka','Terry'] },
    { label:'A', color:'#bbb', bg:'rgba(170,170,170,0.06)', border:'rgba(170,170,170,0.16)', chars:['Luke','Elena','Guile','C. Viper','Jamie','M. Bison','Akuma'] },
    { label:'B', color:'#6699cc', bg:'rgba(102,153,204,0.06)', border:'rgba(102,153,204,0.16)', chars:['Ken','Cammy','Ed','Rashid','Kimberly','Juri','Chun-Li','Dee Jay','Zangief','A.K.I.','Dhalsim','Alex','Arjun ★ (unranked)'] },
    { label:'C', color:'#556677', bg:'rgba(85,102,119,0.06)', border:'rgba(85,102,119,0.16)', chars:['Manon','Lily','Marisa','Ingrid','E. Honda','Yasmine ★'] },
  ]
  const patches = [
    { dot:'var(--sf-red)',    date:'Dec 17',  char:'Everyone',       move:'Drive Impact and Perfect Parry',     desc:'No screen freeze and no punish on a Perfect Parried Drive Impact: they are -3. Parrying one gives 10,000 Drive, down from 20,000 (13,000 for a perfect one). Every fighter changed: see each one on the versus screen.', badge:'psys', label:'SYSTEM' },
    { dot:'var(--sf-green)',  date:'Oct 13',  char:'Arjun ★ Year 4', move:'New character added',               desc:'Bare-knuckle Yoga — strikes that stretch into throws. Unranked on the big lists; already a CC13 qualifier (Vxbao, WW China).', badge:'pbuff', label:'New' },
    { dot:'var(--sf-red)',    date:'Oct 13',  char:'M. Bison',       move:'OD Double Knee Press — ground bound', desc:'Knockdown becomes ground bound so the third hit connects; Psycho Mine / Devil Reverse fixes. Luke Burnout chip, Guile Sonic Cross, Chun-Li Serenity Stream fixes.', badge:'pfix', label:'Bug fix' },
    { dot:'var(--sf-accent)', date:'Aug 3',   char:'System',         move:'Season 4 balance update',            desc:'Drive Reversal input fix, Frame Meter in training, trials at 50% speed. Modern Down+SP strength select for seven fighters.', badge:'psys', label:'System' },
    { dot:'var(--sf-green)',  date:'Aug 3',   char:'Jamie',          move:'Full Moon Kick — 1000 → 2000',       desc:'Damage doubled, st.HK range up. Cammy OD Quick Spin Knuckle -2 → +3 on block. Luke Sand Blast knocks down on counter-hit.', badge:'pbuff', label:'Buff' },
    { dot:'var(--sf-red)',    date:'Aug 3',   char:'Ken',            move:'cr.MP — 700 → 600',                   desc:'Damage down, more hit advantage. Ed back throw weakened, Mai OD Ryuuenbu reworked and st.MP riskier.', badge:'pfix', label:'Nerf' },
    { dot:'var(--sf-green)',  date:'Aug 3',   char:'Yasmine ★',      move:'New character added',                desc:'Year 4 opener. Blanka held Electric Thunder becomes a projectile; Kimberly Shuriken Bomb stock 2 → 3; Lily Light Condor Wind gains a follow-up.', badge:'pbuff', label:'New' },
    { dot:'var(--sf-accent)', date:'May 27',  char:'Throws',         move:'Throw escape gauge — 10,000 → 5,000', desc:'Throw escapes build half the Drive and no SA; normal throws now give SA gauge. Ingrid added, no full balance pass.', badge:'psys', label:'System' },
  ]
  const bc: Record<string,{bg:string,color:string}> = {
    pbuff:{bg:'rgba(0,255,136,0.1)',color:'var(--sf-green)'},
    pfix:{bg:'rgba(153,153,204,0.1)',color:'#9999cc'},
    psys:{bg:'rgba(0,212,255,0.08)',color:'var(--sf-accent)'},
  }
  return (
    <div>
      <div style={{ background:'rgba(0,255,136,0.04)', border:'1px solid rgba(0,255,136,0.12)', borderRadius:3, padding:'7px 11px', marginBottom:12, display:'flex', alignItems:'center', gap:8, fontSize:16, color:'var(--sf-green)' }}>
        <div style={{ width:7, height:7, borderRadius:'50%', background:'var(--sf-green)', flexShrink:0 }} className="animate-blink"/>
        <strong>Live meta feed</strong> · Latest patch December 17, 2026. The tier list below is from November, before it
      </div>
      <SL>Season 4 · Year 4 · 32 fighters · consensus of Tokido/Mago/Gachikun, BoogardMG, Coosco</SL><ST>Current Tier List</ST>
      <div style={{ background:'var(--sf-dark2)', border:'1px solid var(--sf-border)', borderRadius:4, overflow:'hidden', marginBottom:16 }}>
        {tiers.map(tier=>(
          <div key={tier.label} style={{ display:'flex', alignItems:'center', gap:9, padding:'8px 13px', borderBottom:'1px solid var(--sf-border)' }}>
            <span style={{ fontFamily:'"Barlow Condensed"', fontSize:17, fontWeight:900, width:22, textAlign:'center', color:tier.color, flexShrink:0 }}>{tier.label}</span>
            <div style={{ display:'flex', flexWrap:'wrap', gap:4, flex:1 }}>
              {tier.chars.map(c=><span key={c} style={{ fontFamily:'"Barlow Condensed"', fontSize:15, fontWeight:700, letterSpacing:0, textTransform:'uppercase', padding:'2px 7px', borderRadius:2, background:tier.bg, border:`1px solid ${tier.border}`, color:tier.color }}>{c}</span>)}
            </div>
          </div>
        ))}
      </div>
      <SL>Dec 17 · Oct 13 · Aug 3 · May 27, 2026</SL><ST>Patch Feed</ST>
      <div style={{ display:'flex', flexDirection:'column', gap:7, marginBottom:14 }}>
        {patches.map((p,i)=>(
          <div key={i} style={{ background:'var(--sf-dark2)', border:'1px solid var(--sf-border)', borderRadius:4, padding:'10px 12px', display:'flex', gap:10 }}>
            <div style={{ display:'flex', flexDirection:'column', alignItems:'center', gap:3, flexShrink:0, width:36 }}>
              <div style={{ width:8, height:8, borderRadius:'50%', background:p.dot }}/>
              <div style={{ fontFamily:'"Barlow Condensed"', fontSize:15, fontWeight:600, color:'var(--sf-muted)', textAlign:'center', lineHeight:1.2 }}>{p.date}</div>
            </div>
            <div>
              <div style={{ fontFamily:'"Barlow Condensed"', fontSize:17, fontWeight:900, color:'#fff', textTransform:'uppercase', lineHeight:1 }}>{p.char}</div>
              <div style={{ fontSize:15, color:'var(--sf-muted)', margin:'1px 0', fontFamily:'"Barlow Condensed"', fontWeight:600, textTransform:'uppercase' }}>{p.move}</div>
              <div style={{ fontSize:16, color:'#d5d3e0', lineHeight:1.5, marginTop:3 }}>{p.desc}</div>
              <span style={{ display:'inline-block', fontFamily:'"Barlow Condensed"', fontSize:15, fontWeight:700, padding:'1px 5px', borderRadius:2, marginTop:3, background:bc[p.badge]?.bg, color:bc[p.badge]?.color }}>{p.label}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export function PredictorTab() {
  const [p1,setP1]=useState(''); const [p2,setP2]=useState('')
  const [result,setResult]=useState<null|{p1p:number;p2p:number;f1:typeof FIGHTERS[0];f2:typeof FIGHTERS[0]}>(null)
  const predict=()=>{
    if(!p1||!p2||p1===p2)return
    const f1=FIGHTERS.find(f=>f.id===p1)!; const f2=FIGHTERS.find(f=>f.id===p2)!
    const [p1p,p2p]=MU[p1]?.[p2]||[50,50]
    setResult({p1p,p2p,f1,f2})
  }
  const ss={ width:'100%', padding:'9px 10px', background:'var(--sf-dark2)' as const, border:'1px solid var(--sf-border)', borderRadius:3, fontFamily:'"Barlow Condensed"' as const, fontSize:17, fontWeight:700, color:'var(--sf-text)' as const, textTransform:'uppercase' as const }
  return (
    <div>
      <SL>AI Analysis</SL><ST>Match Predictor</ST>
      <div style={{ display:'grid', gridTemplateColumns:'1fr 40px 1fr', gap:9, alignItems:'center', marginBottom:10 }}>
        <select style={ss} value={p1} onChange={e=>setP1(e.target.value)}><option value="">— Fighter 1 —</option>{FIGHTERS.map(f=><option key={f.id} value={f.id}>{f.name.toUpperCase()}</option>)}</select>
        <div style={{ fontFamily:'"Barlow Condensed"', fontSize:18, fontWeight:900, color:'var(--sf-red)', textAlign:'center' }}>VS</div>
        <select style={ss} value={p2} onChange={e=>setP2(e.target.value)}><option value="">— Fighter 2 —</option>{FIGHTERS.map(f=><option key={f.id} value={f.id}>{f.name.toUpperCase()}</option>)}</select>
      </div>
      <button onClick={predict} style={{ width:'100%', padding:11, background:'var(--sf-red)', color:'#fff', border:'none', borderRadius:3, fontFamily:'"Barlow Condensed"', fontSize:15, fontWeight:900, letterSpacing:0, textTransform:'uppercase', cursor:'pointer', marginBottom:14 }}>Fight!</button>
      {result && (
        <div style={{ background:'var(--sf-dark2)', border:'1px solid var(--sf-border)', borderRadius:4, padding:14 }}>
          <div style={{ display:'flex', justifyContent:'center', alignItems:'center', gap:20, marginBottom:14 }}>
            <div style={{ textAlign:'center' }}>
              <div style={{ width:52, height:52, borderRadius:4, overflow:'hidden', border:`2px solid ${result.f1.color}`, margin:'0 auto 5px', background:'#1a1a2e' }}>
                <img src={`/characters/s/${result.f1.id}.webp`} alt={result.f1.name} style={{ width:'100%', height:'100%', objectFit:'cover', objectPosition:'top center' }}/>
              </div>
              <div style={{ fontFamily:'"Barlow Condensed"', fontSize:17, fontWeight:700, color:'#fff', textTransform:'uppercase' }}>{result.f1.name}</div>
            </div>
            <div style={{ fontFamily:'"Barlow Condensed"', fontSize:20, fontWeight:900, color:'var(--sf-red)' }}>VS</div>
            <div style={{ textAlign:'center' }}>
              <div style={{ width:52, height:52, borderRadius:4, overflow:'hidden', border:`2px solid ${result.f2.color}`, margin:'0 auto 5px', background:'#1a1a2e' }}>
                <img src={`/characters/s/${result.f2.id}.webp`} alt={result.f2.name} style={{ width:'100%', height:'100%', objectFit:'cover', objectPosition:'top center' }}/>
              </div>
              <div style={{ fontFamily:'"Barlow Condensed"', fontSize:17, fontWeight:700, color:'#fff', textTransform:'uppercase' }}>{result.f2.name}</div>
            </div>
          </div>
          <div style={{ height:32, borderRadius:3, overflow:'hidden', display:'flex', marginBottom:6, border:'1px solid var(--sf-border)' }}>
            <div style={{ width:`${result.p1p}%`, background:'var(--sf-red)', display:'flex', alignItems:'center', padding:'0 9px', fontFamily:'"Barlow Condensed"', fontSize:17, fontWeight:700, color:'#fff' }}>{result.p1p}%</div>
            <div style={{ flex:1, background:'#185FA5', display:'flex', alignItems:'center', justifyContent:'flex-end', padding:'0 9px', fontFamily:'"Barlow Condensed"', fontSize:17, fontWeight:700, color:'#fff' }}>{result.p2p}%</div>
          </div>
          <div style={{ display:'flex', justifyContent:'space-between', fontFamily:'"Barlow Condensed"', fontSize:15, color:'var(--sf-muted)', textTransform:'uppercase', marginBottom:10 }}><span>{result.f1.name}</span><span>{result.f2.name}</span></div>
          {result.p1p!==result.p2p && <div style={{ padding:'7px 10px', background:'rgba(245,166,35,0.06)', border:'1px solid rgba(245,166,35,0.16)', borderRadius:3, fontFamily:'"Barlow Condensed"', fontSize:16, fontWeight:700, color:'var(--sf-gold)', textTransform:'uppercase', marginBottom:10 }}>🏆 {result.p1p>result.p2p?result.f1.name:result.f2.name} advantage · {Math.abs(result.p1p-result.p2p)<5?'Very close':Math.abs(result.p1p-result.p2p)<12?'Clear edge':'Strong'}</div>}
          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:5 }}>
            {[['Pace',(result.f1.stats.speed+result.f2.stats.speed)/2>80?'Fast':'Moderate'],['Drive use',(result.f1.stats.drive+result.f2.stats.drive)/2>84?'Heavy':'Balanced'],['Key zone',(result.f1.stats.range+result.f2.stats.range)/2>78?'Mid-range':'Close range'],['Upset risk',Math.abs(result.p1p-result.p2p)<5?'Very high':'Moderate']].map(([l,v])=>(
              <div key={l} style={{ background:'var(--sf-dark3)', border:'1px solid var(--sf-border)', borderRadius:3, padding:'7px 9px' }}><div style={{ fontFamily:'"Barlow Condensed"', fontSize:15, fontWeight:700, letterSpacing:0, textTransform:'uppercase', color:'var(--sf-muted)', marginBottom:1 }}>{l}</div><div style={{ fontFamily:'"Barlow Condensed"', fontSize:17, fontWeight:700, color:'#fff' }}>{v}</div></div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

export function QuizTab() {
  const [idx,setIdx]=useState(0); const [score,setScore]=useState(0)
  const [answered,setAnswered]=useState(false); const [chosen,setChosen]=useState<number|null>(null)
  const total=QUIZ_DATA.length
  const answer=(i:number)=>{ if(answered)return; setAnswered(true); setChosen(i); if(i===QUIZ_DATA[idx].ans)setScore(s=>s+1) }
  const next=()=>{ setIdx(i=>i+1); setAnswered(false); setChosen(null) }
  const reset=()=>{ setIdx(0); setScore(0); setAnswered(false); setChosen(null) }
  return (
    <div>
      <div style={{ display:'flex', alignItems:'center', background:'var(--sf-dark2)', border:'1px solid var(--sf-border)', borderRadius:4, padding:'10px 13px', marginBottom:11, gap:10 }}>
        <div><div style={{ fontFamily:'"Barlow Condensed"', fontSize:26, fontWeight:900, color:'var(--sf-red)' }}>{score}/{Math.min(idx+(answered?1:0),total)}</div><div style={{ fontSize:15, color:'var(--sf-muted)', textTransform:'uppercase', letterSpacing:0 }}>Today&apos;s score</div></div>
        <div style={{ flex:1, height:3, background:'var(--sf-border)', borderRadius:2, overflow:'hidden' }}><div style={{ height:'100%', background:'var(--sf-red)', borderRadius:2, width:`${Math.round((score/total)*100)}%`, transition:'width 0.3s' }}/></div>
        <div style={{ fontFamily:'"Barlow Condensed"', fontSize:15, fontWeight:700, letterSpacing:0, textTransform:'uppercase', color:'var(--sf-muted)' }}>{idx<total?`Q ${idx+1} of ${total}`:'Done'}</div>
      </div>
      {idx>=total?(
        <div style={{ background:'var(--sf-dark2)', border:'1px solid var(--sf-border)', borderRadius:4, padding:24, textAlign:'center' }}>
          <div style={{ fontFamily:'"Barlow Condensed"', fontSize:44, fontWeight:900, color:'var(--sf-red)' }}>{score}/{total}</div>
          <div style={{ fontFamily:'"Barlow Condensed"', fontSize:17, color:'var(--sf-muted)', textTransform:'uppercase', letterSpacing:0, margin:'7px 0' }}>{score===total?'Perfect — True SF6 Scholar!':score>=6?'Strong — keep grinding!':score>=4?'Good start — study the meta.':'Back to the dojo.'}</div>
          <button onClick={reset} style={{ marginTop:12, padding:'9px 22px', background:'var(--sf-red)', color:'#fff', border:'none', borderRadius:3, fontFamily:'"Barlow Condensed"', fontSize:17, fontWeight:700, letterSpacing:0, textTransform:'uppercase', cursor:'pointer' }}>Retry</button>
        </div>
      ):(
        <div style={{ background:'var(--sf-dark2)', border:'1px solid var(--sf-border)', borderRadius:4, padding:14 }}>
          <div style={{ fontFamily:'"Barlow Condensed"', fontSize:16, fontWeight:600, color:'#fff', lineHeight:1.4, marginBottom:12 }}>{QUIZ_DATA[idx].q}</div>
          <div style={{ display:'flex', flexDirection:'column', gap:6 }}>
            {QUIZ_DATA[idx].opts.map((o,i)=>{
              let bg='var(--sf-dark3)',bdr='var(--sf-border)',clr='var(--sf-muted)'
              if(answered){
                if(i===QUIZ_DATA[idx].ans){bg='rgba(0,255,136,0.05)';bdr='var(--sf-green)';clr='var(--sf-green)'}
                else if(i===chosen){bg='rgba(232,28,42,0.05)';bdr='var(--sf-red)';clr='#ff6666'}
              }
              return <button key={i} onClick={()=>answer(i)} disabled={answered} style={{ padding:'8px 12px', background:bg, border:`1px solid ${bdr}`, borderRadius:3, fontSize:17, color:clr, cursor:answered?'default':'pointer', textAlign:'left', fontFamily:'Barlow, sans-serif', display:'flex', alignItems:'center', gap:7 }}><span style={{ fontFamily:'"Barlow Condensed"', fontWeight:700, fontSize:17, color:'var(--sf-red)', flexShrink:0 }}>{String.fromCharCode(65+i)}</span>{o}</button>
            })}
          </div>
          {answered&&<>
            <div style={{ fontSize:16, color:'var(--sf-muted)', marginTop:9, padding:'9px 11px', background:'var(--sf-dark3)', borderRadius:3, borderLeft:'2px solid var(--sf-gold)', lineHeight:1.6 }}>{QUIZ_DATA[idx].exp}</div>
            <button onClick={next} style={{ marginTop:9, padding:'7px 16px', background:'var(--sf-red)', color:'#fff', border:'none', borderRadius:3, fontFamily:'"Barlow Condensed"', fontSize:17, fontWeight:700, letterSpacing:0, textTransform:'uppercase', cursor:'pointer' }}>Next →</button>
          </>}
        </div>
      )}
    </div>
  )
}

export function EventsTab() {
  const [sub,setSub]=useState<'upcoming'|'streams'|'clips'>('upcoming')
  const subTabs=[
    {id:'upcoming',label:'Upcoming',icon:'ti-calendar-event'},
    {id:'streams', label:'Streams', icon:'ti-player-play'},
    {id:'clips',   label:'Clips & VODs',icon:'ti-video'},
  ] as const
  const events=[
    {mo:'Nov',dy:'14',yr:'2026',mc:'var(--sf-red)',   name:'World Warrior Finals — Middle East · US/CA West',loc:'Nov 14 · Nov 15 · online/regional',          tags:['Next Event','CC13 slots','World Warrior'], tc:['var(--sf-red)','var(--sf-gold)','var(--sf-muted)'],   prize:'A Capcom Cup 13 seat per region',  warn:'',reg:'https://sf.esports.capcom.com/cpt/',stream:'https://www.twitch.tv/capcomfighters'},
    {mo:'Nov',dy:'22',yr:'2026',mc:'var(--sf-red)',   name:'World Warrior Finals — Germany',   loc:'Nov 22 · then US Midwest Dec 6',             tags:['CC13 slots','World Warrior'],             tc:['var(--sf-gold)','var(--sf-muted)'],                   prize:'A Capcom Cup 13 seat per region',  warn:'',reg:'https://sf.esports.capcom.com/cpt/',stream:'https://www.twitch.tv/capcomfighters'},
    {mo:'Dec',dy:'13',yr:'2026',mc:'var(--sf-red)',   name:'World Warrior Finals — Japan · France/Monaco · US/CA East',loc:'Dec 13 · the last three seats',tags:['Last WW finals','CC13 slots'],      tc:['var(--sf-red)','var(--sf-gold)'],                       prize:'The field reaches 48',              warn:'',reg:'https://sf.esports.capcom.com/cpt/',stream:'https://www.twitch.tv/capcomfighters'},
    {mo:'Jan',dy:'10',yr:'2027',mc:'var(--sf-accent)',name:'SFL Pro-JP Playoffs',              loc:'Jan 10–11 · Grand Final Feb 23',              tags:['League','SFL WC berth'],                  tc:['var(--sf-accent)','var(--sf-muted)'],                  prize:'A place beside RED DUNES and 2GAME', warn:'',reg:'https://sf.esports.capcom.com/sfl/',stream:'https://www.twitch.tv/capcomfighters'},
    {mo:'Jan',dy:'15',yr:'2027',mc:'var(--sf-green)', name:'Evo Singapore 2027',               loc:'Marina Bay Sands · Jan 15–17',                tags:['New Evo','Lineup TBA'],                   tc:['var(--sf-green)','var(--sf-muted)'],                   prize:'Prize TBA',                          warn:'SF6 lineup not yet confirmed',reg:'https://www.start.gg/evo',stream:'https://www.twitch.tv/evo'},
    {mo:'Mar',dy:'10',yr:'2027',mc:'var(--sf-purple)',name:'Capcom Cup 13 · SFL World Championship',loc:'Ryogoku Kokugikan, Tokyo · Mar 10–14',      tags:['World Final','$1M first','48 players'],   tc:['var(--sf-purple)','var(--sf-gold)','var(--sf-muted)'],  prize:'$1,000,000 to the winner · ~$2.1M season',warn:'',reg:'https://sf.esports.capcom.com/cpt/',stream:'https://www.twitch.tv/capcomfighters'},
    {mo:'Apr',dy:'30',yr:'2027',mc:'var(--sf-gold)',  name:'Evo Japan 2027',                   loc:'Tokyo Big Sight · Apr 30 – May 2',            tags:['Evo Flagship','7,168 to beat'],           tc:['var(--sf-gold)','var(--sf-muted)'],                    prize:'TO-funded pool',                     warn:'Some sources list Apr 29 — check Evo',reg:'https://www.start.gg/evo',stream:'https://www.twitch.tv/evo'},
  ]
  const channels=[
    {name:'Capcom Fighters',sub:'Official Twitch · CPT live',       icon:'ti-brand-twitch', bg:'#6441a5',          url:'https://www.twitch.tv/capcomfighters'},
    {name:'Capcom Fighters',sub:'YouTube · VODs & highlights',       icon:'ti-brand-youtube',bg:'#FF0000',          url:'https://www.youtube.com/@CapcomFighters'},
    {name:'EVO Official',   sub:'Twitch · EVO Japan & Las Vegas',    icon:'ti-brand-twitch', bg:'#6441a5',          url:'https://www.twitch.tv/evo'},
    {name:'@CAPCOM_eSports',sub:'X · Schedules & live alerts',       icon:'ti-brand-x',      bg:'#000',             url:'https://twitter.com/CAPCOM_eSports'},
    {name:'Liquipedia SF6', sub:'Brackets · Results · Stats',        icon:'ti-chart-bar',    bg:'var(--sf-dark3)',  url:'https://liquipedia.net/fighters/Street_Fighter_6/Tournaments'},
    {name:'EventHubs SF6',  sub:'News · Tier lists · Frame data',    icon:'ti-news',         bg:'var(--sf-dark3)',  url:'https://www.eventhubs.com/news/sf6/'},
  ]
  const clips=[
    {bg:'linear-gradient(135deg,#1a0a2e,#2a1044)',title:'Capcom Cup 12 Grand Finals',      meta:'Mar 14, 2026 · Tokyo · Sahara wins',      sub:'Official VOD · $1,282,000 pool',        dur:'2:14:38',url:'https://www.youtube.com/@CapcomFighters'},
    {bg:'linear-gradient(135deg,#1a1000,#3a2200)',title:'Evo 2026 Grand Final — the Blanka mirror', meta:'Jun 28, 2026 · Las Vegas · MenaRD over Shigematsu', sub:'Official VOD · EVO', dur:'0:41:10',url:'https://www.youtube.com/@evo'},
    {bg:'linear-gradient(135deg,#102030,#0a1420)',title:'EWC 2026 Final — Craime, 15, takes it', meta:'Aug 1, 2026 · Paris · over Hibiki 5-2', sub:'Official VOD · Esports World Cup', dur:'0:52:00',url:'https://www.youtube.com/@CapcomFighters'},
    {bg:'linear-gradient(135deg,#2a1400,#120800)',title:'CEO 2026 Top 8 — Tokido wins', meta:'Aug 2026 · Orlando · over Booce Lee 3-2, 3-2', sub:'Official VOD · Capcom Fighters', dur:'1:30:00',url:'https://www.youtube.com/@CapcomFighters'},
    {bg:'linear-gradient(135deg,#0a1a0a,#1a3a1a)',title:'Arjun Gameplay Trailer — Year 4',   meta:'Oct 13, 2026 · newest fighter',            sub:'Official · Street Fighter',            dur:'0:02:30',url:'https://www.youtube.com/@StreetFighter'},
    {bg:'linear-gradient(135deg,#1a1400,#3a2c00)',title:'Yasmine Gameplay Trailer — Year 4', meta:'Aug 3, 2026 · Season 4 opener',              sub:'Official · Street Fighter',            dur:'0:02:20',url:'https://www.youtube.com/@StreetFighter'},
    {bg:'linear-gradient(135deg,#1a1a2e,#0a0a1a)',title:'EVO 2024 Finals — Punk wins',    meta:'Jul 21, 2024 · 5,265 entrants',          sub:'Official VOD · EVO',                    dur:'1:22:04',url:'https://www.youtube.com/@CapcomFighters'},
    {bg:'linear-gradient(135deg,#0a0a0a,#1a0000)',title:"Daigo's EWC Qualification",      meta:'2025 · SFL World Championship',           sub:'The Beast qualifies for $1M Riyadh',    dur:'0:52:18',url:'https://www.youtube.com/@CapcomFighters'},
    {bg:'linear-gradient(135deg,#001422,#002244)',title:'Justin Wong: 30 Years of FGC',   meta:'Career highlights · Still competing SF6', sub:'Living legend · New York City',          dur:'0:38:44',url:'https://www.youtube.com/@CapcomFighters'},
  ]
  return (
    <div>
      <div style={{ display:'flex', background:'var(--sf-dark3)', borderBottom:'1px solid var(--sf-border)', overflowX:'auto', padding:'0 8px', gap:2, marginBottom:16, borderRadius:'4px 4px 0 0' }}>
        {subTabs.map(t=><button key={t.id} onClick={()=>setSub(t.id as typeof sub)} style={{ padding:'8px 10px', fontFamily:'"Barlow Condensed"', fontSize:15, fontWeight:700, letterSpacing:0, textTransform:'uppercase', color:sub===t.id?'var(--sf-red)':'var(--sf-muted)', background:'none', border:'none', borderBottom:`2px solid ${sub===t.id?'var(--sf-red)':'transparent'}`, cursor:'pointer', whiteSpace:'nowrap', display:'flex', alignItems:'center', gap:4 }}><i className={`ti ${t.icon}`} style={{ fontSize:16 }}/>{t.label}</button>)}
      </div>
      {sub==='upcoming'&&(<>
        <div style={{ background:'rgba(232,28,42,0.05)', border:'1px solid rgba(232,28,42,0.16)', borderRadius:3, padding:'9px 12px', marginBottom:12, display:'flex', alignItems:'center', gap:9 }}>
          <div style={{ width:7, height:7, borderRadius:'50%', background:'var(--sf-red)', flexShrink:0 }} className="animate-blink"/>
          <div style={{ flex:1, fontSize:16, color:'var(--sf-red)' }}><strong>CPT 2026 — Premiers complete · World Warrior finals through Dec 13</strong> · @CAPCOM_eSports</div>
          <a href="https://www.twitch.tv/capcomfighters" target="_blank" rel="noopener" style={{ fontFamily:'"Barlow Condensed"', fontSize:15, fontWeight:700, letterSpacing:0, textTransform:'uppercase', padding:'5px 11px', background:'var(--sf-red)', color:'#fff', borderRadius:2, textDecoration:'none', flexShrink:0 }}>Watch</a>
        </div>
        <div style={{ background:'rgba(255,102,102,0.04)', border:'1px solid rgba(255,102,102,0.16)', borderRadius:3, padding:'9px 12px', marginBottom:12, fontSize:16, color:'#ccaaaa', lineHeight:1.55 }}>
          <strong style={{ color:'#ff6666' }}>Prize note:</strong> Capcom contributes $2,000 to Premier winners. EVO 2026 gets $0. Big money ($1M+) reserved for CC13 Japan 2027.
        </div>
        <SL>Nov 2026 → May 2027</SL><ST>Full Schedule</ST>
        {events.map((ev,i)=>(
          <div key={i} style={{ background:'var(--sf-dark2)', border:'1px solid var(--sf-border)', borderRadius:4, padding:'11px 12px', display:'flex', gap:10, alignItems:'flex-start', marginBottom:7 }}>
            <div style={{ display:'flex', flexDirection:'column', alignItems:'center', width:44, flexShrink:0, background:'var(--sf-dark3)', border:'1px solid var(--sf-border)', borderRadius:3, padding:'6px 3px' }}>
              <div style={{ fontFamily:'"Barlow Condensed"', fontSize:15, fontWeight:700, letterSpacing:0, textTransform:'uppercase', color:ev.mc }}>{ev.mo}</div>
              <div style={{ fontFamily:'"Barlow Condensed"', fontSize:20, fontWeight:900, color:'#fff', lineHeight:1 }}>{ev.dy}</div>
              <div style={{ fontFamily:'"Barlow Condensed"', fontSize:7, color:'var(--sf-muted)' }}>{ev.yr}</div>
            </div>
            <div style={{ flex:1 }}>
              <div style={{ fontFamily:'"Barlow Condensed"', fontSize:17, fontWeight:900, color:'#fff', textTransform:'uppercase', letterSpacing:0, lineHeight:1, marginBottom:2 }}>{ev.name}</div>
              <div style={{ fontSize:15, color:'var(--sf-muted)', marginBottom:4 }}>{ev.loc}</div>
              <div style={{ display:'flex', flexWrap:'wrap', gap:3, marginBottom:4 }}>{ev.tags.map((t,ti)=><span key={t} style={{ fontFamily:'"Barlow Condensed"', fontSize:15, fontWeight:700, textTransform:'uppercase', padding:'1px 5px', borderRadius:2, border:`1px solid ${ev.tc[ti]}`, color:ev.tc[ti] }}>{t}</span>)}</div>
              <div style={{ fontFamily:'"Barlow Condensed"', fontSize:17, fontWeight:700, color:'var(--sf-gold)' }}>{ev.prize}</div>
              {ev.warn&&<div style={{ fontFamily:'"Barlow Condensed"', fontSize:15, color:'#ff6666', marginTop:2 }}>{ev.warn}</div>}
            </div>
            <div style={{ display:'flex', flexDirection:'column', gap:4, flexShrink:0 }}>
              <a href={ev.reg} target="_blank" rel="noopener" style={{ fontFamily:'"Barlow Condensed"', fontSize:15, fontWeight:700, letterSpacing:0, textTransform:'uppercase', padding:'4px 9px', borderRadius:2, background:'var(--sf-red)', border:'1px solid var(--sf-red)', color:'#fff', textDecoration:'none', textAlign:'center' as const }}>Info</a>
              <a href={ev.stream} target="_blank" rel="noopener" style={{ fontFamily:'"Barlow Condensed"', fontSize:15, fontWeight:700, letterSpacing:0, textTransform:'uppercase', padding:'4px 9px', borderRadius:2, background:'none', border:'1px solid var(--sf-border)', color:'var(--sf-muted)', textDecoration:'none', textAlign:'center' as const }}>Stream</a>
            </div>
          </div>
        ))}
      </>)}
      {sub==='streams'&&(<>
        <SL>Official Channels</SL><ST>Where to Watch</ST>
        <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:7, marginBottom:14 }}>
          {channels.map((ch,i)=>(
            <a key={i} href={ch.url} target="_blank" rel="noopener" style={{ background:'var(--sf-dark2)', border:'1px solid var(--sf-border)', borderRadius:4, padding:10, display:'flex', alignItems:'center', gap:9, textDecoration:'none' }}>
              <div style={{ width:38, height:38, background:ch.bg, borderRadius:4, display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0 }}><i className={`ti ${ch.icon}`} style={{ color:'#fff', fontSize:16 }}/></div>
              <div><div style={{ fontFamily:'"Barlow Condensed"', fontSize:17, fontWeight:700, color:'#fff', textTransform:'uppercase', letterSpacing:0, lineHeight:1 }}>{ch.name}</div><div style={{ fontSize:15, color:'var(--sf-muted)', marginTop:1 }}>{ch.sub}</div></div>
              <i className="ti ti-external-link" style={{ marginLeft:'auto', color:'var(--sf-muted)', fontSize:17 }}/>
            </a>
          ))}
        </div>
      </>)}
      {sub==='clips'&&(<>
        <SL>CC12 · EVO 2025 · EVO 2024 · Legends</SL><ST>Tournament Highlights & VODs</ST>
        <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:9, marginBottom:14 }}>
          {clips.map((c,i)=>(
            <a key={i} href={c.url} target="_blank" rel="noopener" style={{ background:'var(--sf-dark2)', border:'1px solid var(--sf-border)', borderRadius:4, overflow:'hidden', textDecoration:'none', display:'block' }}>
              <div style={{ width:'100%', aspectRatio:'16/9', background:c.bg, display:'flex', alignItems:'center', justifyContent:'center', position:'relative' }}>
                <div style={{ width:36, height:36, borderRadius:'50%', background:'rgba(232,28,42,0.85)', display:'flex', alignItems:'center', justifyContent:'center' }}><i className="ti ti-player-play" style={{ color:'#fff', fontSize:18 }}/></div>
                <div style={{ position:'absolute', bottom:4, right:4, fontFamily:'"Barlow Condensed"', fontSize:15, fontWeight:700, padding:'1px 5px', background:'rgba(0,0,0,0.85)', borderRadius:2, color:'#fff' }}>{c.dur}</div>
              </div>
              <div style={{ padding:'8px 10px' }}>
                <div style={{ fontFamily:'"Barlow Condensed"', fontSize:16, fontWeight:700, color:'#fff', textTransform:'uppercase', letterSpacing:0, lineHeight:1.3, marginBottom:2 }}>{c.title}</div>
                <div style={{ fontSize:15, color:'var(--sf-muted)' }}>{c.meta}</div>
                <div style={{ fontSize:15, color:'var(--sf-red)', marginTop:1, fontFamily:'"Barlow Condensed"', fontWeight:600, textTransform:'uppercase' }}>{c.sub}</div>
              </div>
            </a>
          ))}
        </div>
        <div style={{ textAlign:'center' }}><a href="https://www.youtube.com/@CapcomFighters" target="_blank" rel="noopener" style={{ fontFamily:'"Barlow Condensed"', fontSize:16, fontWeight:700, letterSpacing:0, textTransform:'uppercase', padding:'9px 22px', background:'var(--sf-red)', color:'#fff', borderRadius:3, textDecoration:'none', display:'inline-block' }}>All VODs on YouTube →</a></div>
      </>)}
    </div>
  )
}

export function PlayersTab() {
  const [sel, setSel] = useState<string|null>(null)
  // Dec 30, 2026: rewritten from published results (evo.gg, Capcom, ESPN, Liquipedia). No made-up scores for real people.
  const players = [
    { key:'endingwalker', name:'EndingWalker', flag:'🇬🇧', team:'MOUZ', main:'Ryu / Ed', badge:'SFL Europe 2025 · 10-0', bc:'var(--sf-green)', bigStat:'10-0', bigLabel:'SFL Europe 2025', era:'Current',
      bio:'The British teenager who took third at Evo 2024 at 17, only his second Evo. In the 2025 league season in Europe he won every one of his ten matches with Ryu.',
      playstyle:'Patient. He waits, keeps his spacing, and lets you make the first mistake. Before Ryu he was known as the best Ed in Europe.',
      moment:'Ten wins, no losses, and first place in the group stage for MOUZ. NIP beat them in the grand final.',
      rivalry:'AngryBird. In that same grand final it was AngryBird who stopped him.',
      timeline:[{yr:'2022',ev:'Wins Ultimate Fighting Arena in Paris in Street Fighter V'},{yr:'2024',ev:'Third at Evo in Las Vegas'},{yr:'2025',ev:'Second at Red Bull Kumite, then a perfect league season'}],
      tags:['Patient neutral','Spacing','Punish first'], results:[{ev:'Evo 2024',char:'Ed',place:'3rd',prize:''},{ev:'SFL Europe 2025',char:'Ryu',place:'10-0',prize:'Group stage'}] },
    { key:'punk', name:'Punk', flag:'🇺🇸', team:'Shopify Rebellion', main:'Cammy', badge:'Evo 2024 Champion', bc:'var(--sf-gold)', bigStat:'1st', bigLabel:'Evo 2024', era:'Current',
      bio:'Victor Woodley, from Philadelphia. In 2024 he became the first American to win a singles Street Fighter championship at Evo, seven years after losing that same final to Tokido.',
      playstyle:'Reads and reactions. He makes you afraid to press a button, then walks in and takes the round.',
      moment:'Evo 2024 grand final against Big Bird: beaten 3-0, bracket reset, then he won the last set in the final game with Cammy.',
      rivalry:'Tokido, from the Evo 2017 final. And Big Bird, who is also his friend and training partner.',
      timeline:[{yr:'2017',ev:'Second at Evo, lost to Tokido'},{yr:'2023',ev:'Third at the first Evo for Street Fighter 6'},{yr:'2024',ev:'Evo champion with Cammy'},{yr:'2026',ev:'Second at Evo Japan, third at Evo France'}],
      tags:['Reads','Reactions','Pressure'], results:[{ev:'Evo 2024',char:'Cammy',place:'1st',prize:'Champion'},{ev:'Evo 2023',char:'',place:'3rd',prize:''},{ev:'Evo France 2026',char:'Cammy',place:'3rd',prize:''}] },
    { key:'tokido', name:'Tokido', flag:'🇯🇵', team:'VARREL', main:'JP', badge:'CEO 2026 Champion · Legend', bc:'var(--sf-purple)', bigStat:'CEO', bigLabel:'2026 Champ', era:'Legend',
      bio:'Hajime Taniguchi, one of the Five Gods of Japanese fighting games. Evo titles in three different games across fifteen years, and he still wins Premiers.',
      playstyle:'A student. He watches, adjusts between games, and comes back with a different plan.',
      moment:'Evo 2017: he came back to beat Punk in the final and win Street Fighter V.',
      rivalry:'Punk. The 2017 final is where it starts.',
      timeline:[{yr:'2002',ev:'Evo champion, Capcom vs. SNK 2'},{yr:'2007',ev:'Evo champion, Super Turbo'},{yr:'2017',ev:'Evo champion, Street Fighter V'},{yr:'2026',ev:'Wins the Street Fighter League world title with REJECT, then CEO'}],
      tags:['Adaptation','Study','Zoning'], results:[{ev:'CEO 2026',char:'JP',place:'1st',prize:'Champion'},{ev:'Evo 2017',char:'Akuma',place:'1st',prize:'Champion'}] },
    { key:'menard', name:'MenaRD', flag:'🇩🇴', team:'WBG RB', main:'Blanka', badge:'Evo 2026 Champion · 4 Evo titles', bc:'var(--sf-gold)', bigStat:'4×', bigLabel:'Evo titles', era:'Current',
      bio:'Saul Mena II, from the Dominican Republic. Evo Japan 2024, Evo Japan 2025, Las Vegas 2025, Las Vegas 2026. Two Capcom Cups besides. The first Street Fighter player to win Capcom Cup, Red Bull Kumite, Evo Japan and Evo.',
      playstyle:'He made people take Blanka seriously. Tricky, loud, and calm when the set gets close.',
      moment:'Evo 2026: a Blanka against Blanka grand final. Shigematsu reset the bracket and MenaRD answered 3-0.',
      rivalry:'AngryBird, a dear friend. Their 2023 Evo final went to a reset.',
      timeline:[{yr:'2017',ev:'Wins his first Capcom Cup'},{yr:'2023',ev:'Wins Capcom Cup IX, second at Evo'},{yr:'2024',ev:'Evo Japan champion'},{yr:'2025',ev:'Evo Japan again, then Evo Las Vegas'},{yr:'2026',ev:'Evo Las Vegas, his fourth'}],
      tags:['Mind games','Blanka','Calm in finals'], results:[{ev:'Evo 2026',char:'Blanka',place:'1st',prize:'Champion'},{ev:'Evo 2025',char:'Blanka',place:'1st',prize:'Champion'},{ev:'Evo Japan 2025',char:'',place:'1st',prize:'Champion'}] },
    { key:'daigo', name:'Daigo Umehara', flag:'🇯🇵', team:'REJECT', main:'Ryu/Ken', badge:'The Beast · CC13 qualified', bc:'var(--sf-red)', bigStat:'6', bigLabel:'Evo titles', era:'Legend',
      bio:'The most famous player in fighting games. Six Evo titles between 2003 and 2010, in three different games, and he never stopped competing.',
      playstyle:'Fundamentals. Good spacing, no wasted buttons, and the nerve to wait.',
      moment:'Evo Moment 37, 2004: with a sliver of life left, his Ken parried all fifteen hits of Justin Wong’s Chun-Li super and won the round.',
      rivalry:'Justin Wong. One clip tied their names together for good.',
      timeline:[{yr:'1998',ev:'Wins the Street Fighter Alpha 3 world championship'},{yr:'2003',ev:'First two Evo titles'},{yr:'2004',ev:'Moment 37'},{yr:'2009',ev:'Evo champion, Street Fighter IV'},{yr:'2010',ev:'Evo champion, Super Street Fighter IV'},{yr:'2025',ev:'Joins REJECT'}],
      tags:['Fundamentals','Parry','Patience'], results:[{ev:'Evo 2009',char:'Ryu',place:'1st',prize:'Champion'},{ev:'Evo 2010',char:'Ryu',place:'1st',prize:'Champion'}] },
    { key:'justinwong', name:'Justin Wong', flag:'🇺🇸', team:'', main:'Various', badge:'9 Evo titles · Legend', bc:'#0066cc', bigStat:'9', bigLabel:'Evo titles', era:'Legend',
      bio:'Nine Evo titles, seven of them in Marvel vs. Capcom 2. He was also on the other side of the most famous parry ever filmed, and he has always been a good sport about it.',
      playstyle:'Reads built from more than twenty years of tournaments, in almost every game there is.',
      moment:'Evo 2014: his ninth title, in Ultimate Marvel vs. Capcom 3.',
      rivalry:'Daigo. Moment 37 in 2004, then the first Street Fighter IV final at Evo in 2009. Daigo won both.',
      timeline:[{yr:'2001',ev:'Wins Battle by the Bay, the tournament that became Evo'},{yr:'2004',ev:'Moment 37, on the wrong end of it'},{yr:'2009',ev:'Evo champion, 3rd Strike'},{yr:'2010',ev:'Joins Evil Geniuses'},{yr:'2014',ev:'Evo champion, Ultimate Marvel 3'}],
      tags:['Reads','Every game','Marvel'], results:[{ev:'Evo 2009',char:'',place:'2nd',prize:'Street Fighter IV'},{ev:'Evo 2014',char:'',place:'1st',prize:'Ultimate Marvel 3'}] },
    { key:'angrybird', name:'AngryBird', flag:'🇦🇪', team:'', main:'Ken / Ryu / Akuma', badge:'Evo 2023 Champion', bc:'var(--sf-green)', bigStat:'1st', bigLabel:'Evo 2023', era:'Current',
      bio:'The first Evo champion of Street Fighter 6, from the United Arab Emirates. He won it with Ken out of more than 7,000 players.',
      playstyle:'Clean and steady. He changes fighters when the match asks for it.',
      moment:'Evo 2023 grand final: MenaRD reset the bracket 3-2 and AngryBird took the last set 3-1.',
      rivalry:'MenaRD, his friend. And EndingWalker, whom he stopped in the 2025 league final.',
      timeline:[{yr:'2018',ev:'Wins Ultimate Fighting Arena in Paris'},{yr:'2023',ev:'Evo champion with Ken'},{yr:'2025',ev:'League champion in Europe with NIP'},{yr:'2026',ev:'Third at Ultimate Fighting Arena'}],
      tags:['Steady','Ken','Good sport'], results:[{ev:'Evo 2023',char:'Ken',place:'1st',prize:'Champion'},{ev:'UFA 2026',char:'Ryu / Akuma',place:'3rd',prize:''}] },
    { key:'nuckledu', name:'NuckleDu', flag:'🇺🇸', team:'', main:'Guile', badge:'Capcom Cup 2016 Champion', bc:'#4a7a4a', bigStat:'1st', bigLabel:'Capcom Cup 2016', era:'Legend',
      bio:'Du Dang. At 20 he won Capcom Cup 2016 without losing a set, the first American to do it and the first world champion of Street Fighter V.',
      playstyle:'Charge characters. Sonic Booms to make you move, and an answer waiting where you land.',
      moment:'Capcom Cup 2016: Guile and R. Mika, an all-American final against Ricki Ortiz, and $230,000.',
      rivalry:'Tokido, whom he beat at the 2016 North American regional finals.',
      timeline:[{yr:'2016',ev:'Capcom Cup champion'},{yr:'2018',ev:'Returns to the Capcom Cup'},{yr:'2026',ev:'Back on the Capcom Cup stage in Tokyo'}],
      tags:['Guile','Charge','Defense'], results:[{ev:'Capcom Cup 2016',char:'Guile / R. Mika',place:'1st',prize:'$230,000'}] },
    { key:'sahara', name:'Sahara', flag:'🇯🇵', team:'Good 8 Squad', main:'Ed', badge:'Capcom Cup 12 Champion · $1M', bc:'var(--sf-gold)', bigStat:'$1M', bigLabel:'CC12 Champion', era:'Current',
      bio:'Came over from Fortnite and Valorant, turned pro in 2025, and won Capcom Cup on his first try at 21.',
      playstyle:'Works harder than anyone in the room. His Ed controls space with Psycho Flicker and closes out in the corner.',
      moment:'Capcom Cup 12 final, March 14, 2026: he lost the first game to Kilzyou, then won five in a row for $1,000,000.',
      rivalry:'Kilzyou, who tried Mai and then Cammy against him in that final.',
      timeline:[{yr:'2024',ev:'Starts competing in Street Fighter 6'},{yr:'2025',ev:'Joins Good 8 Squad, rookie of the year in the Japanese league'},{yr:'2026',ev:'Capcom Cup 12 champion'}],
      tags:['Ed','Practice','Corner'], results:[{ev:'Capcom Cup 12',char:'Ed',place:'1st',prize:'$1,000,000'}] },
    { key:'kawano', name:'Kawano', flag:'🇯🇵', team:'Good 8 Squad', main:'Akuma', badge:'Evo 2022 Champion', bc:'var(--sf-accent)', bigStat:'1st', bigLabel:'Evo 2022', era:'Current',
      bio:'Evo 2022 champion in Street Fighter V, then second at the first Esports World Cup for Street Fighter 6 in 2024, worth $140,000.',
      playstyle:'Attack. His Akuma has the least health on the screen and plays as if you do.',
      moment:'Esports World Cup 2024: all the way to the final in Riyadh.',
      rivalry:'His own teammate Sahara is the newest champion on Good 8 Squad.',
      timeline:[{yr:'2021',ev:'Wins Topanga Championship 3, joins Good 8 Squad'},{yr:'2022',ev:'Evo champion'},{yr:'2024',ev:'Second at the Esports World Cup, league world champion'}],
      tags:['Akuma','Attack','Risk'], results:[{ev:'Evo 2022',char:'',place:'1st',prize:'Street Fighter V'},{ev:'EWC 2024',char:'',place:'2nd',prize:'$140,000'}] },
    { key:'nemo', name:'Nemo', flag:'🇯🇵', team:'Saishunkan Sol Kumamoto', main:'M. Bison', badge:'Coach · Evo top 6', bc:'#ff7a66', bigStat:'Top 6', bigLabel:'Evo 2024', era:'Legend',
      bio:'Naoki Nemoto. Long-time captain in the Japanese league, and this season its coach. Top 8 at Evo 2023, top 6 at Evo 2024.',
      playstyle:'Creative, a little chaotic, and hard to prepare for.',
      moment:'Evo 2024: fifth in the world in a field of more than 5,000.',
      rivalry:'Itabashi Zangief. They captained the two sides at Tokyo Fight Salon 2025, and Nemo’s side won.',
      timeline:[{yr:'2016',ev:'Top 8 at Evo in Street Fighter V'},{yr:'2023',ev:'Second at Evo Japan, top 8 at Evo'},{yr:'2024',ev:'Top 6 at Evo'},{yr:'2026',ev:'Coaches Saishunkan Sol Kumamoto'}],
      tags:['Creative','Captain','Coach'], results:[{ev:'Evo 2024',char:'',place:'5th',prize:''},{ev:'Evo Japan 2023',char:'',place:'2nd',prize:'Street Fighter V'}] },
    { key:'fuudo', name:'Fuudo', flag:'🇯🇵', team:'REJECT', main:'Ed', badge:'Blink Respawn 2025 Champion', bc:'#CC6600', bigStat:'2×', bigLabel:'Evo titles', era:'Legend',
      bio:'Two Evo titles in two different games, and a league world championship with REJECT in 2026. In Street Fighter 6 he went from Dhalsim to Dee Jay to Ed as the game changed.',
      playstyle:'Practical. He plays whatever is strong and knows why it is strong.',
      moment:'Evo 2011: champion in Super Street Fighter IV Arcade Edition.',
      rivalry:'Infiltration, who beat him in the Evo 2016 final.',
      timeline:[{yr:'2011',ev:'Evo champion, Super Street Fighter IV'},{yr:'2012',ev:'Evo champion, Virtua Fighter 5'},{yr:'2016',ev:'Second at Evo'},{yr:'2025',ev:'Wins Blink Respawn'},{yr:'2026',ev:'League world champion with REJECT'}],
      tags:['Practical','Spacing','Two games'], results:[{ev:'Evo 2011',char:'Fei Long',place:'1st',prize:'Champion'},{ev:'Evo 2016',char:'R. Mika',place:'2nd',prize:''}] },
  ]
  const active = sel ? players.find(p=>p.key===sel) : null
  return (
    <div>
      <SL>CPT 2026 · Current players and FGC legends</SL><ST>Elite Player Dossiers</ST>
      <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(130px,1fr))', gap:8, marginBottom:16 }}>
        {players.map(p=>(
          <div key={p.key} onClick={()=>setSel(sel===p.key?null:p.key)} style={{ background:'var(--sf-dark2)', border:`2px solid ${sel===p.key?'var(--sf-red)':'var(--sf-border)'}`, borderRadius:4, overflow:'hidden', cursor:'pointer', transition:'border-color 0.15s' }}>
            <div style={{ width:'100%', aspectRatio:'1', overflow:'hidden', background:'#1a1a2e' }}>
              <img src={`/players/s/${p.key}.webp`} alt={p.name} style={{ width:'100%', height:'100%', objectFit:'cover', objectPosition:'top center' }} onError={(e)=>{ const t=e.target as HTMLImageElement; t.style.display='none'; t.parentElement!.innerHTML=PLAYER_PORTRAITS[p.key]||''; }}/>
            </div>
            <div style={{ padding:'8px 9px' }}>
              <div style={{ fontFamily:'"Barlow Condensed"', fontSize:17, fontWeight:700, color:'#fff', textTransform:'uppercase', letterSpacing:0, lineHeight:1, marginBottom:2 }}>{p.name}</div>
              <div style={{ fontSize:15, color:'var(--sf-muted)' }}>{p.flag} · {p.main}</div>
              <span style={{ fontFamily:'"Barlow Condensed"', fontSize:15, fontWeight:700, padding:'1px 5px', borderRadius:2, border:`1px solid ${p.bc}`, color:p.bc, display:'inline-block', marginTop:4 }}>{p.era}</span>
            </div>
          </div>
        ))}
      </div>
      {active && (
        <div style={{ background:'var(--sf-dark2)', border:'2px solid var(--sf-red)', borderRadius:4, overflow:'hidden', marginBottom:12 }}>
          <div style={{ background:'var(--sf-dark3)', borderBottom:'1px solid var(--sf-border)', display:'flex', gap:0, alignItems:'stretch' }}>
            <div style={{ width:120, height:120, flexShrink:0, overflow:'hidden', background:'#1a1a2e' }}>
              <img src={`/players/s/${active.key}.webp`} alt={active.name} style={{ width:'100%', height:'100%', objectFit:'cover', objectPosition:'top center' }} onError={(e)=>{ const t=e.target as HTMLImageElement; t.style.display='none'; t.parentElement!.innerHTML=PLAYER_PORTRAITS[active.key]||''; }}/>
            </div>
            <div style={{ flex:1, padding:'12px 14px', display:'flex', flexDirection:'column', justifyContent:'space-between' }}>
              <div>
                <div style={{ fontFamily:'"Barlow Condensed"', fontSize:20, fontWeight:900, color:'#fff', textTransform:'uppercase', lineHeight:1 }}>{active.name}</div>
                <div style={{ fontFamily:'"Barlow Condensed"', fontSize:15, color:'var(--sf-muted)', textTransform:'uppercase', letterSpacing:0, marginTop:2 }}>{active.team&&`${active.team} · `}{active.flag} · {active.main}</div>
                <span style={{ fontFamily:'"Barlow Condensed"', fontSize:15, fontWeight:700, letterSpacing:0, textTransform:'uppercase', padding:'2px 7px', borderRadius:2, border:`1px solid ${active.bc}`, color:active.bc, display:'inline-block', marginTop:6 }}>{active.badge}</span>
              </div>
              <div style={{ marginTop:8 }}>
                <div style={{ fontFamily:'"Barlow Condensed"', fontSize:22, fontWeight:900, color:'var(--sf-red)', lineHeight:1 }}>{active.bigStat}</div>
                <div style={{ fontSize:15, color:'var(--sf-muted)', textTransform:'uppercase' }}>{active.bigLabel}</div>
              </div>
            </div>
          </div>
          <div style={{ padding:'11px 14px' }}>
            <p style={{ fontSize:17, color:'#d5d3e0', lineHeight:1.65, marginBottom:9 }}>{active.bio}</p>
            {(active as any).playstyle && (
              <div style={{ marginBottom:10, padding:'9px 11px', background:'rgba(0,212,255,0.04)', border:'1px solid rgba(0,212,255,0.14)', borderRadius:3 }}>
                <div style={{ fontFamily:'"Barlow Condensed"', fontSize:15, fontWeight:700, letterSpacing:0, textTransform:'uppercase', color:'var(--sf-accent)', marginBottom:4 }}>Playstyle</div>
                <p style={{ fontSize:16, color:'#d5d3e0', lineHeight:1.6, margin:0 }}>{(active as any).playstyle}</p>
              </div>
            )}
            {(active as any).moment && (
              <div style={{ marginBottom:10, padding:'9px 11px', background:'rgba(245,166,35,0.04)', border:'1px solid rgba(245,166,35,0.14)', borderRadius:3 }}>
                <div style={{ fontFamily:'"Barlow Condensed"', fontSize:15, fontWeight:700, letterSpacing:0, textTransform:'uppercase', color:'var(--sf-gold)', marginBottom:4 }}>Signature Moment</div>
                <p style={{ fontSize:16, color:'#d5d3e0', lineHeight:1.6, margin:0 }}>{(active as any).moment}</p>
              </div>
            )}
            {(active as any).rivalry && (
              <div style={{ marginBottom:10, padding:'9px 11px', background:'rgba(232,28,42,0.04)', border:'1px solid rgba(232,28,42,0.14)', borderRadius:3 }}>
                <div style={{ fontFamily:'"Barlow Condensed"', fontSize:15, fontWeight:700, letterSpacing:0, textTransform:'uppercase', color:'var(--sf-red)', marginBottom:4 }}>Key Rivalry</div>
                <p style={{ fontSize:16, color:'#d5d3e0', lineHeight:1.6, margin:0 }}>{(active as any).rivalry}</p>
              </div>
            )}
            {(active as any).timeline && (
              <div style={{ marginBottom:10 }}>
                <div style={{ fontFamily:'"Barlow Condensed"', fontSize:15, fontWeight:700, letterSpacing:0, textTransform:'uppercase', color:'var(--sf-muted)', marginBottom:6 }}>Career Timeline</div>
                <div style={{ position:'relative', paddingLeft:16 }}>
                  <div style={{ position:'absolute', left:4, top:0, bottom:0, width:1, background:'var(--sf-border)' }}/>
                  {(active as any).timeline.map((t: any, ti: number)=>(
                    <div key={ti} style={{ display:'flex', gap:8, marginBottom:5, position:'relative' }}>
                      <div style={{ position:'absolute', left:-12, top:5, width:6, height:6, borderRadius:'50%', background:'var(--sf-red)', flexShrink:0 }}/>
                      <div style={{ fontFamily:'"Barlow Condensed"', fontSize:15, fontWeight:700, color:'var(--sf-red)', flexShrink:0, width:36 }}>{t.yr}</div>
                      <div style={{ fontSize:16, color:'var(--sf-muted)', lineHeight:1.4 }}>{t.ev}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}
            <div style={{ display:'flex', flexWrap:'wrap', gap:3, marginBottom:9 }}>{active.tags.map((t: string)=><span key={t} style={{ fontFamily:'"Barlow Condensed"', fontSize:15, fontWeight:700, textTransform:'uppercase', padding:'1px 6px', border:'1px solid var(--sf-border)', borderRadius:2, color:'var(--sf-muted)' }}>{t}</span>)}</div>
            <div style={{ fontFamily:'"Barlow Condensed"', fontSize:15, fontWeight:700, letterSpacing:0, textTransform:'uppercase', color:'var(--sf-muted)', marginBottom:5 }}>Career Results</div>
            <div style={{ background:'var(--sf-dark3)', borderRadius:3, overflow:'hidden', marginBottom:8 }}>
              {active.results.map((r: any,ri: number)=>(
                <div key={ri} style={{ display:'grid', gridTemplateColumns:'90px 1fr auto auto', gap:7, padding:'6px 9px', borderBottom:ri<active.results.length-1?'1px solid var(--sf-border)':'none', alignItems:'center' }}>
                  <div style={{ fontFamily:'"Barlow Condensed"', fontSize:15, fontWeight:700, color:'#fff', textTransform:'uppercase' }}>{r.ev}</div>
                  <div style={{ fontSize:15, color:'var(--sf-muted)' }}>{r.char}</div>
                  <div style={{ fontFamily:'"Barlow Condensed"', fontSize:16, fontWeight:700, color:'var(--sf-gold)' }}>{r.place}</div>
                  <div style={{ fontFamily:'"Barlow Condensed"', fontSize:15, fontWeight:700, color:'var(--sf-green)' }}>{r.prize}</div>
                </div>
              ))}
            </div>
            <button onClick={()=>setSel(null)} style={{ fontSize:16, fontFamily:'"Barlow Condensed"', fontWeight:700, letterSpacing:0, textTransform:'uppercase', padding:'5px 12px', border:'1px solid var(--sf-border)', borderRadius:2, background:'transparent', color:'var(--sf-muted)', cursor:'pointer' }}>Close ✕</button>
          </div>
        </div>
      )}
    </div>
  )
}

export function ResultsTab() {
  const events = [
    { name:'Evo France 2026', meta:'Oct 9–11, 2026 · Nice · final CPT Premier · 1,075+ entrants', prize:'CC13 slot', url:'https://www.eventhubs.com/news/2026/oct/09/evo-france-2026-results/', results:[
      { pos:'1st', pc:'var(--sf-gold)', player:'DualKevin', char:'Rashid', country:'🇯🇵', prize:'Capcom Cup 13', note:'' },
      { pos:'2nd', pc:'#ccc', player:'Tachikawa', char:'C. Viper', country:'🇯🇵', prize:'', note:'' },
      { pos:'3rd', pc:'#cd7f32', player:'Punk', char:'Cammy', country:'🇺🇸', prize:'', note:'' },
      { pos:'Note', pc:'#888', player:'Kobayan 4th · Problem X and Hinao 5th · Dogura, Lexx 7th', char:'', country:'', prize:'', note:'EventHubs' },
    ] },
    { name:'Ultimate Fighting Arena 2026', meta:'Sep 2026 · Paris · CPT Premier', prize:'CC13 slot', url:'https://www.eventhubs.com/news/2026/sep/11/ultimate-fighting-arena-2026-results/', results:[
      { pos:'1st', pc:'var(--sf-gold)', player:'NoahTheProdigy', char:'Luke', country:'🇺🇸', prize:'Capcom Cup 13', note:'' },
      { pos:'2nd', pc:'#ccc', player:'Higuchi', char:'Guile', country:'🇯🇵', prize:'', note:'' },
      { pos:'3rd', pc:'#cd7f32', player:'AngryBird', char:'Ryu / Akuma', country:'🇦🇪', prize:'', note:'' },
    ] },
    { name:'CEO 2026', meta:'Aug 2026 · Orlando · CPT Premier · 1,100+ entrants', prize:'CC13 slot', url:'https://www.eventhubs.com/news/2026/aug/14/ceo-2026-results/', results:[
      { pos:'1st', pc:'var(--sf-gold)', player:'Tokido', char:'JP', country:'🇯🇵', prize:'Champion', note:'' },
      { pos:'2nd', pc:'#ccc', player:'Booce Lee', char:'Terry', country:'🇵🇭', prize:'Capcom Cup 13', note:'' },
      { pos:'3rd', pc:'#cd7f32', player:'Micky', char:'Mai / Cammy', country:'🇯🇵', prize:'', note:'' },
    ] },
    { name:'Esports World Cup 2026', meta:'Jul–Aug 2026 · Paris · 269-player LCQ', prize:'$250,000 first', url:'https://esportsworldcup.com/en/press-releases/craime-claims-sf6-at-ewc26-title', results:[
      { pos:'1st', pc:'var(--sf-gold)', player:'Craime (age 15)', char:'Ryu', country:'🇨🇱', prize:'$250,000 · CC13', note:'' },
      { pos:'2nd', pc:'#ccc', player:'Hibiki', char:'Lily', country:'🇯🇵', prize:'', note:'from the LCQ' },
      { pos:'3rd', pc:'#cd7f32', player:'Hinao', char:'Sagat', country:'🇯🇵', prize:'$70,000', note:'' },
      { pos:'Note', pc:'#888', player:'Craime beat MenaRD 5-3 and Yamaguchi on the way — youngest EWC champion ever', char:'', country:'', prize:'', note:'EWC' },
    ] },
    { name:'BAM 16', meta:'Jul 10–12, 2026 · Melbourne · first Australian CPT Premier', prize:'CC13 slot', url:'https://www.eventhubs.com/news/2026/jul/09/battle-arena-melbourne-16-results/', results:[
      { pos:'1st', pc:'var(--sf-gold)', player:'Hinao', char:'Ryu / Sagat', country:'🇯🇵', prize:'Capcom Cup 13', note:'' },
      { pos:'2nd', pc:'#ccc', player:'Cosa', char:'Akuma', country:'🇯🇵', prize:'', note:'' },
      { pos:'3rd', pc:'#cd7f32', player:'Micky', char:'Mai', country:'🇯🇵', prize:'', note:'' },
    ] },
    { name:'Evo 2026', meta:'Jun 26–28, 2026 · Las Vegas · 2,414 entrants', prize:'CC13 slot', url:'https://www.eventhubs.com/news/2026/jun/26/evo-2026-results/', results:[
      { pos:'1st', pc:'var(--sf-gold)', player:'MenaRD', char:'Blanka / M. Bison', country:'🇩🇴', prize:'Evo Champion · 4th title', note:'' },
      { pos:'2nd', pc:'#ccc', player:'Shigematsu', char:'Blanka', country:'🇯🇵', prize:'Capcom Cup 13', note:'won set 1, reset' },
      { pos:'3rd', pc:'#cd7f32', player:'Kilzyou', char:'Mai / Juri', country:'🇫🇷', prize:'', note:'' },
      { pos:'Note', pc:'#888', player:'First Blanka mirror grand final in SF6 Evo history · Craime 4th · Tantanmen, Dogura 5th', char:'', country:'', prize:'', note:'EventHubs' },
    ] },
    { name:'Blink Respawn 2026', meta:'Jun 5–7, 2026 · Santo Domingo · CPT Premier', prize:'CC13 slot', url:'https://sf.esports.capcom.com/cpt-news/c15944/', results:[
      { pos:'1st', pc:'var(--sf-gold)', player:'MenaRD', char:'Blanka', country:'🇩🇴', prize:'Capcom Cup 13 · home win', note:'' },
      { pos:'2nd', pc:'#ccc', player:'NoahTheProdigy', char:'Luke', country:'🇺🇸', prize:'', note:'' },
      { pos:'3rd', pc:'#cd7f32', player:'Punk', char:'Cammy', country:'🇺🇸', prize:'', note:'' },
    ] },
    { name:'Combo Breaker 2026', meta:'May 22–24, 2026 · Schaumburg, IL · CPT Premier', prize:'CC13 slot', url:'https://www.shacknews.com/article/149278/combo-breaker-2026-winners-top-8', results:[
      { pos:'1st', pc:'var(--sf-gold)', player:'Xiao Hai', char:'Mai / M. Bison', country:'🇨🇳', prize:'Capcom Cup 13', note:'' },
      { pos:'2nd', pc:'#ccc', player:'Hinao', char:'Sagat', country:'🇯🇵', prize:'', note:'' },
      { pos:'3rd', pc:'#cd7f32', player:'Jr.', char:'Zangief', country:'🇺🇸', prize:'', note:'' },
    ] },
    { name:'Evo Japan 2026', meta:'May 2026 · Tokyo · 7,168 entrants — Guinness World Record', prize:'CC13 slot', url:'https://evo.gg/news/yamaguchi-takes-biggest-street-fighter-tournament-ever-at-evo-japan-2026', results:[
      { pos:'1st', pc:'var(--sf-gold)', player:'Yamaguchi', char:'Mai', country:'🇯🇵', prize:'Capcom Cup 13', note:'' },
      { pos:'2nd', pc:'#ccc', player:'Punk', char:'Cammy', country:'🇺🇸', prize:'', note:'3-1 final' },
      { pos:'3rd', pc:'#cd7f32', player:'Higuchi', char:'Guile', country:'🇯🇵', prize:'', note:'' },
    ] },
    { name:'Capcom Cup 12', meta:'Mar 11–15, 2026 · Ryogoku Kokugikan, Tokyo · 48 players', prize:'$1,000,000 first', url:'https://players.com.ua/en/news/capcom-cup-12-finished-sahara-wins-the-title-and-1-million-prize/', results:[
      { pos:'1st', pc:'var(--sf-gold)', player:'Sahara', char:'Ed', country:'🇯🇵', prize:'$1,000,000', note:'5-1 final' },
      { pos:'2nd', pc:'#ccc', player:'Kilzyou', char:'Mai', country:'🇫🇷', prize:'', note:'' },
      { pos:'3rd', pc:'#cd7f32', player:'Blaz', char:'Sagat / Jamie', country:'🇨🇱', prize:'', note:'Higuchi 4th' },
    ] },
    { name:'EVO 2025', meta:'Aug 1–3, 2025 · Las Vegas · 4,242 entrants', prize:'Champion crowned', url:'https://www.start.gg/evo', results:[
      { pos:'1st', pc:'var(--sf-gold)', player:'MenaRD', char:'TBC', country:'🇩🇴', prize:'EVO Champion', note:'' },
      { pos:'Info', pc:'#888', player:'4,242 entrants · MenaRD beat Kakeru 3-0', char:'', country:'', prize:'', note:'start.gg' },
    ] },
    { name:'EVO 2024', meta:'Jul 19–21, 2024 · Las Vegas · 5,265 entrants', prize:'Champion crowned', url:'https://www.start.gg/evo', results:[
      { pos:'1st', pc:'var(--sf-gold)', player:'Punk', char:'Cammy', country:'🇺🇸', prize:'EVO Champion', note:'' },
      { pos:'Info', pc:'#888', player:'5,265 entrants in Street Fighter 6 · 10,240 across all of Evo', char:'', country:'', prize:'', note:'start.gg' },
    ] },
    { name:'EVO 2023 — SF6 World Premiere', meta:'Aug 4–6, 2023 · Las Vegas · First EVO for Street Fighter 6', prize:'History made', url:'https://liquipedia.net/fighters/Street_Fighter_6/Tournaments', results:[
      { pos:'1st', pc:'var(--sf-gold)', player:'AngryBird', char:'Ken', country:'🇦🇪', prize:'First SF6 EVO Champ', note:'' },
      { pos:'Info', pc:'#888', player:'7,083 entrants in Street Fighter 6 · First-ever SF6 EVO champion · Middle Eastern FGC on world stage', char:'', country:'', prize:'', note:'Full story' },
    ] },
  ]
  return (
    <div>
      <SL>Full match history</SL><ST>Results Hub</ST>
      {events.map((ev,i)=>(
        <div key={i} style={{ background:'var(--sf-dark2)', border:'1px solid var(--sf-border)', borderRadius:4, overflow:'hidden', marginBottom:9 }}>
          <div style={{ background:'var(--sf-dark3)', borderBottom:'1px solid var(--sf-border)', padding:'10px 12px', display:'flex', alignItems:'center', gap:10 }}>
            <div style={{ flex:1 }}>
              <div style={{ fontFamily:'"Barlow Condensed"', fontSize:18, fontWeight:900, color:'#fff', textTransform:'uppercase', letterSpacing:0 }}>{ev.name}</div>
              <div style={{ fontSize:15, color:'var(--sf-muted)', marginTop:1 }}>{ev.meta}</div>
            </div>
            <div style={{ fontFamily:'"Barlow Condensed"', fontSize:17, fontWeight:700, color:'var(--sf-gold)', flexShrink:0 }}>{ev.prize}</div>
          </div>
          <table style={{ width:'100%', borderCollapse:'collapse' }}>
            <thead><tr>{['Pos','Player','Main','','Prize',''].map((h,hi)=><th key={hi} style={{ textAlign:'left', padding:'6px 12px', fontFamily:'"Barlow Condensed"', fontSize:15, fontWeight:700, letterSpacing:0, textTransform:'uppercase', color:'var(--sf-muted)', borderBottom:'1px solid var(--sf-border)' }}>{h}</th>)}</tr></thead>
            <tbody>
              {ev.results.map((r,ri)=>r.pos==='Note' ? <tr key={ri}><td colSpan={6} style={{ padding:'10px 12px', fontSize:17, lineHeight:1.45 }}>{r.player}</td></tr> : (
                <tr key={ri}>
                  <td style={{ padding:'8px 12px', borderBottom:ri<ev.results.length-1?'1px solid var(--sf-border)':'none' }}><span style={{ fontFamily:'"Barlow Condensed"', fontSize:17, fontWeight:900, color:r.pc }}>{r.pos}</span></td>
                  <td style={{ padding:'8px 12px', borderBottom:ri<ev.results.length-1?'1px solid var(--sf-border)':'none' }}><span style={{ fontFamily:'"Barlow Condensed"', fontSize:17, fontWeight:700, color:'#fff', textTransform:'uppercase' }}>{r.player}</span></td>
                  <td style={{ padding:'8px 12px', borderBottom:ri<ev.results.length-1?'1px solid var(--sf-border)':'none', fontSize:15, color:'var(--sf-muted)' }}>{r.char}</td>
                  <td style={{ padding:'8px 12px', borderBottom:ri<ev.results.length-1?'1px solid var(--sf-border)':'none', fontSize:17 }}>{r.country}</td>
                  <td style={{ padding:'8px 12px', borderBottom:ri<ev.results.length-1?'1px solid var(--sf-border)':'none' }}><span style={{ fontFamily:'"Barlow Condensed"', fontSize:16, fontWeight:700, color:'var(--sf-gold)' }}>{r.prize}</span></td>
                  <td style={{ padding:'8px 12px', borderBottom:ri<ev.results.length-1?'1px solid var(--sf-border)':'none' }}>{r.note && <a href={ev.url} target="_blank" rel="noopener" style={{ fontFamily:'"Barlow Condensed"', fontSize:15, fontWeight:700, textTransform:'uppercase', color:'var(--sf-accent)', textDecoration:'none' }}>{r.note} ↗</a>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ))}
      <a href="https://liquipedia.net/fighters/Street_Fighter_6/Tournaments" target="_blank" rel="noopener" style={{ fontFamily:'"Barlow Condensed"', fontSize:15, fontWeight:700, letterSpacing:0, textTransform:'uppercase', padding:'6px 12px', background:'var(--sf-red)', border:'none', borderRadius:3, color:'#fff', textDecoration:'none', display:'inline-block' }}>All results on Liquipedia ↗</a>
    </div>
  )
}
