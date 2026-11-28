import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  EXPERIMENT_TARGETS,
  LATIN_SQUARE_ORDERS,
  parseLatinSquareOrder
} from './experimentData';
import { useExperimentTracker } from './useExperimentTracker';
import { useTaskTimerAndReminder } from './useTaskTimerAndReminder';
import {
  BriefingModal,
  MicroSurveyModal,
  ReminderModal,
  FinalPreferenceModal
} from './ExperimentModals';
import { ExperimentJobList } from './ExperimentJobList';
import { ExperimentJobDetail } from './ExperimentJobDetail';
import {
  createExperimentSession,
  submitExperimentTrial,
  updateFinalPreference
} from './api';
import './experiment.css';

// States: INTRO -> BRIEFING -> RUNNING -> MICRO_SURVEY -> FINAL_PREFERENCE -> COMPLETED
export function ExperimentApp() {
  const [phase, setPhase] = useState('INTRO');
  const [session, setSession] = useState(null);
  const [currentLevelIdx, setCurrentLevelIdx] = useState(0); // 0, 1, 2
  const [densitySequence, setDensitySequence] = useState([10, 20, 30]);
  const [completedTrials, setCompletedTrials] = useState([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [activeJobDetail, setActiveJobDetail] = useState(null); // null means showing list, object means showing detail

  // Respondent Identity Form State
  const [respondent, setRespondent] = useState({
    name: '',
    age: '',
    job: ''
  });
  const [formError, setFormError] = useState('');

  // Per-task timing & reminder state
  const isRunning = phase === 'RUNNING';
  const taskStartedAtRef = useRef(null);

  const {
    startTimeRef,
    elapsedMs,
    showReminder,
    offTaskActionsCount,
    reminderShownCount,
    startTimer,
    stopTimer,
    recordOffTaskAction,
    dismissReminder
  } = useTaskTimerAndReminder({
    isRunning,
    onTriggerReminder: (reason, count) => {
      tracker.logRawEvent('reminder_triggered', null, `reminder_${reason}_#${count}`);
    }
  });

  const tracker = useExperimentTracker({
    isRunning,
    startTimeRef,
    onRecordOffTaskAction: (type) => recordOffTaskAction(type)
  });

  const activeTarget = EXPERIMENT_TARGETS[currentLevelIdx] || EXPERIMENT_TARGETS[0];
  const activeDensity = densitySequence[currentLevelIdx] ?? 10;

  // 1. INTRO: Initialize session with Respondent Identity & Device Context & Latin Square Order
  const initializeSession = useCallback(async (e) => {
    if (e) e.preventDefault();
    setFormError('');

    if (!respondent.name.trim()) {
      setFormError('Mohon isi nama lengkap atau panggilan Anda.');
      return;
    }
    if (!respondent.age || Number(respondent.age) < 15 || Number(respondent.age) > 85) {
      setFormError('Mohon masukkan umur yang valid (contoh: 24).');
      return;
    }
    if (!respondent.job.trim()) {
      setFormError('Mohon isi profesi atau pekerjaan saat ini (contoh: Mahasiswa, Staff Front Office, Jobseeker).');
      return;
    }

    setIsSubmitting(true);
    const width = window.innerWidth;
    const height = window.innerHeight;
    const dpr = window.devicePixelRatio || 1;
    const userAgent = navigator.userAgent;

    let deviceCategory = 'desktop';
    if (width < 768) deviceCategory = 'mobile';
    else if (width <= 1024) deviceCategory = 'tablet';

    // Latin Square counterbalancing selection (random 1 of 3)
    const selectedOrderStr = LATIN_SQUARE_ORDERS[Math.floor(Math.random() * LATIN_SQUARE_ORDERS.length)];
    const parsedOrders = parseLatinSquareOrder(selectedOrderStr);
    setDensitySequence(parsedOrders);

    const sessionPayload = {
      respondent_name: respondent.name.trim(),
      respondent_age: parseInt(respondent.age, 10),
      respondent_job: respondent.job.trim(),
      user_agent: userAgent,
      device_category: deviceCategory,
      viewport_width: width,
      viewport_height: height,
      device_pixel_ratio: parseFloat(dpr.toFixed(2)),
      latin_square_order: selectedOrderStr
    };

    const res = await createExperimentSession(sessionPayload);
    if (res && res.session) {
      setSession(res.session);
    }
    setIsSubmitting(false);
    setPhase('BRIEFING');
  }, [respondent]);

  // 2. Transition from BRIEFING to RUNNING
  const handleStartTask = () => {
    window.scrollTo({ top: 0, behavior: 'instant' });
    tracker.resetTracker();
    setActiveJobDetail(null);
    taskStartedAtRef.current = new Date().toISOString();
    startTimer();
    setPhase('RUNNING');
  };

    // Open detail page of a job
    const handleOpenDetail = (job) => {
      tracker.logRawEvent('open_job_detail', null, `job_${job.id}`);
      setActiveJobDetail(job);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    // Back to list from detail
    const handleBackToList = () => {
      tracker.logRawEvent('back_to_job_list', null, 'back_button');
      setActiveJobDetail(null);
    };

    // 3. User clicks "Apply Now" on the Detail Page!
    const handleDetailApplyClick = () => {
      if (!activeJobDetail) return;
      const isTarget = activeJobDetail.is_target;

      if (!isTarget) {
        // User clicked Apply Now on wrong job
        tracker.logRawEvent('wrong_target_apply_click', null, `job_${activeJobDetail.id}`);
        recordOffTaskAction('wrong_target_apply');
        alert(`Anda mengklik "Apply Now" untuk "${activeJobDetail.title}"! Target tugas Anda adalah "${activeTarget.target_title}". Silakan kembali dan cari lowongan target.`);
        return;
      }

      // TARGET FOUND AND APPLIED!
      const finalDurationMs = stopTimer();
      const taskCompletedAt = new Date().toISOString();

      // Compile telemetry
      const compiled = tracker.getCompiledMetrics();

      const trialData = {
        session_id: session?.session_id,
        sequence_order: currentLevelIdx + 1,
        ad_density_ratio: activeDensity,
        target_job_id: activeJobDetail.id,
        is_completed: true,
        task_started_at: taskStartedAtRef.current,
        task_completed_at: taskCompletedAt,
        task_duration_ms: finalDurationMs,
        time_to_first_action_ms: compiled.timeToFirstActionMs || finalDurationMs,
        navigation_style: compiled.navigationStyle,
        max_scroll_depth_pct: compiled.maxScrollDepthPct,
        avg_scroll_velocity: compiled.avgScrollVelocity,
        scroll_reversals_count: compiled.scrollReversalsCount,
        dead_clicks_count: compiled.deadClicksCount,
        accidental_ad_clicks_count: compiled.accidentalAdClicksCount,
        ad_viewable_duration_ms: compiled.adViewableDurationMs,
        reminder_shown_count: reminderShownCount.current,
        off_task_actions_count: offTaskActionsCount.current,
        raw_events: compiled.rawEvents
      };

      setCompletedTrials((prev) => [...prev, trialData]);
      setActiveJobDetail(null);
      setPhase('MICRO_SURVEY');
    };

    // Handle ad click
    const handleAdClick = (e) => {
      tracker.logRawEvent('ad_slot_click', e, 'ad_slot');
      recordOffTaskAction('ad_click');
    };

    // 4. MICRO_SURVEY submission
    const handleSurveySubmit = async ({ ease_of_use_score, ad_intrusiveness_score }) => {
      const currentTrialData = completedTrials[completedTrials.length - 1];
      if (currentTrialData) {
        currentTrialData.ease_of_use_score = ease_of_use_score;
        currentTrialData.ad_intrusiveness_score = ad_intrusiveness_score;

        // Submit to backend
        submitExperimentTrial(currentTrialData);
      }

      // Check if next level or final preference
      if (currentLevelIdx < 2) {
        setCurrentLevelIdx((prev) => prev + 1);
        setPhase('BRIEFING');
      } else {
        setPhase('FINAL_PREFERENCE');
      }
    };

    // 5. FINAL_PREFERENCE submission
    const handleFinalPreferenceSubmit = async (preferredDensity) => {
      if (session?.session_id) {
        await updateFinalPreference(session.session_id, preferredDensity);
      }
      setPhase('COMPLETED');
    };

    // Format stopwatch elapsed mm:ss
    const formatTime = (ms) => {
      const totalSec = Math.floor(ms / 1000);
      const m = Math.floor(totalSec / 60);
      const s = totalSec % 60;
      return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
    };

    return (
      <div className="exp-container">
        {/* Intro Modal with Respondent Identification */}
        {phase === 'INTRO' && (
          <div className="exp-modal-backdrop">
            <div className="exp-modal-card">
              <div className="exp-badge">Usability Study · Ad Density</div>
              <h2 className="exp-title">Eksperimen Interaksi Portal Lowongan Kerja</h2>
              <p className="exp-desc">
                Selamat datang! Dalam eksperimen ini Anda diminta menyelesaikan <strong>3 tugas pencarian lowongan kerja</strong> dengan variasi tata letak iklan yang berbeda untuk evaluasi sistem kecerdasan buatan (Fuzzy Inference System).
              </p>

              <form onSubmit={initializeSession} className="exp-identity-form">
                <div className="exp-form-header">
                  <strong>Identitas Responden</strong>
                  <small>Data digunakan untuk keperluan validasi dataset usability.</small>
                </div>

                {formError && <div className="exp-error">{formError}</div>}

                <div className="exp-field">
                  <label htmlFor="resp_name">Nama Lengkap / Panggilan *</label>
                  <input
                    id="resp_name"
                    type="text"
                    required
                    placeholder="Contoh: Adrian P."
                    value={respondent.name}
                    onChange={(e) => setRespondent((prev) => ({ ...prev, name: e.target.value }))}
                  />
                </div>

                <div className="exp-field-row">
                  <div className="exp-field" style={{ flex: '0 0 110px' }}>
                    <label htmlFor="resp_age">Umur *</label>
                    <input
                      id="resp_age"
                      type="number"
                      min="15"
                      max="85"
                      required
                      placeholder="Contoh: 23"
                      value={respondent.age}
                      onChange={(e) => setRespondent((prev) => ({ ...prev, age: e.target.value }))}
                    />
                  </div>
                  <div className="exp-field" style={{ flex: 1 }}>
                    <label htmlFor="resp_job">Pekerjaan / Profesi Saat Ini *</label>
                    <input
                      id="resp_job"
                      type="text"
                      required
                      placeholder="Contoh: Mahasiswa / Front Office Staff"
                      value={respondent.job}
                      onChange={(e) => setRespondent((prev) => ({ ...prev, job: e.target.value }))}
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="exp-btn-primary"
                  style={{ width: '100%', marginTop: '6px' }}
                  disabled={isSubmitting}
                >
                  {isSubmitting ? 'Menyiapkan Sesi...' : 'Lanjut ke Instruksi Tugas'}
                </button>
              </form>
            </div>
          </div>
        )}

        {/* Briefing Modal */}
        {phase === 'BRIEFING' && (
          <BriefingModal
            level={currentLevelIdx + 1}
            totalLevels={3}
            targetJob={activeTarget}
            onStart={handleStartTask}
          />
        )}

        {/* Running Phase: Floating Badge */}
        {phase === 'RUNNING' && (
          <div className="exp-floating-badge" data-interactive="true">
            <div className="exp-badge-info">
              <span className="exp-badge-sub">Target Level {currentLevelIdx + 1}/3</span>
              <span className="exp-badge-target">{activeTarget.target_title}</span>
            </div>
            <div className="exp-badge-timer">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" /></svg>
              <span>{formatTime(elapsedMs)}</span>
            </div>
          </div>
        )}

          {/* Running Phase: Job List OR Job Detail */ }
      {phase === 'RUNNING' && !activeJobDetail && (
          <ExperimentJobList
            targetJob={activeTarget}
            densityRatio={activeDensity}
            onOpenDetail={handleOpenDetail}
            onAdClick={handleAdClick}
            onSearchChange={() => tracker.recordSearchAction()}
          />
        )}

        {phase === 'RUNNING' && activeJobDetail && (
          <ExperimentJobDetail
            job={activeJobDetail}
            onBack={handleBackToList}
            onApplyClick={handleDetailApplyClick}
          />
        )}

        {/* Focus Reminder Modal */}
        {showReminder && isRunning && (
          <ReminderModal onDismiss={dismissReminder} />
        )}

        {/* Micro-Survey Modal */}
        {phase === 'MICRO_SURVEY' && (
          <MicroSurveyModal
            level={currentLevelIdx + 1}
            adDensity={activeDensity}
            onSubmit={handleSurveySubmit}
          />
        )}

        {/* Final Preference Modal */}
        {phase === 'FINAL_PREFERENCE' && (
          <FinalPreferenceModal onSubmit={handleFinalPreferenceSubmit} />
        )}

        {/* Completed Thank You Screen */}
        {phase === 'COMPLETED' && (
          <div className="exp-modal-backdrop">
            <div className="exp-modal-card">
              <div className="exp-badge success">Selesai</div>
              <h2 className="exp-title">Terima Kasih Banyak! 🙌</h2>
              <p className="exp-desc">
                Data eksperimen dan telemetri interaksi Anda telah berhasil disimpan sebagai <em>ground truth</em> dataset Fuzzy Inference System (FIS).
              </p>
              <div className="exp-target-box">
                <div className="exp-target-row">
                  <span className="exp-target-label">ID Sesi:</span>
                  <span className="exp-target-val" style={{ fontSize: '0.8rem', fontFamily: 'monospace' }}>
                    {session?.session_id}
                  </span>
                </div>
                <div className="exp-target-row">
                  <span className="exp-target-label">Urutan Latin Square:</span>
                  <span className="exp-target-val">{densitySequence.join('% → ')}%</span>
                </div>
                <div className="exp-target-row">
                  <span className="exp-target-label">Total Tugas Diselesaikan:</span>
                  <span className="exp-target-val">3 dari 3</span>
                </div>
              </div>
              <button
                className="exp-btn-primary"
                onClick={() => {
                  window.location.href = '/';
                }}
              >
                Kembali ke Beranda Utama
              </button>
            </div>
          </div>
        )}
      </div>
    );
  }
