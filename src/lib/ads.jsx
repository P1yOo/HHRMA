import { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { supabase } from './api'
import { usePrefs } from './prefs'

/* ===== TITIK PASANG FUZZY ENGINE =====================================
   1) useAdSignals()  -> sinyal mentah (scroll, dwell, viewport, dismiss).
   2) policy(ctx)     -> fungsi yang memutuskan layout iklan. Ganti dengan
                         fuzzy engine lewat setAdPolicy(fn) (atau baca
                         parameternya dari tabel ad_policy).
   Output policy WAJIB berbentuk AdLayout:
   { density: 'low'|'balanced'|'high', feedEvery, maxFeed, sidebar, sticky, stickyDelayMs }
   ===================================================================== */
export const defaultPolicy = ({ page, isMobile }) => ({
  density: 'balanced',
  feedEvery: page === 'home' ? (isMobile ? 4 : 3) : 6,
  maxFeed: 1,
  sidebar: !isMobile,
  sticky: page !== 'detail' || !isMobile,   // detail di mobile sudah punya bar "Lamar"
  stickyDelayMs: 4000,
})
let policy = defaultPolicy
export const setAdPolicy = fn => { policy = fn }

const sid = (() => { try { return sessionStorage.sid ||= crypto.randomUUID() } catch { return 'anon' } })()
export const trackAd = (e, extra = {}) => { supabase?.from('ad_events').insert({ session_id: sid, ...e, ...extra }).then(() => {}) }

const MOCK_ADS = [
  { id: 'a1', placement: 'feed', sponsor: 'Bali Linen Co.', headline: 'Seragam & linen hotel, kirim cepat se-Bali', body: 'Harga grosir untuk hotel dan villa.', cta: 'Lihat katalog' },
  { id: 'a2', placement: 'feed', sponsor: 'Akademi Hospitality', headline: 'Kursus Bahasa Inggris untuk staf hotel', body: 'Kelas malam, sertifikat resmi.', cta: 'Daftar kelas' },
  { id: 'a3', placement: 'sidebar', sponsor: 'Kos Pekerja Denpasar', headline: 'Kos dekat Seminyak mulai Rp 1,5 jt', body: 'Aman, ber-AC, dekat jalur kerja.', cta: 'Cek kamar' },
  { id: 'a4', placement: 'sticky', sponsor: 'Bank Samudra', headline: 'Buka rekening gaji, bebas biaya admin', cta: 'Buka sekarang' },
]
const Ctx = createContext({ ads: MOCK_ADS })
export function AdProvider({ children }) {
  const [ads, setAds] = useState(MOCK_ADS)
  useEffect(() => { supabase?.from('ads').select('*').eq('active', true).then(({ data }) => data?.length && setAds(data)) }, [])
  return <Ctx.Provider value={{ ads }}>{children}</Ctx.Provider>
}
const pick = (ads, placement, i = 0) => { const l = ads.filter(a => a.placement === placement); return l[i % (l.length || 1)] }

export function useAdSignals() {
  const [s, setS] = useState({ scrollDepth: 0, dwellSec: 0, dismissed: 0, isMobile: false })
  useEffect(() => {
    const on = () => setS(p => ({ ...p, isMobile: innerWidth < 900, scrollDepth: Math.min(1, scrollY / Math.max(1, document.body.scrollHeight - innerHeight)) }))
    const t = setInterval(() => setS(p => ({ ...p, dwellSec: p.dwellSec + 1 })), 1000)
    on(); addEventListener('scroll', on, { passive: true }); addEventListener('resize', on)
    return () => { clearInterval(t); removeEventListener('scroll', on); removeEventListener('resize', on) }
  }, [])
  return s
}
export function useAdLayout(page, extra = {}) {
  const sig = useAdSignals()
  return useMemo(() => policy({ page, ...sig, ...extra }), [page, sig.isMobile, Math.floor(sig.dwellSec / 10), Math.round(sig.scrollDepth * 4), extra.itemCount])
}

export function AdSlot({ placement, index = 0, layout }) {
  const { ads } = useContext(Ctx); const ad = pick(ads, placement, index); const seen = useRef(false)
  const prefs = usePrefs()
  const adCopy = prefs?.t?.ads || { tag: 'Iklan', aria: 'Iklan', close: 'Tutup iklan' }
  const [closed, setClosed] = useState(false); const [show, setShow] = useState(placement !== 'sticky')
  useEffect(() => { if (placement === 'sticky') { const t = setTimeout(() => setShow(true), layout?.stickyDelayMs ?? 4000); return () => clearTimeout(t) } }, [])
  useEffect(() => { if (ad && show && !closed && !seen.current) { seen.current = true; trackAd({ ad_id: ad.id, placement, event: 'impression', density: layout?.density }) } }, [ad, show, closed])
  if (!ad || !show || closed) return null
  const click = () => trackAd({ ad_id: ad.id, placement, event: 'click', density: layout?.density })
  return (
    <aside className={`ad ad-${placement}`} aria-label={adCopy.aria}>
      <span className="ad-tag">{adCopy.tag} · {ad.sponsor}</span>
      <div className="ad-main"><strong>{ad.headline}</strong>{ad.body && <p>{ad.body}</p>}</div>
      <a className="btn btn-soft" href={ad.url || '#'} onClick={click} rel="sponsored noopener">{ad.cta}</a>
      {placement === 'sticky' && (
        <button type="button" className="ad-x" aria-label={adCopy.close} onClick={() => { setClosed(true); trackAd({ ad_id: ad.id, placement, event: 'dismiss' }) }}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12" /></svg>
        </button>
      )}
    </aside>
  )
}
