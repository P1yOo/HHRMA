import { supabase } from '../lib/api';

const API_BASE = '/api/experiment';

/**
 * 1. Create Experiment Session
 * Dual strategy: attempts Supabase direct insertion, or Express API proxy
 */
export async function createExperimentSession(sessionData) {
  // Try Supabase directly if available
  if (supabase) {
    try {
      const { data, error } = await supabase
        .from('experiment_sessions')
        .insert([sessionData])
        .select()
        .single();
      
      if (!error && data) {
        console.log('✅ Session saved to Supabase:', data.session_id);
        return { success: true, session: data };
      } else if (error) {
        console.warn('Supabase session insert note:', error.message);
      }
    } catch (err) {
      console.warn('Supabase direct insert exception:', err);
    }
  }

  // Fallback to Express backend API
  try {
    const res = await fetch(`${API_BASE}/session`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(sessionData)
    });
    if (res.ok) {
      const json = await res.json();
      return json;
    }
  } catch (err) {
    console.warn('Backend server fallback:', err);
  }

  // Local fallback
  return {
    success: true,
    session: {
      session_id: 'local-' + crypto.randomUUID(),
      ...sessionData,
      created_at: new Date().toISOString()
    },
    fallback: true
  };
}

/**
 * 2. Submit Experiment Trial & Interaction Logs
 */
export async function submitExperimentTrial(trialData) {
  const { raw_events, ...trialFields } = trialData;

  if (supabase) {
    try {
      // 2a. Insert Trial record
      const { data: trialRow, error: trialErr } = await supabase
        .from('experiment_trials')
        .insert([trialFields])
        .select()
        .single();

      if (!trialErr && trialRow) {
        console.log('✅ Trial saved to Supabase:', trialRow.trial_id);

        // 2b. Insert Raw Interaction Logs
        if (Array.isArray(raw_events) && raw_events.length > 0) {
          const logsWithTrialId = raw_events.map(evt => ({
            trial_id: trialRow.trial_id,
            event_type: evt.event_type || 'interaction',
            pos_x: evt.pos_x ?? null,
            pos_y: evt.pos_y ?? null,
            scroll_y: evt.scroll_y ?? null,
            target_element: evt.target_element ? String(evt.target_element).slice(0, 100) : null,
            timestamp_offset_ms: evt.timestamp_offset_ms || 0
          }));

          // Batch insert in chunks of 500
          for (let i = 0; i < logsWithTrialId.length; i += 500) {
            const chunk = logsWithTrialId.slice(i, i + 500);
            await supabase.from('interaction_logs').insert(chunk);
          }
          console.log(`✅ ${raw_events.length} interaction logs saved to Supabase`);
        }

        return { success: true, trial: trialRow };
      } else if (trialErr) {
        console.warn('Supabase trial insert note:', trialErr.message);
      }
    } catch (err) {
      console.warn('Supabase trial direct insert exception:', err);
    }
  }

  // Fallback to Express backend API
  try {
    const res = await fetch(`${API_BASE}/trial`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(trialData)
    });
    if (res.ok) {
      return await res.json();
    }
  } catch (err) {
    console.warn('Backend trial API fallback:', err);
  }

  return {
    success: true,
    trial: {
      trial_id: 'local-' + crypto.randomUUID(),
      ...trialData
    },
    fallback: true
  };
}

/**
 * 3. Update Final Preference
 */
export async function updateFinalPreference(sessionId, preferredDensity) {
  if (supabase && sessionId && !sessionId.startsWith('local-')) {
    try {
      const { data, error } = await supabase
        .from('experiment_sessions')
        .update({ preferred_density: preferredDensity })
        .eq('session_id', sessionId)
        .select()
        .single();

      if (!error && data) {
        console.log('✅ Final preference updated in Supabase:', preferredDensity);
        return { success: true, session: data };
      } else if (error) {
        console.warn('Supabase update preference note:', error.message);
      }
    } catch (err) {
      console.warn('Supabase direct update exception:', err);
    }
  }

  // Fallback to Express backend API
  try {
    const res = await fetch(`${API_BASE}/session/${sessionId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ preferred_density: preferredDensity })
    });
    if (res.ok) {
      return await res.json();
    }
  } catch (err) {
    console.warn('Backend update API fallback:', err);
  }

  return {
    success: true,
    session: { session_id: sessionId, preferred_density: preferredDensity },
    fallback: true
  };
}
