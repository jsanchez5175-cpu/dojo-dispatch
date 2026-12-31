/* one short knock when you confirm. Obeys the sound button. */
let ac: AudioContext | null = null
export function knock() {
  try {
    if (localStorage.getItem('world_mute') === '1') return
    const w = window as Window & { webkitAudioContext?: typeof AudioContext }
    ac = ac || new (window.AudioContext || w.webkitAudioContext!)()
    if (ac.state !== 'running') ac.resume()
    const t = ac.currentTime, o = ac.createOscillator(), g = ac.createGain()
    o.frequency.setValueAtTime(170, t); o.frequency.exponentialRampToValueAtTime(58, t + .07)
    g.gain.setValueAtTime(.22, t); g.gain.exponentialRampToValueAtTime(.001, t + .11)
    o.connect(g).connect(ac.destination); o.start(t); o.stop(t + .12)
  } catch {}
}
