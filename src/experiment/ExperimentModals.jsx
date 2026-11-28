import React from 'react';

export function BriefingModal({ level, totalLevels, targetJob, onStart }) {
  return (
    <div className="exp-modal-backdrop">
      <div className="exp-modal-card">
        <div className="exp-badge">Tugas Usability {level} dari {totalLevels}</div>
        <h2 className="exp-title">Instruksi Pencarian Lowongan</h2>

        <p className="exp-desc">
          Silakan cari lowongan kerja spesifik berikut pada halaman daftar lowongan:
        </p>

        <div className="exp-target-box">
          <div className="exp-target-row">
            <span className="exp-target-label">Posisi Target:</span>
            <span className="exp-target-val title">{targetJob.target_title}</span>
          </div>
          <div className="exp-target-row">
            <span className="exp-target-label">Hotel / Perusahaan:</span>
            <span className="exp-target-val">{targetJob.target_hotel}</span>
          </div>
          <div className="exp-target-row">
            <span className="exp-target-label">Area Lokasi:</span>
            <span className="exp-target-val">{targetJob.target_area}</span>
          </div>
          <div className="exp-target-row">
            <span className="exp-target-label">Departemen:</span>
            <span className="exp-target-val">{targetJob.department}</span>
          </div>
        </div>

        <div className="exp-note">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16" /></svg>
          <span>
            Waktu stopwatch baru mulai berjalan saat Anda menekan tombol di bawah. Silakan cari kartu lowongan target di daftar, <strong>klik kartu lowongan untuk membuka halaman detail</strong>, lalu <strong>klik tombol "Apply Now" pada halaman detail</strong> untuk menyelesaikan tugas!
          </span>
        </div>

        <button className="exp-btn-primary" onClick={onStart}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><polygon points="5 3 19 12 5 21 5 3" /></svg>
          Mulai Tugas Sekarang
        </button>
      </div>
    </div>
  );
}

export function MicroSurveyModal({ level, adDensity, onSubmit }) {
  const [easeScore, setEaseScore] = React.useState(null);
  const [adIntrusivenessScore, setAdIntrusivenessScore] = React.useState(null);
  const [error, setError] = React.useState('');

  const handleSubmit = () => {
    if (!easeScore || !adIntrusivenessScore) {
      setError('Mohon berikan penilaian untuk kedua pertanyaan di bawah.');
      return;
    }
    onSubmit({
      ease_of_use_score: easeScore,
      ad_intrusiveness_score: adIntrusivenessScore
    });
  };

  return (
    <div className="exp-modal-backdrop">
      <div className="exp-modal-card">
        <div className="exp-badge success">Tugas Selesai! 🎉</div>
        <h2 className="exp-title">Evaluasi Singkat (Level {level})</h2>
        <p className="exp-desc">
          Bagus sekali! Anda berhasil menemukan lowongan target. Mohon isi 2 pertanyaan singkat berikut mengenai pengalaman Anda barusan:
        </p>

        {error && <div className="exp-error">{error}</div>}

        <div className="exp-survey-group">
          <label className="exp-survey-label">
            1. Seberapa mudah kamu menemukan lowongan tersebut?
          </label>
          <div className="exp-likert-scale">
            {[1, 2, 3, 4, 5].map((val) => (
              <button
                key={val}
                type="button"
                className={`exp-likert-btn ${easeScore === val ? 'active' : ''}`}
                onClick={() => setEaseScore(val)}
              >
                <span className="num">{val}</span>
                <span className="lbl">{val === 1 ? 'Sangat Sulit' : val === 5 ? 'Sangat Mudah' : ''}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="exp-survey-group">
          <label className="exp-survey-label">
            2. Seberapa mengganggu tata letak iklan pada tampilan barusan?
          </label>
          <div className="exp-likert-scale">
            {[1, 2, 3, 4, 5].map((val) => (
              <button
                key={val}
                type="button"
                className={`exp-likert-btn ${adIntrusivenessScore === val ? 'active' : ''}`}
                onClick={() => setAdIntrusivenessScore(val)}
              >
                <span className="num">{val}</span>
                <span className="lbl">{val === 1 ? 'Tidak Mengganggu' : val === 5 ? 'Sangat Mengganggu' : ''}</span>
              </button>
            ))}
          </div>
        </div>

        <button className="exp-btn-primary" onClick={handleSubmit}>
          Lanjut ke Tahap Berikutnya
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="9 18 15 12 9 6" /></svg>
        </button>
      </div>
    </div>
  );
}

export function ReminderModal({ onDismiss }) {
  React.useEffect(() => {
    // Auto dismiss after 6 seconds if not manually clicked
    const t = setTimeout(() => {
      onDismiss();
    }, 6000);
    return () => clearTimeout(t);
  }, [onDismiss]);

  return (
    <aside className="exp-reminder-toast" role="status" aria-live="polite">
      <div className="exp-reminder-toast-icon" aria-hidden="true">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="10" />
          <line x1="12" y1="8" x2="12" y2="12" />
          <line x1="12" y1="16" x2="12.01" y2="16" />
        </svg>
      </div>
      <div className="exp-reminder-toast-body">
        <strong className="exp-reminder-toast-title">Tips Fokus Tugas</strong>
        <p className="exp-reminder-toast-msg">
          Buka halaman detail kartu lowongan target, lalu klik tombol "Apply Now" pada halaman detail.
        </p>
      </div>
      <button
        type="button"
        className="exp-reminder-toast-close"
        onClick={onDismiss}
        aria-label="Tutup pemberitahuan"
      >
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <line x1="18" y1="6" x2="6" y2="18" />
          <line x1="6" y1="6" x2="18" y2="18" />
        </svg>
      </button>
    </aside>
  );
}

export function FinalPreferenceModal({ onSubmit }) {
  const [selectedDensity, setSelectedDensity] = React.useState(null);
  const [error, setError] = React.useState('');

  const handleFinish = () => {
    if (!selectedDensity) {
      setError('Silakan pilih salah satu opsi kepadatan iklan.');
      return;
    }
    onSubmit(selectedDensity);
  };

  return (
    <div className="exp-modal-backdrop">
      <div className="exp-modal-card wide">
        <div className="exp-badge success">Eksperimen Selesai! 🏆</div>
        <h2 className="exp-title">Pilihan Preferensi Kepadatan Iklan</h2>
        <p className="exp-desc">
          Terima kasih telah menyelesaikan ketiga tugas pengujian! Anda telah mencoba 3 tingkat kepadatan iklan berbeda (10%, 20%, dan 30%).
          Manakah tampilan rasio iklan yang paling nyaman dan dapat Anda toleransi?
        </p>

        <div className="exp-tradeoff-notice">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10" /><line x1="12" y1="16" x2="12" y2="12" /><line x1="12" y1="8" x2="12.01" y2="8" /></svg>
          <div>
            <strong>Catatan Pertimbangan Monetisasi vs Pengalaman Pengguna:</strong>
            <p>
              Iklan merupakan sumber daya utama agar layanan pencarian kerja HHRMA Hotel Bali dapat terus beroperasi secara gratis bagi seluruh pencari kerja. Namun, kenyamanan dan kemudahan eksplorasi Anda tetap menjadi prioritas utama kami.
              Pilihlah rasio yang menurut Anda memberikan <strong>keseimbangan paling ideal antara toleransi Anda terhadap iklan dan keberlanjutan operasional platform</strong>.
            </p>
          </div>
        </div>

        {error && <div className="exp-error">{error}</div>}

        <div className="exp-preference-grid">
          <div
            className={`exp-pref-card ${selectedDensity === 10 ? 'selected' : ''}`}
            onClick={() => setSelectedDensity(10)}
          >
            <div className="exp-pref-header">
              <span className="ratio-title">Kepadatan Rendah</span>
              <span className="ratio-tag">10% Iklan</span>
            </div>
            <p className="exp-pref-desc">
              Jumlah iklan sangat minim (~1-2 slot per 20 lowongan). Interupsi scrolling paling rendah, namun kontribusi keberlanjutan monetisasi platform minim.
            </p>
            <div className="exp-pref-radio">
              <input
                type="radio"
                name="pref_density"
                id="pref_10"
                checked={selectedDensity === 10}
                onChange={() => setSelectedDensity(10)}
              />
              <label htmlFor="pref_10">Pilih Opsi Ini</label>
            </div>
          </div>

          <div
            className={`exp-pref-card ${selectedDensity === 20 ? 'selected' : ''}`}
            onClick={() => setSelectedDensity(20)}
          >
            <div className="exp-pref-header">
              <span className="ratio-title">Kepadatan Seimbang</span>
              <span className="ratio-tag">20% Iklan</span>
            </div>
            <p className="exp-pref-desc">
              Jumlah iklan proporsional (~4 slot per 20 lowongan). Menjaga kenyamanan membaca lowongan kerja sekaligus mendukung operasional portal tetap gratis.
            </p>
            <div className="exp-pref-radio">
              <input
                type="radio"
                name="pref_density"
                id="pref_20"
                checked={selectedDensity === 20}
                onChange={() => setSelectedDensity(20)}
              />
              <label htmlFor="pref_20">Pilih Opsi Ini</label>
            </div>
          </div>

          <div
            className={`exp-pref-card ${selectedDensity === 30 ? 'selected' : ''}`}
            onClick={() => setSelectedDensity(30)}
          >
            <div className="exp-pref-header">
              <span className="ratio-title">Kepadatan Tinggi</span>
              <span className="ratio-tag">30% Iklan</span>
            </div>
            <p className="exp-pref-desc">
              Jumlah iklan intensif (~6 slot per 20 lowongan). Mendukung monetisasi maksimal platform, namun memerlukan toleransi visual scrolling lebih tinggi.
            </p>
            <div className="exp-pref-radio">
              <input
                type="radio"
                name="pref_density"
                id="pref_30"
                checked={selectedDensity === 30}
                onChange={() => setSelectedDensity(30)}
              />
              <label htmlFor="pref_30">Pilih Opsi Ini</label>
            </div>
          </div>
        </div>

        <button className="exp-btn-primary" onClick={handleFinish}>
          Kirim Hasil & Selesaikan Sesi
        </button>
      </div>
    </div>
  );
}
