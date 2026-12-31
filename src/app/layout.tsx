import type { Metadata } from 'next'
import { Toaster } from 'react-hot-toast'
import './globals.css'
import './fight.css'
import BookBridge from '@/components/BookBridge'

export const metadata: Metadata = {
  title: 'Dojo Dispatch — SF6 AI Strategy Hub',
  description: 'The complete Street Fighter 6 platform. AI Sensei, live meta, CPT 2026 events, player profiles, daily quiz and newsletter.',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        {/* Language, before anything draws: a Spanish phone starts in Spanish. The words load in BookBridge, after React (Dec 30, 2026) */}
        <script dangerouslySetInnerHTML={{ __html: `try{if(!localStorage.getItem('dojo_lang')&&/^es/i.test(navigator.language||''))localStorage.setItem('dojo_lang','es');if(localStorage.getItem('dojo_lang')==='es')document.documentElement.lang='es'}catch(e){}` }} />
        {/* Find, sound, back: the same three buttons in every app. Must come first */}
        <script src="/fleet-way.js" data-app="sf6" data-main />
        <link
          href="https://cdn.jsdelivr.net/npm/@tabler/icons-webfont@3.6.0/dist/tabler-icons.min.css"
          rel="stylesheet"
        />
        {/* The audiobook: the book first, then the shared fleet reader */}
        <script src="/book.js" defer />
        <script src="/fleet-audiobook.js" defer />
        {/* The shelf: early release, shop, follow us. The menu button opens it (Dec 30, 2026) */}
        <script dangerouslySetInnerHTML={{ __html: `window.FLEET_TRAY={app:'sf6',art:'/art/stage/in-1.jpg'}` }} />
        <script src="/fleet-tray.js" defer />
        {/* The opening: once per phone, on the front page only (Dec 28, 2026) */}
        <script dangerouslySetInnerHTML={{ __html: `if(location.pathname==='/')window.ENTRANCE={app:'dojodispatch',im:['/art/stage/in-1.jpg','/art/stage/in-2.jpg','/art/stage/in-3.jpg'],ln:['Next train, one more set.','Tape up.','Who’s first?'],t:'DOJO DISPATCH',s:'Your corner, between rounds.',b:'Step up',p:'ember',c:'#ffd21f',n:98};if(window.ENTRANCE&&document.documentElement.lang==='es'){ENTRANCE.ln=['El siguiente tren, una más.','Véndate.','¿Quién va primero?'];ENTRANCE.s='Tu esquina, entre rondas.';ENTRANCE.b='Súbete';var bs=setInterval(function(){var k=document.querySelector('#entr .sk');if(k){k.textContent='Saltar';clearInterval(bs)}},60);setTimeout(function(){clearInterval(bs)},9000)}` }} />
        <script src="/entrance.js" defer />
        {/* The rooster who follows you about. The menu can send him away (Dec 29, 2026) */}
        <script src="/familiar.js" data-kind="rooster" defer />
      </head>
      <body>
        <Toaster
          position="bottom-right"
          toastOptions={{
            style: {
              background: '#12121A',
              color: '#E8E8F0',
              border: '1px solid #2E2E4A',
              fontFamily: '"Barlow Condensed", sans-serif',
            },
          }}
        />
        <BookBridge />
        {children}
      </body>
    </html>
  )
}