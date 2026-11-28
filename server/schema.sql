CREATE TABLE IF NOT EXISTS experiment_sessions (
    session_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    respondent_name VARCHAR(100),
    respondent_age INT,
    respondent_job VARCHAR(100),
    user_agent TEXT,
    device_category VARCHAR(20) NOT NULL,
    viewport_width INT NOT NULL,
    viewport_height INT NOT NULL,
    device_pixel_ratio NUMERIC(4,2),
    latin_square_order VARCHAR(20) NOT NULL,
    preferred_density INT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS experiment_trials (
    trial_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    session_id UUID REFERENCES experiment_sessions(session_id) ON DELETE CASCADE,
    sequence_order INT NOT NULL,
    ad_density_ratio INT NOT NULL,
    target_job_id VARCHAR(50) NOT NULL,
    is_completed BOOLEAN DEFAULT TRUE,
    
    -- Timing Murni Per-Task
    task_started_at TIMESTAMP WITH TIME ZONE NOT NULL,
    task_completed_at TIMESTAMP WITH TIME ZONE NOT NULL,
    task_duration_ms INT NOT NULL,
    time_to_first_action_ms INT NOT NULL,
    
    -- Metrik Perilaku & Fuzzy Inputs
    navigation_style VARCHAR(30) NOT NULL,
    max_scroll_depth_pct NUMERIC(5,2) DEFAULT 0,
    avg_scroll_velocity NUMERIC(8,2) DEFAULT 0,
    scroll_reversals_count INT DEFAULT 0,
    dead_clicks_count INT DEFAULT 0,
    accidental_ad_clicks_count INT DEFAULT 0,
    ad_viewable_duration_ms INT DEFAULT 0,
    reminder_shown_count INT DEFAULT 0,
    off_task_actions_count INT DEFAULT 0,
    
    -- Micro-Survey
    ease_of_use_score INT CHECK (ease_of_use_score BETWEEN 1 AND 5),
    ad_intrusiveness_score INT CHECK (ad_intrusiveness_score BETWEEN 1 AND 5),
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS interaction_logs (
    log_id BIGSERIAL PRIMARY KEY,
    trial_id UUID REFERENCES experiment_trials(trial_id) ON DELETE CASCADE,
    event_type VARCHAR(30) NOT NULL,
    pos_x INT,
    pos_y INT,
    scroll_y INT,
    target_element VARCHAR(100),
    timestamp_offset_ms INT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_trials_session_id ON experiment_trials(session_id);
CREATE INDEX IF NOT EXISTS idx_trials_density_device ON experiment_trials(ad_density_ratio);
CREATE INDEX IF NOT EXISTS idx_logs_trial_id ON interaction_logs(trial_id);
