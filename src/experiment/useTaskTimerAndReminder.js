import { useState, useRef, useEffect, useCallback } from 'react';

/**
 * useTaskTimerAndReminder
 * Handles:
 * 1. Pure per-task timer (performance.now()) starting exactly at "Mulai Tugas"
 * 2. 15-second automatic focus reminder popup
 * 3. >= 3 off-task action counter (wrong job card clicks / excessive reversals / dead clicks)
 */
export function useTaskTimerAndReminder({ isRunning, onTriggerReminder }) {
  const [elapsedMs, setElapsedMs] = useState(0);
  const [showReminder, setShowReminder] = useState(false);
  const startTimeRef = useRef(null);
  const offTaskActionsCount = useRef(0);
  const reminderShownCount = useRef(0);
  const timerIntervalRef = useRef(null);
  const reminderTimeoutRef = useRef(null);

  const startTimer = useCallback(() => {
    const now = performance.now();
    startTimeRef.current = now;
    setElapsedMs(0);
    offTaskActionsCount.current = 0;
    setShowReminder(false);

    // Live display counter (updates every 100ms)
    if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
    timerIntervalRef.current = setInterval(() => {
      if (startTimeRef.current) {
        setElapsedMs(Math.round(performance.now() - startTimeRef.current));
      }
    }, 100);

    // 15-second reminder timeout
    if (reminderTimeoutRef.current) clearTimeout(reminderTimeoutRef.current);
    reminderTimeoutRef.current = setTimeout(() => {
      triggerReminder('time_exceeded');
    }, 15000);
  }, []);

  const triggerReminder = useCallback((reason) => {
    setShowReminder(true);
    reminderShownCount.current += 1;
    if (onTriggerReminder) onTriggerReminder(reason, reminderShownCount.current);
  }, [onTriggerReminder]);

  const recordOffTaskAction = useCallback((actionType) => {
    if (!startTimeRef.current) return;
    offTaskActionsCount.current += 1;
    
    // Check if threshold >= 3 actions reached
    if (offTaskActionsCount.current >= 3 && !showReminder) {
      triggerReminder('off_task_threshold');
    }
  }, [showReminder, triggerReminder]);

  const dismissReminder = useCallback(() => {
    setShowReminder(false);
  }, []);

  const stopTimer = useCallback(() => {
    if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
    if (reminderTimeoutRef.current) clearTimeout(reminderTimeoutRef.current);
    const finalDuration = startTimeRef.current ? Math.round(performance.now() - startTimeRef.current) : 0;
    return finalDuration;
  }, []);

  useEffect(() => {
    return () => {
      if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
      if (reminderTimeoutRef.current) clearTimeout(reminderTimeoutRef.current);
    };
  }, []);

  return {
    startTimeRef,
    elapsedMs,
    showReminder,
    offTaskActionsCount,
    reminderShownCount,
    startTimer,
    stopTimer,
    recordOffTaskAction,
    dismissReminder
  };
}
