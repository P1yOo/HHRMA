import React from 'react';
import { formatSalary, formatAgo } from '../lib/i18n';
import { usePrefs } from '../lib/prefs';

const IconSend = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M14.536 21.686a.5.5 0 0 0 .937-.024l6.5-19a.496.496 0 0 0-.635-.635l-19 6.5a.5.5 0 0 0-.024.937l7.93 3.18a2 2 0 0 1 1.112 1.11z" />
    <path d="m21.854 2.147-10.94 10.939" />
  </svg>
);
const IconArrowLeft = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="m15 18-6-6 6-6" />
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

const initials = h => h.split(' ').slice(0, 2).map(w => w[0]).join('');

export function ExperimentJobDetail({ job, onBack, onApplyClick }) {
  const { lang, t, savedIds, toggleSave } = usePrefs();
  const isSaved = savedIds?.includes(job.id);

  const responsibilities = job.responsibilities || [
    'Memimpin dan mengkoordinasikan operasional departemen terkait secara efisien dan konsisten.',
    'Menjaga standar kualitas layanan hospitality bintang 5 dan kepuasan tamu yang tinggi.',
    'Mengembangkan dan melatih tim kerja untuk mencapai target produktivitas dan KPI berkala.',
    'Bekerja sama erat dengan jajaran manajemen senior dalam perencanaan strategi dan efisiensi biaya.'
  ];

  const requirements = job.requirements || [
    'Pengalaman kerja relevan minimal 2-4 tahun di hotel resor berbintang 4 atau 5 di Bali.',
    'Keterampilan komunikasi bahasa Inggris yang fasih, baik lisan maupun tertulis.',
    'Kepemimpinan yang kuat, proaktif, dan berorientasi pada kepuasan tamu prima.',
    'Mampu bekerja fleksibel dalam jadwal operasional hospitality.'
  ];

  const benefits = job.benefits || [
    'Paket gaji kompetitif ditambah service charge bulanan hotel.',
    'BPJS Ketenagakerjaan & BPJS Kesehatan lengkap serta asuransi swasta tambahan.',
    'Makan harian duty meal berkualitas dan seragam kerja disediakan.',
    'Peluang pengembangan karir dan sertifikasi industri pariwisata.'
  ];

  return (
    <div className="wrap page">
      {/* Breadcrumb replicate */}
      <nav className="crumbs" aria-label="Breadcrumb">
        <span className="muted">{t?.nav?.home || 'Beranda'}</span>
        <span className="crumbs-sep" aria-hidden="true">/</span>
        <span className="muted" onClick={onBack} style={{ cursor: 'pointer' }}>
          {t?.listings?.title || 'Semua Lowongan'}
        </span>
        <span className="crumbs-sep" aria-hidden="true">/</span>
        <span aria-current="page">{job.title}</span>
      </nav>

      {/* Back button */}
      <button type="button" className="back" onClick={onBack}>
        <IconArrowLeft />
        <span>{t?.detail?.back || 'Kembali'}</span>
      </button>

      {/* Main Detail Grid */}
      <div className="cols detail">
        <article className="panel">
          <div className="d-head">
            <div className="mono lg">{initials(job.hotel)}</div>
            <div className="d-title">
              <h1>{job.title}</h1>
              <p>{job.hotel}, {job.area}</p>
            </div>
          </div>

          <div className="facts">
            <div>
              <small>{t?.detail?.salary || 'Gaji'}</small>
              <b>{formatSalary(job, lang)}</b>
            </div>
            <div>
              <small>{t?.detail?.level || 'Tingkat'}</small>
              <b>{t?.levels?.[job.experience_level] || job.experience_level}</b>
            </div>
            <div>
              <small>{t?.detail?.type || 'Tipe'}</small>
              <b>{t?.types?.[job.job_type] || 'Full Time'}</b>
            </div>
            <div>
              <small>{t?.detail?.dept || 'Departemen'}</small>
              <b>{job.department}</b>
            </div>
          </div>

          <p className="sum">
            {job.summary || `${job.hotel} membuka kesempatan berkarir profesional untuk posisi ${job.title} di area ${job.area}, Bali.`}
          </p>

          <section>
            <h2>{t?.detail?.responsibilities || 'Tanggung Jawab'}</h2>
            <ul>
              {responsibilities.map((x, i) => <li key={i}>{x}</li>)}
            </ul>
          </section>

          <section>
            <h2>{t?.detail?.requirements || 'Persyaratan'}</h2>
            <ul>
              {requirements.map((x, i) => <li key={i}>{x}</li>)}
            </ul>
          </section>

          <section>
            <h2>{t?.detail?.benefits || 'Benefit & Fasilitas'}</h2>
            <ul>
              {benefits.map((x, i) => <li key={i}>{x}</li>)}
            </ul>
          </section>
        </article>

        {/* Aside Apply Box */}
        <aside className="side stick">
          <div className="apply">
            <h4>{t?.detail?.interested || 'Tertarik melamar?'}</h4>
            <p>
              {t?.detail?.postedPrefix || 'Dipasang'} {job.posted_at || 'baru saja'}. {t?.detail?.postedSuffix || 'Kirim lamaran segera.'}
            </p>
            <button
              type="button"
              className="btn block"
              id="exp-detail-apply-btn"
              onClick={onApplyClick}
            >
              <IconSend />
              <span>{t?.detail?.applyNow || 'Apply Now'}</span>
            </button>

            <div className="apply-prefs">
              <button
                type="button"
                className={`act-btn ${isSaved ? 'on' : ''}`}
                onClick={() => toggleSave && toggleSave(job.id)}
              >
                <IconBookmark filled={isSaved} />
                <span>{isSaved ? 'Tersimpan' : 'Simpan'}</span>
              </button>
              <button type="button" className="act-btn mute">
                <IconEyeOff />
                <span>Sembunyikan</span>
              </button>
            </div>
          </div>
        </aside>
      </div>

      {/* Mobile Sticky Bar */}
      <div className="mbar">
        <div className="mbar-info">
          <b>{formatSalary(job, lang)}</b>
        </div>
        <div className="mbar-act">
          <button
            type="button"
            className="btn mbar-btn"
            id="exp-mobile-apply-btn"
            onClick={onApplyClick}
          >
            <IconSend />
            <span>{t?.detail?.applyNow || 'Apply Now'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
