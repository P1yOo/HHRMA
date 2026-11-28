import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, NavLink, Route, Routes, useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { AREAS, DEPTS, LEVELS, getJob, listJobs, listJobsPage, submitApplication, submitJob } from './lib/api'
import { AdProvider, AdSlot, useAdLayout } from './lib/ads'
import { formatAgo, formatSalary } from './lib/i18n'
import { PrefsProvider, usePrefs } from './lib/prefs'
import { ExperimentApp } from './experiment/ExperimentApp'

const PAGE_SIZE = 10
const useJobs = f => {
  const [s, set] = useState({ jobs: null, error: null }); const k = JSON.stringify(f)
  useEffect(() => { let on = true; set(p => ({ ...p, error: null })); listJobs(f).then(jobs => on && set({ jobs, error: null })).catch(e => on && set({ jobs: [], error: e.message })); return () => { on = false } }, [k])
  return s
}
const useJobsPage = (f, page) => {
  const [s, set] = useState({ jobs: null, total: 0, totalPages: 1, error: null })
  const k = JSON.stringify({ f, page })
  useEffect(() => {
    let on = true
    set(p => ({ ...p, error: null }))
    listJobsPage(f, { page, limit: PAGE_SIZE })
      .then(({ items, total, totalPages }) => on && set({ jobs: items, total, totalPages, error: null }))
      .catch(e => on && set({ jobs: [], total: 0, totalPages: 1, error: e.message }))
    return () => { on = false }
  }, [k])
  return s
}
const initials = h => h.split(' ').slice(0, 2).map(w => w[0]).join('')

const IconSearch = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <circle cx="11" cy="11" r="8" /><path d="m21 21-4.3-4.3" />
  </svg>
)
const IconSend = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M14.536 21.686a.5.5 0 0 0 .937-.024l6.5-19a.496.496 0 0 0-.635-.635l-19 6.5a.5.5 0 0 0-.024.937l7.93 3.18a2 2 0 0 1 1.112 1.11z" />
    <path d="m21.854 2.147-10.94 10.939" />
  </svg>
)
const IconSun = () => (
  <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <circle cx="12" cy="12" r="4" /><path d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32 1.41 1.41M2 12h2m16 0h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
  </svg>
)
const IconMoon = () => (
  <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
  </svg>
)
const IconGlobe = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <circle cx="12" cy="12" r="10" /><path d="M2 12h20M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20" />
  </svg>
)
const IconMenu = ({ open }) => open ? (
  <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M18 6 6 18M6 6l12 12" />
  </svg>
) : (
  <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M4 7h16M4 12h16M4 17h16" />
  </svg>
)
const IconBookmark = ({ filled }) => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill={filled ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z" />
  </svg>
)
const IconEyeOff = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M9.88 9.88a3 3 0 1 0 4.24 4.24" /><path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68" /><path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61" /><line x1="2" x2="22" y1="2" y2="22" />
  </svg>
)
const IconHome = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" /><polyline points="9 22 9 12 15 12 15 22" />
  </svg>
)
const IconBriefcase = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <rect width="20" height="14" x="2" y="7" rx="2" /><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
  </svg>
)
const IconPlus = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M12 5v14M5 12h14" />
  </svg>
)
const IconArrowLeft = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="m15 18-6-6 6-6" />
  </svg>
)
const IconArrowUp = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="m18 15-6-6-6 6" />
  </svg>
)
const IconArrowRight = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="m9 18 6-6-6-6" />
  </svg>
)
const IconRotateCcw = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" /><path d="M3 3v5h5" />
  </svg>
)
const IconX = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M18 6 6 18M6 6l12 12" />
  </svg>
)
const IconCheck = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M20 6 9 17l-5-5" />
  </svg>
)

function Select({ label, opts, placeholder, ...props }) {
  return (
    <select aria-label={placeholder ? label : undefined} {...props}>
      {placeholder && <option value="">{label}</option>}
      {opts.map(o => Array.isArray(o) ? <option key={o[0]} value={o[0]}>{o[1]}</option> : <option key={o}>{o}</option>)}
    </select>
  )
}
const FieldSelect = ({ n, label, opts }) => <label>{label}<Select name={n} opts={opts} required /></label>
const SectionList = ({ t, items }) => <section><h2>{t}</h2><ul>{items.map(x => <li key={x}>{x}</li>)}</ul></section>

function getSuggestions(jobs, query) {
  const q = query.trim().toLowerCase()
  if (!q || !jobs?.length) return []
  const seen = new Set()
  const pool = []
  for (const j of jobs) {
    for (const [text, kindKey, rankBase] of [[j.title, 'role', 0], [j.hotel, 'hotel', 1]]) {
      const key = text.toLowerCase()
      if (seen.has(key)) continue
      seen.add(key)
      let matchRank = -1
      if (key.startsWith(q)) matchRank = 0
      else if (key.split(/\s+/).some(w => w.startsWith(q))) matchRank = 1
      else if (key.includes(q)) matchRank = 2
      if (matchRank >= 0) pool.push({ text, kindKey, score: matchRank * 10 + rankBase })
    }
  }
  return pool.sort((a, b) => a.score - b.score || a.text.localeCompare(b.text)).slice(0, 6)
}

function HighlightText({ text, query }) {
  const q = query.trim()
  if (!q) return text
  const i = text.toLowerCase().indexOf(q.toLowerCase())
  if (i < 0) return text
  return <>{text.slice(0, i)}<mark>{text.slice(i, i + q.length)}</mark>{text.slice(i + q.length)}</>
}

function SearchInput({ jobs, value, onChange, onPick, placeholder, ariaLabel, type = 'text', withIcon = false }) {
  const { t } = usePrefs()
  const [open, setOpen] = useState(false)
  const [idx, setIdx] = useState(-1)
  const wrapRef = useRef(null)
  const listId = useRef(`ac-${Math.random().toString(36).slice(2, 8)}`).current
  const list = useMemo(() => getSuggestions(jobs, value), [jobs, value])
  const show = open && list.length > 0

  useEffect(() => {
    const onDoc = e => { if (!wrapRef.current?.contains(e.target)) { setOpen(false); setIdx(-1) } }
    document.addEventListener('pointerdown', onDoc)
    return () => document.removeEventListener('pointerdown', onDoc)
  }, [])

  const pick = text => { onPick(text); setOpen(false); setIdx(-1) }
  const onKeyDown = e => {
    if (e.key === 'ArrowDown') {
      if (!list.length) return
      e.preventDefault(); setOpen(true); setIdx(i => (i + 1) % list.length)
    } else if (e.key === 'ArrowUp') {
      if (!list.length) return
      e.preventDefault(); setOpen(true); setIdx(i => (i <= 0 ? list.length - 1 : i - 1))
    } else if (e.key === 'Enter' && show && idx >= 0 && list[idx]) {
      e.preventDefault(); pick(list[idx].text)
    } else if (e.key === 'Escape') {
      setOpen(false); setIdx(-1)
    }
  }

  return (
    <div className={`ac ${withIcon ? 'ac-icon' : ''}`} ref={wrapRef}>
      {withIcon && <span className="ac-lead"><IconSearch /></span>}
      <input
        type={type}
        value={value}
        placeholder={placeholder}
        aria-label={ariaLabel}
        role="combobox"
        aria-autocomplete="list"
        aria-expanded={show}
        aria-controls={listId}
        aria-activedescendant={show && idx >= 0 ? `${listId}-${idx}` : undefined}
        autoComplete="off"
        onFocus={() => { if (value.trim()) setOpen(true) }}
        onChange={e => { onChange(e.target.value); setOpen(true); setIdx(-1) }}
        onKeyDown={onKeyDown}
      />
      {show && (
        <div className="ac-menu" id={listId} role="listbox" aria-label={t.hero.suggestionsAria}>
          {list.map((item, i) => (
            <button
              key={item.text}
              id={`${listId}-${i}`}
              type="button"
              role="option"
              aria-selected={i === idx}
              className={`ac-item ${i === idx ? 'on' : ''}`}
              onMouseDown={e => e.preventDefault()}
              onMouseEnter={() => setIdx(i)}
              onClick={() => pick(item.text)}
            >
              <span className="ac-main">
                <IconSearch />
                <span className="ac-text"><HighlightText text={item.text} query={value} /></span>
              </span>
              <span className="ac-kind">{item.kindKey === 'role' ? t.hero.kindRole : t.hero.kindHotel}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

function FilterSelects({ area, level, dept, type, onChange, includeType = false }) {
  const { t } = usePrefs()
  const levelOpts = LEVELS.map(l => [l.id, t.levels[l.id]])
  const typeOpts = Object.entries(t.types).map(([id, label]) => [id, label])
  return (
    <div className={`selects ${includeType ? 'four' : 'three'}`}>
      <Select label={t.filters.area} opts={AREAS} placeholder value={area} onChange={e => onChange('area', e.target.value)} />
      <Select label={t.filters.level} opts={levelOpts} placeholder value={level} onChange={e => onChange('level', e.target.value)} />
      <Select label={t.filters.dept} opts={DEPTS} placeholder value={dept} onChange={e => onChange('dept', e.target.value)} />
      {includeType && <Select label={t.filters.type} opts={typeOpts} placeholder value={type} onChange={e => onChange('type', e.target.value)} />}
    </div>
  )
}

function Header() {
  const [open, setOpen] = useState(false)
  const { pathname } = useLocation()
  const { theme, toggleTheme, lang, toggleLang, t } = usePrefs()
  const headRef = useRef(null)

  useEffect(() => setOpen(false), [pathname])
  useEffect(() => {
    if (!open) return
    const onDoc = e => { if (!headRef.current?.contains(e.target)) setOpen(false) }
    const onKey = e => { if (e.key === 'Escape') setOpen(false) }
    document.addEventListener('pointerdown', onDoc)
    document.addEventListener('keydown', onKey)
    return () => { document.removeEventListener('pointerdown', onDoc); document.removeEventListener('keydown', onKey) }
  }, [open])

  return (
    <header className="top" ref={headRef}>
      <div className="wrap bar">
        <Link to="/" className="logo" aria-label={t.homeAria}>
          <i aria-hidden="true" />
          <span className="logo-txt">HHRMA <span>{t.brandSub}</span></span>
        </Link>
        <div className="bar-right">
          <nav className={open ? 'open' : ''} aria-label={t.nav.navAria}>
            <NavLink to="/" end><IconHome /><span>{t.nav.home}</span></NavLink>
            <NavLink to="/lowongan" end><IconBriefcase /><span>{t.nav.jobs}</span></NavLink>
            <Link to="/submit-job" className="btn nav-cta"><IconPlus /><span>{t.nav.submit}</span></Link>
          </nav>
          <div className="bar-tools">
            <button type="button" className="tool-btn lang-btn" onClick={toggleLang} aria-label={t.nav.switchLang} title={t.nav.switchLang}>
              <IconGlobe /><span>{lang.toUpperCase()}</span>
            </button>
            <button type="button" className="tool-btn icon-only" onClick={toggleTheme} aria-label={theme === 'dark' ? t.nav.themeLight : t.nav.themeDark} title={theme === 'dark' ? t.nav.themeLight : t.nav.themeDark}>
              {theme === 'dark' ? <IconSun /> : <IconMoon />}
            </button>
            <button type="button" className="burger" aria-label={open ? t.nav.menuClose : t.nav.menuOpen} aria-expanded={open} onClick={() => setOpen(o => !o)}>
              <IconMenu open={open} />
            </button>
          </div>
        </div>
      </div>
    </header>
  )
}

function Crumbs({ items }) {
  return <nav className="crumbs" aria-label="Breadcrumb">{items.map((c, i) => c.to ? <span key={i}><Link to={c.to}>{c.t}</Link><i>›</i></span> : <span key={i} aria-current="page">{c.t}</span>)}</nav>
}

function HiddenNotice() {
  const { lastHidden, unhideJob, dismissNotice, t } = usePrefs()
  if (!lastHidden) return null
  return (
    <div className="notice" role="status">
      <span className="notice-txt">{t.filters.justHidden(lastHidden.title)}</span>
      <div className="notice-act">
        <button type="button" className="link icon-link" onClick={() => unhideJob(lastHidden.id)}><IconRotateCcw /><span>{t.filters.undo}</span></button>
        <button type="button" className="notice-x" aria-label={t.apply.close} onClick={dismissNotice}><IconX /></button>
      </div>
    </div>
  )
}

function JobRow({ j }) {
  const { lang, t, savedIds, toggleSave, hideJob } = usePrefs()
  const [applyOpen, setApplyOpen] = useState(false)
  const isSaved = savedIds.includes(j.id)
  return (
    <>
      <article className="card">
        <div className="card-top">
          <Link to={`/lowongan/${j.slug}`} className="mono card-logo" aria-label={`${j.title} - ${j.hotel}`}>
            {initials(j.hotel)}
          </Link>
          <div className="card-actions">
            <button type="button" className={`act-btn ${isSaved ? 'on' : ''}`} aria-pressed={isSaved} aria-label={isSaved ? t.job.saved : t.job.save} title={isSaved ? t.job.saved : t.job.save} onClick={() => toggleSave(j.id)}>
              <span>{isSaved ? t.job.saved : t.job.save}</span>
              <IconBookmark filled={isSaved} />
            </button>
            <button type="button" className="act-btn mute" aria-label={t.job.hide} title={t.job.hide} onClick={() => hideJob(j.id, j.title)}>
              <IconEyeOff />
            </button>
          </div>
        </div>
        <Link to={`/lowongan/${j.slug}`} className="card-body">
          <div className="card-meta">
            <strong>{j.hotel}</strong>
            <small>{formatAgo(j.posted_at, lang)}</small>
          </div>
          <h3>
            <span>{j.title}</span>
            {j.is_featured && <b className="pill pill-sea">{t.job.featured}</b>}
          </h3>
          <div className="tags">
            <span className="pill">{t.types[j.job_type]}</span>
            <span className="pill">{t.levels[j.experience_level]}</span>
            <span className="pill">{j.department}</span>
          </div>
        </Link>
        <div className="card-foot">
          <div className="card-pay">
            <strong>{formatSalary(j, lang)}</strong>
            <small>{j.area}</small>
          </div>
          <button type="button" className="btn card-apply" onClick={() => setApplyOpen(true)}>
            <IconSend />
            <span>{t.detail.applyNow}</span>
          </button>
        </div>
      </article>
      {applyOpen && <ApplySheet job={j} onClose={() => setApplyOpen(false)} />}
    </>
  )
}

function JobList({ jobs, layout }) {
  const out = []; let ads = 0
  jobs.forEach((j, i) => {
    out.push(<JobRow key={j.id} j={j} />)
    if (layout.feedEvery && (i + 1) % layout.feedEvery === 0 && ads < layout.maxFeed && i < jobs.length - 1) out.push(<AdSlot key={`ad${i}`} placement="feed" index={ads++} layout={layout} />)
  })
  return <div className="list">{out}</div>
}
const Skeleton = () => <div className="list">{[0, 1, 2, 3, 4, 5].map(i => <div key={i} className="card sk" />)}</div>

function Home() {
  const nav = useNavigate()
  const { t, hiddenIds } = usePrefs()
  const [q, setQ] = useState('')
  const [filters, setFilters] = useState({ area: '', level: '', dept: '' })
  const { jobs } = useJobs({})
  const layout = useAdLayout('home')

  const updateFilter = (k, v) => setFilters(prev => ({ ...prev, [k]: v }))
  const buildParams = (queryText = q) => new URLSearchParams({
    ...(queryText && { q: queryText }),
    ...(filters.area && { area: filters.area }),
    ...(filters.level && { level: filters.level }),
    ...(filters.dept && { dept: filters.dept }),
  })
  const go = e => { e.preventDefault(); nav(`/lowongan?${buildParams()}`) }
  const visibleJobs = useMemo(() => jobs?.filter(j => !hiddenIds.includes(j.id)) ?? null, [jobs, hiddenIds])

  return <>
    <section className="hero"><div className="wrap">
      <h1>{t.hero.title}</h1>
      <p className="lead">{t.hero.lead}</p>
      <form className="hero-search" onSubmit={go}>
        <div className="search">
          <SearchInput
            jobs={jobs}
            value={q}
            onChange={setQ}
            onPick={text => { setQ(text); nav(`/lowongan?${buildParams(text)}`) }}
            placeholder={t.hero.searchPlaceholder}
            ariaLabel={t.hero.searchAria}
          />
          <button className="btn search-btn" aria-label={t.hero.searchBtn}>
            <IconSend />
            <span className="btn-txt">{t.hero.searchBtn}</span>
          </button>
        </div>
        <div className="hero-filters">
          <FilterSelects area={filters.area} level={filters.level} dept={filters.dept} onChange={updateFilter} />
        </div>
      </form>
    </div></section>
    <section className="band b-ground"><div className="wrap sec">
      <div className="sec-h"><h2>{t.home.latest}</h2><Link to="/lowongan" className="link">{t.home.viewAll}</Link></div>
      <HiddenNotice />
      {visibleJobs ? <JobList jobs={visibleJobs.slice(0, 6)} layout={layout} /> : <Skeleton />}
      <Link to="/lowongan" className="btn btn-soft more"><IconBriefcase /><span>{t.home.viewAllBtn}</span></Link>
    </div></section>
    <section className="band b-white"><div className="wrap sec how"><h2>{t.home.howTitle}</h2>
      <ol>{t.home.steps.map(([title, desc]) => <li key={title}><b>{title}</b>{desc}</li>)}</ol>
    </div></section>
    {layout.sticky && <AdSlot placement="sticky" layout={layout} />}
  </>
}

function Pagination({ page, totalPages, onPage }) {
  const { t } = usePrefs()
  if (totalPages <= 1) return null
  const pages = []
  if (totalPages <= 7) {
    for (let i = 1; i <= totalPages; i++) pages.push(i)
  } else {
    pages.push(1)
    if (page > 3) pages.push('…')
    for (let i = Math.max(2, page - 1); i <= Math.min(totalPages - 1, page + 1); i++) pages.push(i)
    if (page < totalPages - 2) pages.push('…')
    pages.push(totalPages)
  }
  return (
    <nav className="pager" aria-label={t.listings.pageOf(page, totalPages)}>
      <button type="button" className="pg-btn" disabled={page <= 1} onClick={() => onPage(page - 1)} aria-label={t.listings.prevPage}>
        <IconArrowLeft />
      </button>
      {pages.map((p, i) => p === '…'
        ? <span key={`e${i}`} className="pg-gap">…</span>
        : <button key={p} type="button" className={`pg-btn ${p === page ? 'on' : ''}`} aria-current={p === page ? 'page' : undefined} onClick={() => onPage(p)}>{p}</button>)}
      <button type="button" className="pg-btn" disabled={page >= totalPages} onClick={() => onPage(page + 1)} aria-label={t.listings.nextPage}>
        <IconArrowRight />
      </button>
    </nav>
  )
}

function Listings() {
  const [sp, setSp] = useSearchParams()
  const f = Object.fromEntries(sp)
  const { t, savedIds, hiddenIds, clearHidden } = usePrefs()
  const page = Math.max(1, parseInt(f.page || '1', 10) || 1)
  const queryFilter = useMemo(() => ({
    ...(f.q && { q: f.q }),
    ...(f.area && { area: f.area }),
    ...(f.level && { level: f.level }),
    ...(f.dept && { dept: f.dept }),
    ...(f.type && { type: f.type }),
  }), [f.q, f.area, f.level, f.dept, f.type])
  const { jobs, total, totalPages, error } = useJobsPage(queryFilter, page)
  const { jobs: allJobs } = useJobs({})
  const layout = useAdLayout('listing', { itemCount: jobs?.length })

  const set = (k, v) => {
    const n = new URLSearchParams(sp)
    v ? n.set(k, v) : n.delete(k)
    if (k !== 'page') n.delete('page')
    setSp(n, { replace: true })
  }
  const goPage = p => {
    const n = new URLSearchParams(sp)
    p <= 1 ? n.delete('page') : n.set('page', String(p))
    setSp(n)
    scrollTo({ top: 0, behavior: 'smooth' })
  }
  const savedOnly = f.saved === '1'
  const visibleJobs = useMemo(() => {
    if (!jobs) return null
    return [...jobs]
      .sort((a, b) => new Date(b.posted_at) - new Date(a.posted_at))
      .filter(j => savedOnly ? savedIds.includes(j.id) : !hiddenIds.includes(j.id))
  }, [jobs, savedOnly, savedIds, hiddenIds])

  return <div className="wrap page">
    <Crumbs items={[{ t: t.nav.home, to: '/' }, { t: t.listings.title }]} />
    <h1 className="h1">{t.listings.title}</h1>
    <div className="filters">
      <form className="search" onSubmit={e => e.preventDefault()}>
        <SearchInput
          type="search"
          jobs={allJobs || jobs}
          value={f.q || ''}
          onChange={v => set('q', v)}
          onPick={text => set('q', text)}
          placeholder={t.hero.searchPlaceholder}
          ariaLabel={t.hero.searchAria}
        />
        <button type="submit" className="btn search-btn" aria-label={t.hero.searchBtn}>
          <IconSend />
          <span className="btn-txt">{t.hero.searchBtn}</span>
        </button>
      </form>
      <FilterSelects area={f.area || ''} level={f.level || ''} dept={f.dept || ''} type={f.type || ''} onChange={set} includeType />
      <div className="filter-bar">
        <div className="filter-pills">
          <button type="button" className={`chip tight-chip ${savedOnly ? 'on' : ''}`} aria-pressed={savedOnly} onClick={() => set('saved', savedOnly ? '' : '1')}>
            <IconBookmark filled={savedOnly} />
            <span>{t.filters.savedOnly} ({savedIds.length})</span>
          </button>
          {hiddenIds.length > 0 && !savedOnly && (
            <button type="button" className="link icon-link" onClick={clearHidden}>
              <IconRotateCcw /><span>{t.filters.hiddenNotice(hiddenIds.length)}</span>
            </button>
          )}
        </div>
        {sp.size > 0 && <button type="button" className="link icon-link" onClick={() => setSp({})}><IconRotateCcw /><span>{t.filters.reset}</span></button>}
      </div>
    </div>
    <HiddenNotice />
    <div className="cols">
      <div>
        <div className="count-row">
          <p className="count">{visibleJobs ? t.listings.found(savedOnly ? visibleJobs.length : total) : t.listings.loading}</p>
          {visibleJobs && !savedOnly && totalPages > 1 && <span className="count-page">{t.listings.pageOf(page, totalPages)}</span>}
        </div>
        {error && <p className="err">{t.listings.loadError(error)}</p>}
        {!visibleJobs ? <Skeleton /> : <>
          {visibleJobs.length ? <JobList jobs={visibleJobs} layout={layout} /> :
            <div className="empty">
              <h3>{savedOnly ? t.listings.emptySavedTitle : t.listings.emptyTitle}</h3>
              <p>{savedOnly ? t.listings.emptySavedDesc : t.listings.emptyDesc}</p>
              <button type="button" className="btn" onClick={() => setSp({})}><IconRotateCcw /><span>{t.filters.reset}</span></button>
            </div>}
          {!savedOnly && <Pagination page={page} totalPages={totalPages} onPage={goPage} />}
        </>}
      </div>
      {layout.sidebar && <aside className="side"><AdSlot placement="sidebar" layout={layout} />
        <div className="tip"><h4>{t.listings.tipTitle}</h4><p>{t.listings.tipBody}</p></div></aside>}
    </div>
    {layout.sticky && <AdSlot placement="sticky" layout={layout} />}
  </div>
}

function Detail() {
  const { slug } = useParams(); const nav = useNavigate()
  const { lang, t, savedIds, hiddenIds, toggleSave, hideJob, unhideJob } = usePrefs()
  const [job, setJob] = useState(undefined); const [open, setOpen] = useState(false)
  const layout = useAdLayout('detail')
  useEffect(() => { getJob(slug).then(setJob).catch(() => setJob(null)); scrollTo(0, 0) }, [slug])

  if (job === undefined) return <div className="wrap page"><Skeleton /></div>
  if (!job) return <div className="wrap page empty"><h3>{t.detail.notFoundTitle}</h3><p>{t.detail.notFoundDesc}</p><Link className="btn" to="/lowongan">{t.detail.otherJobs}</Link></div>

  const isSaved = savedIds.includes(job.id)
  const isHidden = hiddenIds.includes(job.id)

  return <div className="wrap page">
    <Crumbs items={[{ t: t.nav.home, to: '/' }, { t: t.listings.title, to: '/lowongan' }, { t: job.title }]} />
    <button type="button" className="back" onClick={() => (history.length > 1 ? nav(-1) : nav('/lowongan'))}><IconArrowLeft /><span>{t.detail.back}</span></button>
    <div className="cols detail">
      <article className="panel">
        <div className="d-head">
          <div className="mono lg">{initials(job.hotel)}</div>
          <div className="d-title"><h1>{job.title}</h1><p>{job.hotel}, {job.area}</p></div>
        </div>
        <div className="facts">
          <div><small>{t.detail.salary}</small><b>{formatSalary(job, lang)}</b></div>
          <div><small>{t.detail.level}</small><b>{t.levels[job.experience_level]}</b></div>
          <div><small>{t.detail.type}</small><b>{t.types[job.job_type]}</b></div>
          <div><small>{t.detail.dept}</small><b>{job.department}</b></div>
        </div>
        <p className="sum">{job.summary}</p>
        <SectionList t={t.detail.responsibilities} items={job.responsibilities} />
        <SectionList t={t.detail.requirements} items={job.requirements} />
        <SectionList t={t.detail.benefits} items={job.benefits} />
      </article>
      <aside className="side stick">
        <div className="apply">
          <h4>{t.detail.interested}</h4>
          <p>{t.detail.postedPrefix} {formatAgo(job.posted_at, lang).toLowerCase()}. {t.detail.postedSuffix}</p>
          <button type="button" className="btn block" onClick={() => setOpen(true)}><IconSend /><span>{t.detail.applyNow}</span></button>
          <div className="apply-prefs">
            <button type="button" className={`act-btn ${isSaved ? 'on' : ''}`} aria-pressed={isSaved} onClick={() => toggleSave(job.id)}>
              <IconBookmark filled={isSaved} /><span>{isSaved ? t.job.saved : t.job.save}</span>
            </button>
            <button type="button" className="act-btn mute" onClick={() => (isHidden ? unhideJob(job.id) : hideJob(job.id, job.title))}>
              <IconEyeOff /><span>{isHidden ? t.job.unhide : t.job.hide}</span>
            </button>
          </div>
        </div>
        {layout.sidebar && <AdSlot placement="sidebar" layout={layout} index={1} />}
      </aside>
    </div>
    <div className="mbar">
      <div className="mbar-info"><b>{formatSalary(job, lang)}</b></div>
      <div className="mbar-act">
        <button type="button" className={`act-btn ${isSaved ? 'on' : ''}`} aria-pressed={isSaved} aria-label={isSaved ? t.job.saved : t.job.save} onClick={() => toggleSave(job.id)}>
          <IconBookmark filled={isSaved} />
        </button>
        <button type="button" className="act-btn mute" aria-label={isHidden ? t.job.unhide : t.job.hide} onClick={() => (isHidden ? unhideJob(job.id) : hideJob(job.id, job.title))}>
          <IconEyeOff />
        </button>
        <button type="button" className="btn mbar-btn" onClick={() => setOpen(true)}><IconSend /><span>{t.detail.applyNow}</span></button>
      </div>
    </div>
    {layout.sticky && <AdSlot placement="sticky" layout={layout} />}
    {open && <ApplySheet job={job} onClose={() => setOpen(false)} />}
  </div>
}

function ApplySheet({ job, onClose }) {
  const { t } = usePrefs()
  const [st, setSt] = useState('idle'); const [err, setErr] = useState('')
  const send = async e => {
    e.preventDefault(); const d = new FormData(e.target); setSt('busy'); setErr('')
    try { await submitApplication({ job, name: d.get('name'), email: d.get('email'), phone: d.get('phone'), note: d.get('note'), file: d.get('cv')?.size ? d.get('cv') : null }); setSt('done') }
    catch (x) { setErr(x.message); setSt('idle') }
  }
  return <div className="scrim" onClick={onClose}><div className="sheet" role="dialog" aria-modal="true" aria-label={t.apply.dialogAria} onClick={e => e.stopPropagation()}>
    {st === 'done' ? <div className="done"><div className="tick"><IconCheck /></div><h2>{t.apply.doneTitle}</h2><p>{t.apply.doneDesc(job.hotel)}</p><Link to="/lowongan" className="btn">{t.detail.otherJobs}</Link></div> :
      <form onSubmit={send}>
        <button type="button" className="ad-x" aria-label={t.apply.close} onClick={onClose}><IconX /></button>
        <h2>{t.apply.titlePrefix} {job.title}</h2><p className="muted">{job.hotel}, {job.area}</p>
        <label>{t.apply.name}<input name="name" required autoComplete="name" /></label>
        <label>{t.apply.email}<input name="email" type="email" required autoComplete="email" /></label>
        <label>{t.apply.phone}<input name="phone" type="tel" required autoComplete="tel" placeholder="08xx xxxx xxxx" /></label>
        <label>{t.apply.cv}<input name="cv" type="file" accept=".pdf" /></label>
        <label>{t.apply.note}<textarea name="note" rows="3" /></label>
        {err && <p className="err">{t.apply.errPrefix(err)}</p>}
        <button className="btn block" disabled={st === 'busy'}><IconSend /><span>{st === 'busy' ? t.apply.sending : t.apply.submit}</span></button>
      </form>}
  </div></div>
}

function SubmitJob() {
  const { t } = usePrefs()
  const [st, setSt] = useState('idle'); const [err, setErr] = useState('')
  const send = async e => {
    e.preventDefault(); const d = Object.fromEntries(new FormData(e.target)); setSt('busy'); setErr('')
    try { await submitJob(d); setSt('done') } catch (x) { setErr(x.message); setSt('idle') }
  }
  return <div className="wrap page narrow">
    <Crumbs items={[{ t: t.nav.home, to: '/' }, { t: t.submitJob.title }]} />
    <div className="panel">{st === 'done' ? <div className="done"><div className="tick"><IconCheck /></div><h2>{t.submitJob.doneTitle}</h2><p>{t.submitJob.doneDesc}</p><Link to="/lowongan" className="btn">{t.submitJob.viewAll}</Link></div> :
      <form onSubmit={send}>
        <div><h1>{t.submitJob.title}</h1><p className="muted">{t.submitJob.lead}</p></div>
        <div className="fgrid">
          <label className="full">{t.submitJob.position}<input name="title" required placeholder={t.submitJob.positionPlaceholder} /></label>
          <label>{t.submitJob.hotel}<input name="hotel" required /></label>
          <FieldSelect n="area" label={t.submitJob.area} opts={AREAS} />
          <FieldSelect n="department" label={t.submitJob.dept} opts={DEPTS} />
          <FieldSelect n="experience_level" label={t.submitJob.level} opts={LEVELS.map(l => [l.id, t.levels[l.id]])} />
          <FieldSelect n="job_type" label={t.submitJob.type} opts={Object.entries(t.types)} />
          <label>{t.submitJob.salaryMin}<input name="salary_min" type="number" min="0" step="100000" /></label>
          <label>{t.submitJob.salaryMax}<input name="salary_max" type="number" min="0" step="100000" /></label>
          <label className="full">{t.submitJob.summary}<textarea name="summary" rows="3" required /></label>
          <label className="full">{t.submitJob.requirements}<textarea name="requirements" rows="4" /></label>
          <label className="full">{t.submitJob.contactEmail}<input name="contact_email" type="email" required /></label>
        </div>
        {err && <p className="err">{t.submitJob.errPrefix(err)}</p>}
        <button className="btn" disabled={st === 'busy'}><IconSend /><span>{st === 'busy' ? t.submitJob.sending : t.submitJob.submit}</span></button>
      </form>}</div></div>
}

function Shell() {
  const { t } = usePrefs()
  return (
    <AdProvider>
      <Header />
      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/lowongan" element={<Listings />} />
          <Route path="/lowongan/:slug" element={<Detail />} />
          <Route path="/submit-job" element={<SubmitJob />} />
          <Route path="/experiment" element={<ExperimentApp />} />
        </Routes>
      </main>
      <footer className="foot">
        <div className="wrap foot-in">
          <div className="foot-head">
            <b>HHRMA Hotel Bali</b>
            <a href="#top" className="foot-top foot-top-mobile" onClick={e => { e.preventDefault(); scrollTo({ top: 0, behavior: 'smooth' }) }}><span>{t.footer.toTop}</span><IconArrowUp /></a>
          </div>
          <div className="foot-nav">
            <Link to="/">{t.nav.home}</Link>
            <Link to="/lowongan">{t.nav.jobs}</Link>
            <Link to="/submit-job">{t.nav.submit}</Link>
            <a href="#top" className="foot-top" onClick={e => { e.preventDefault(); scrollTo({ top: 0, behavior: 'smooth' }) }}><span>{t.footer.toTop}</span><IconArrowUp /></a>
          </div>
          <small>© 2026 HHRMA Hotel Bali</small>
        </div>
      </footer>
    </AdProvider>
  )
}

export default function App() {
  return (
    <PrefsProvider>
      <Shell />
    </PrefsProvider>
  )
}
