import express from 'express';
import cors from 'cors';
import crypto from 'crypto';
import { pool, memoryStore, hasDb } from './db.js';

const app = express();
const port = process.env.PORT || 5001;

app.use(cors());
app.use(express.json({ limit: '10mb' }));

/**
 * 1. POST /api/experiment/session
 * Body: { user_agent, device_category, viewport_width, viewport_height, device_pixel_ratio, latin_square_order }
 */
app.post('/api/experiment/session', async (req, res) => {
  const {
    respondent_name,
    respondent_age,
    respondent_job,
    user_agent,
    device_category,
    viewport_width,
    viewport_height,
    device_pixel_ratio,
    latin_square_order
  } = req.body;

  const sessionId = crypto.randomUUID();

  try {
    if (hasDb()) {
      const query = `
        INSERT INTO experiment_sessions (
          session_id, respondent_name, respondent_age, respondent_job,
          user_agent, device_category, viewport_width, viewport_height,
          device_pixel_ratio, latin_square_order
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
        RETURNING *;
      `;
      const values = [
        sessionId,
        respondent_name || null,
        respondent_age ? Number(respondent_age) : null,
        respondent_job || null,
        user_agent || null,
        device_category,
        viewport_width,
        viewport_height,
        device_pixel_ratio,
        latin_square_order
      ];
      const result = await pool.query(query, values);
      return res.status(201).json({ success: true, session: result.rows[0] });
    }
  } catch (err) {
    console.error('DB Insert session error, using fallback:', err.message);
  }

  // Fallback in-memory
  const session = {
    session_id: sessionId,
    respondent_name,
    respondent_age,
    respondent_job,
    user_agent,
    device_category,
    viewport_width,
    viewport_height,
    device_pixel_ratio,
    latin_square_order,
    preferred_density: null,
    created_at: new Date().toISOString()
  };
  memoryStore.sessions.set(sessionId, session);
  return res.status(201).json({ success: true, session, fallback: true });
});

/**
 * 2. POST /api/experiment/trial
 * Body: trial metrics + raw_events
 */
app.post('/api/experiment/trial', async (req, res) => {
  const {
    session_id,
    sequence_order,
    ad_density_ratio,
    target_job_id,
    is_completed,
    task_started_at,
    task_completed_at,
    task_duration_ms,
    time_to_first_action_ms,
    navigation_style,
    max_scroll_depth_pct,
    avg_scroll_velocity,
    scroll_reversals_count,
    dead_clicks_count,
    accidental_ad_clicks_count,
    ad_viewable_duration_ms,
    reminder_shown_count,
    off_task_actions_count,
    ease_of_use_score,
    ad_intrusiveness_score,
    raw_events
  } = req.body;

  const trialId = crypto.randomUUID();

  try {
    if (hasDb()) {
      const trialQuery = `
        INSERT INTO experiment_trials (
          trial_id, session_id, sequence_order, ad_density_ratio, target_job_id,
          is_completed, task_started_at, task_completed_at, task_duration_ms,
          time_to_first_action_ms, navigation_style, max_scroll_depth_pct,
          avg_scroll_velocity, scroll_reversals_count, dead_clicks_count,
          accidental_ad_clicks_count, ad_viewable_duration_ms, reminder_shown_count,
          off_task_actions_count, ease_of_use_score, ad_intrusiveness_score
        ) VALUES (
          $1, $2, $3, $4, $5, $6, $7, $8, $9, $10,
          $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21
        ) RETURNING *;
      `;
      const trialValues = [
        trialId,
        session_id,
        sequence_order,
        ad_density_ratio,
        target_job_id,
        is_completed ?? true,
        task_started_at,
        task_completed_at,
        task_duration_ms,
        time_to_first_action_ms,
        navigation_style,
        max_scroll_depth_pct || 0,
        avg_scroll_velocity || 0,
        scroll_reversals_count || 0,
        dead_clicks_count || 0,
        accidental_ad_clicks_count || 0,
        ad_viewable_duration_ms || 0,
        reminder_shown_count || 0,
        off_task_actions_count || 0,
        ease_of_use_score,
        ad_intrusiveness_score
      ];

      const trialResult = await pool.query(trialQuery, trialValues);

      // Batch insert raw interaction logs if available
      if (Array.isArray(raw_events) && raw_events.length > 0) {
        // Construct parametrized bulk insert
        const logValues = [];
        const logPlaceholders = [];
        let counter = 1;

        for (const evt of raw_events) {
          logPlaceholders.push(`($${counter}, $${counter+1}, $${counter+2}, $${counter+3}, $${counter+4}, $${counter+5})`);
          logValues.push(
            trialId,
            evt.event_type || 'unknown',
            evt.pos_x ?? null,
            evt.pos_y ?? null,
            evt.scroll_y ?? null,
            evt.target_element ? String(evt.target_element).slice(0, 100) : null,
            evt.timestamp_offset_ms ?? 0
          );
          counter += 6;
        }

        const logsQuery = `
          INSERT INTO interaction_logs (
            trial_id, event_type, pos_x, pos_y, scroll_y, target_element, timestamp_offset_ms
          ) VALUES ${logPlaceholders.join(', ')};
        `;
        await pool.query(logsQuery, logValues);
      }

      return res.status(201).json({ success: true, trial: trialResult.rows[0], logs_count: raw_events?.length || 0 });
    }
  } catch (err) {
    console.error('DB Insert trial error, using fallback:', err.message);
  }

  // Fallback in-memory
  const trialData = {
    trial_id: trialId,
    session_id,
    sequence_order,
    ad_density_ratio,
    target_job_id,
    is_completed,
    task_started_at,
    task_completed_at,
    task_duration_ms,
    time_to_first_action_ms,
    navigation_style,
    max_scroll_depth_pct,
    avg_scroll_velocity,
    scroll_reversals_count,
    dead_clicks_count,
    accidental_ad_clicks_count,
    ad_viewable_duration_ms,
    reminder_shown_count,
    off_task_actions_count,
    ease_of_use_score,
    ad_intrusiveness_score,
    created_at: new Date().toISOString()
  };
  memoryStore.trials.set(trialId, trialData);
  if (Array.isArray(raw_events)) {
    for (const evt of raw_events) {
      memoryStore.logs.push({ trial_id: trialId, ...evt });
    }
  }

  return res.status(201).json({ success: true, trial: trialData, fallback: true });
});

/**
 * 3. PATCH /api/experiment/session/:sessionId
 * Body: { preferred_density }
 */
app.patch('/api/experiment/session/:sessionId', async (req, res) => {
  const { sessionId } = req.params;
  const { preferred_density } = req.body;

  try {
    if (hasDb()) {
      const query = `
        UPDATE experiment_sessions
        SET preferred_density = $1
        WHERE session_id = $2
        RETURNING *;
      `;
      const result = await pool.query(query, [preferred_density, sessionId]);
      if (result.rows.length === 0) {
        return res.status(404).json({ error: 'Session not found' });
      }
      return res.json({ success: true, session: result.rows[0] });
    }
  } catch (err) {
    console.error('DB Update session error, using fallback:', err.message);
  }

  // Fallback in-memory
  const existing = memoryStore.sessions.get(sessionId);
  if (existing) {
    existing.preferred_density = preferred_density;
    return res.json({ success: true, session: existing, fallback: true });
  }

  return res.status(200).json({ success: true, session: { session_id: sessionId, preferred_density }, fallback: true });
});

/**
 * GET /api/experiment/stats (Utility to inspect gathered dataset)
 */
app.get('/api/experiment/stats', async (req, res) => {
  try {
    if (hasDb()) {
      const sCount = await pool.query('SELECT COUNT(*) FROM experiment_sessions');
      const tCount = await pool.query('SELECT COUNT(*) FROM experiment_trials');
      const lCount = await pool.query('SELECT COUNT(*) FROM interaction_logs');
      return res.json({
        sessions: parseInt(sCount.rows[0].count, 10),
        trials: parseInt(tCount.rows[0].count, 10),
        interaction_logs: parseInt(lCount.rows[0].count, 10)
      });
    }
  } catch (e) {
    // fallback
  }

  res.json({
    sessions: memoryStore.sessions.size,
    trials: memoryStore.trials.size,
    interaction_logs: memoryStore.logs.length,
    fallback_mode: !hasDb()
  });
});

app.listen(port, () => {
  console.log(`🚀 Experiment API Server listening on port ${port}`);
});
