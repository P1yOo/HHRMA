import React, { useState, useMemo } from 'react';
import { generateBaseJobs, EXPERIMENT_ADS } from './experimentData';
import { AREAS, DEPTS, LEVELS } from '../lib/api';
import { formatSalary, formatAgo } from '../lib/i18n';
import { usePrefs } from '../lib/prefs';

// Standard icons matching App.jsx
const IconSearch = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <circle cx="11" cy="11" r="8" /><path d="m21 21-4.3-4.3" />
  </svg>
);
const IconSend = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M14.536 21.686a.5.5 0 0 0 .937-.024l6.5-19a.496.496 0 0 0-.635-.635l-19 6.5a.5.5 0 0 0-.024.937l7.93 3.18a2 2 0 0 1 1.112 1.11z" />
    <path d="m21.854 2.147-10.94 10.939" />
  </svg>
);
const IconBookmark = ({ filled }) => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill={filled ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z" />
  </svg>
);
const IconEyeOff = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575 1 1 0 0 1 0 .698 10.793 10.793 0 0 1-3.485 4.671" />
    <path d="M14.084 14.158a3 3 0 0 1-4.242-4.242" />
    <path d="M17.479 17.499A10.75 10.75 0 0 1 1.062 12.35a1 1 0 0 1 0-.7 10.77 10.77 0 0 1 3.51-4.708" />
    <path d="m2 2 20 20" />
  </svg>
);
const IconRotateCcw = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" /><path d="M3 3v5h5" />
  </svg>
);

const initials = h => (h || 'Hotel').split(' ').slice(0, 2).map(w => w[0]).join('');

function Select({ label, opts, placeholder, value, onChange }) {
  return (
    <label className="sel">
      <span className="sel-lbl">{label}</span>
      <select value={value} onChange={onChange}>
        {placeholder && <option value="">Semua</option>}
        {opts.map(o => {
          const [val, text] = Array.isArray(o) ? o : [o, o];
          return <option key={val} value={val}>{text}</option>;
        })}
      </select>
    </label>
  );
}

export function ExperimentJobList({
  targetJob,
  densityRatio,
  onOpenDetail,
  onAdClick,
  onSearchChange
}) {
  const { lang, t, savedIds, toggleSave } = usePrefs();
  const [q, setQ] = useState('');
  const [areaFilter, setAreaFilter] = useState('');
  const [levelFilter, setLevelFilter] = useState('');
  const [deptFilter, setDeptFilter] = useState('');
  const [typeFilter, setTypeFilter] = useState('');

  // 1. Standardized 20 jobs with target position at index 7
  const baseJobs = useMemo(() => generateBaseJobs(targetJob), [targetJob]);

  // 2. Filter jobs according to user search/select
  const filteredJobs = useMemo(() => {
    return baseJobs.filter(j => {
      if (q.trim()) {
        const query = q.toLowerCase();
        const matches = j.title.toLowerCase().includes(query) ||
          j.hotel.toLowerCase().includes(query) ||
          j.area.toLowerCase().includes(query);
        if (!matches) return false;
      }
      if (areaFilter && j.area !== areaFilter) return false;
      if (levelFilter && j.experience_level !== levelFilter) return false;
      if (deptFilter && j.department !== deptFilter) return false;
      if (typeFilter && j.job_type !== typeFilter) return false;
      return true;
    });
  }, [baseJobs, q, areaFilter, levelFilter, deptFilter, typeFilter]);

  // 3. Build render list: insert Ads after EVEN multiples of cards (every 6 cards for 10%, every 4 for 20%, every 2 for 30%)
  // This guarantees complete rows without orphaned cards before or after full-width ads!
  const renderedItems = useMemo(() => {
    let feedInterval = 6;
    if (densityRatio === 10) feedInterval = 6;      // ~2 ads for 20 jobs (after card 6, 12, 18)
    else if (densityRatio === 20) feedInterval = 4; // ~4 ads (after card 4, 8, 12, 16)
    else if (densityRatio === 30) feedInterval = 2; // ~6 ads (after card 2, 4, 6, 8, 10, 12)

    const list = [];
    let adCount = 0;

    filteredJobs.forEach((job, index) => {
      list.push({ type: 'job', data: job });
      // Insert full-width ad banner after complete row
      if ((index + 1) % feedInterval === 0 && adCount < EXPERIMENT_ADS.length) {
        list.push({ type: 'ad', data: EXPERIMENT_ADS[adCount % EXPERIMENT_ADS.length] });
        adCount++;
      }
    });

    return list;
  }, [filteredJobs, densityRatio]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (onSearchChange) onSearchChange(q);
  };

  const handleResetFilters = () => {
    setQ('');
    setAreaFilter('');
    setLevelFilter('');
    setDeptFilter('');
    setTypeFilter('');
  };

  const levelOpts = LEVELS.map(l => [l.id, t?.levels?.[l.id] || l.id]);
  const typeOpts = t?.types ? Object.entries(t.types) : [];

  return (
    <div className="wrap page">
      {/* Breadcrumb identical to /lowongan */}
      <nav className="crumbs" aria-label="Breadcrumb">
        <span className="muted">{t?.nav?.home || 'Beranda'}</span>
        <span className="crumbs-sep" aria-hidden="true">/</span>
        <span aria-current="page">{t?.listings?.title || 'Semua Lowongan'}</span>
      </nav>

      {/* Heading */}
      <h1 className="h1">{t?.listings?.title || 'Lowongan Kerja Hotel Bali'}</h1>

      {/* Filters Bar identical to /lowongan */}
      <div className="filters">
        <form className="search" onSubmit={handleSearchSubmit}>
          <div className="ac">
            <input
              type="search"
              value={q}
              onChange={(e) => {
                setQ(e.target.value);
                if (onSearchChange) onSearchChange(e.target.value);
              }}
              placeholder={t?.hero?.searchPlaceholder || 'Cari posisi, hotel, atau kata kunci...'}
              aria-label={t?.hero?.searchAria || 'Cari lowongan'}
              autoComplete="off"
            />
          </div>
          <button type="submit" className="btn search-btn" aria-label={t?.hero?.searchBtn || 'Cari'}>
            <IconSend />
            <span className="btn-txt">{t?.hero?.searchBtn || 'Cari'}</span>
          </button>
        </form>

        <div className="selects four">
          <Select label={t?.filters?.area || 'Area'} opts={AREAS} placeholder value={areaFilter} onChange={e => setAreaFilter(e.target.value)} />
          <Select label={t?.filters?.level || 'Tingkat'} opts={levelOpts} placeholder value={levelFilter} onChange={e => setLevelFilter(e.target.value)} />
          <Select label={t?.filters?.dept || 'Departemen'} opts={DEPTS} placeholder value={deptFilter} onChange={e => setDeptFilter(e.target.value)} />
          <Select label={t?.filters?.type || 'Tipe'} opts={typeOpts} placeholder value={typeFilter} onChange={e => setTypeFilter(e.target.value)} />
        </div>

        <div className="filter-bar">
          <div className="filter-pills">
            <span className="chip tight-chip">
              <IconBookmark filled={false} />
              <span>Semua Loker ({baseJobs.length})</span>
            </span>
          </div>
          {(q || areaFilter || levelFilter || deptFilter || typeFilter) && (
            <button type="button" className="link icon-link" onClick={handleResetFilters}>
              <IconRotateCcw />
              <span>{t?.filters?.reset || 'Reset filter'}</span>
            </button>
          )}
        </div>
      </div>

      {/* Two Column Grid: Job List + Sidebar */}
      <div className="cols">
        <div>
          <div className="count-row">
            <p className="count">
              {filteredJobs.length} {t?.listings?.found ? t.listings.found(filteredJobs.length) : 'lowongan ditemukan'}
            </p>
          </div>

          <div className="list">
            {renderedItems.map((item, idx) => {
              // 1. In-Feed Ad Slot (exact markup from App.jsx & ads.jsx)
              if (item.type === 'ad') {
                const ad = item.data;
                return (
                  <aside
                    key={`ad-${idx}-${ad.id}`}
                    className="ad ad-feed"
                    data-ad-slot="true"
                    onClick={onAdClick}
                  >
                    <span className="ad-tag">Iklan · {ad.sponsor}</span>
                    <div className="ad-main">
                      <strong>{ad.headline}</strong>
                      <p>{ad.body}</p>
                    </div>
                    <button
                      type="button"
                      className="btn btn-soft"
                      data-ad-slot="true"
                      onClick={(e) => {
                        e.stopPropagation();
                        if (onAdClick) onAdClick(e);
                      }}
                    >
                      {ad.cta}
                    </button>
                  </aside>
                );
              }

              // 2. Job Card (exact markup matching JobRow in App.jsx)
              const j = item.data;
              const isSaved = savedIds?.includes(j.id);

              return (
                <article
                  key={`job-${j.id}`}
                  className="card"
                  onClick={() => onOpenDetail(j)}
                  style={{ cursor: 'pointer' }}
                >
                  <div className="card-top">
                    <div className="mono card-logo" aria-label={`${j.title} - ${j.hotel}`}>
                      {initials(j.hotel)}
                    </div>
                    <div className="card-actions">
                      <button
                        type="button"
                        className={`act-btn ${isSaved ? 'on' : ''}`}
                        aria-pressed={isSaved}
                        aria-label={isSaved ? 'Tersimpan' : 'Simpan'}
                        onClick={(e) => {
                          e.stopPropagation();
                          if (toggleSave) toggleSave(j.id);
                        }}
                      >
                        <span>{isSaved ? 'Tersimpan' : 'Simpan'}</span>
                        <IconBookmark filled={isSaved} />
                      </button>
                      <button
                        type="button"
                        className="act-btn mute"
                        aria-label="Sembunyikan"
                        onClick={(e) => {
                          e.stopPropagation();
                        }}
                      >
                        <IconEyeOff />
                      </button>
                    </div>
                  </div>

                  <div className="card-body">
                    <div className="card-meta">
                      <strong>{j.hotel}</strong>
                      <small>{j.posted_at || 'Baru'}</small>
                    </div>
                    <h3>
                      <span>{j.title}</span>
                      {j.is_target && <b className="pill pill-sea">Target</b>}
                    </h3>
                    <div className="tags">
                      <span className="pill">{t?.types?.[j.job_type] || 'Full Time'}</span>
                      <span className="pill">{t?.levels?.[j.experience_level] || j.experience_level}</span>
                      <span className="pill">{j.department}</span>
                    </div>
                  </div>

                  <div className="card-foot">
                    <div className="card-pay">
                      <strong>{formatSalary(j, lang)}</strong>
                      <small>{j.area}</small>
                    </div>
                    <button
                      type="button"
                      className="btn card-apply"
                      onClick={(e) => {
                        e.stopPropagation();
                        onOpenDetail(j);
                      }}
                    >
                      <IconSend />
                      <span>{t?.detail?.applyNow || 'Apply Now'}</span>
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </div>

        {/* Sidebar replicating /lowongan */}
        <aside className="side">
          <div className="tip">
            <h4>{t?.listings?.tipTitle || 'Tips Sukses Melamar'}</h4>
            <p>{t?.listings?.tipBody || 'Lengkapi CV terbaru dalam format PDF dan pastikan nomor kontak WhatsApp selalu aktif.'}</p>
          </div>
        </aside>
      </div>
    </div>
  );
}
