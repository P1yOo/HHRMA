import { useRef, useEffect, useCallback } from 'react';

export function useExperimentTracker({ isRunning, startTimeRef, onRecordOffTaskAction }) {
  const metricsRef = useRef({
    timeToFirstActionMs: null,
    navigationStyle: 'scroll_dominant', // default
    maxScrollDepthPct: 0,
    avgScrollVelocity: 0,
    scrollReversalsCount: 0,
    deadClicksCount: 0,
    accidentalAdClicksCount: 0,
    adViewableDurationMs: 0,
    rawEvents: []
  });

  const lastScrollY = useRef(0);
  const lastScrollDirection = useRef(null); // 'down' or 'up'
  const reversalAnchorY = useRef(0);
  const scrollSamples = useRef([]); // { time, deltaY }
  const searchInteractions = useRef(0);
  const scrollInteractions = useRef(0);
  const viewableAdsTimers = useRef(new Map()); // adElement -> visibleStartTime

  const logRawEvent = useCallback((type, e, customTarget) => {
    if (!isRunning || !startTimeRef.current) return;
    const now = performance.now();
    const offsetMs = Math.round(now - startTimeRef.current);

    if (metricsRef.current.timeToFirstActionMs === null && offsetMs > 0) {
      metricsRef.current.timeToFirstActionMs = offsetMs;
    }

    const eventData = {
      event_type: type,
      pos_x: e ? Math.round(e.clientX ?? 0) : null,
      pos_y: e ? Math.round(e.clientY ?? 0) : null,
      scroll_y: Math.round(window.scrollY),
      target_element: customTarget || (e?.target ? e.target.tagName.toLowerCase() + (e.target.className ? '.' + String(e.target.className).split(' ')[0] : '') : 'window'),
      timestamp_offset_ms: offsetMs
    };

    // Keep log reasonable in size (limit to 3000 events per trial)
    if (metricsRef.current.rawEvents.length < 3000) {
      metricsRef.current.rawEvents.push(eventData);
    }
  }, [isRunning, startTimeRef]);

  // Click & Dead Click tracking
  useEffect(() => {
    if (!isRunning) return;

    const handleClick = (e) => {
      const target = e.target;
      const adSlot = target.closest('[data-ad-slot="true"]');
      
      if (adSlot) {
        // Accidental ad click
        e.preventDefault();
        metricsRef.current.accidentalAdClicksCount += 1;
        logRawEvent('ad_click', e, 'ad-slot');
        if (onRecordOffTaskAction) onRecordOffTaskAction('ad_click');
        return;
      }

      // Check if interactive: button, a, input, select, card click, etc.
      const interactive = target.closest('button, a, input, select, textarea, [data-interactive="true"], .job-card, .btn');
      
      if (!interactive) {
        metricsRef.current.deadClicksCount += 1;
        logRawEvent('dead_click', e, 'dead_click');
        if (onRecordOffTaskAction) onRecordOffTaskAction('dead_click');
      } else {
        logRawEvent('interactive_click', e);
      }
    };

    window.addEventListener('click', handleClick, true);
    return () => window.removeEventListener('click', handleClick, true);
  }, [isRunning, logRawEvent, onRecordOffTaskAction]);

  // Scroll Telemetry: depth, velocity, reversals
  useEffect(() => {
    if (!isRunning) return;

    let ticking = false;
    let lastTime = performance.now();

    const handleScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          const now = performance.now();
          const currentY = window.scrollY;
          const dt = (now - lastTime) / 1000; // seconds
          const dy = currentY - lastScrollY.current;

          scrollInteractions.current += 1;

          // 1. First action check
          if (metricsRef.current.timeToFirstActionMs === null && startTimeRef.current) {
            metricsRef.current.timeToFirstActionMs = Math.round(now - startTimeRef.current);
          }

          // 2. Max scroll depth
          const docHeight = document.documentElement.scrollHeight - window.innerHeight;
          if (docHeight > 0) {
            const currentPct = Math.min(100, Math.max(0, (currentY / docHeight) * 100));
            if (currentPct > metricsRef.current.maxScrollDepthPct) {
              metricsRef.current.maxScrollDepthPct = parseFloat(currentPct.toFixed(2));
            }
          }

          // 3. Scroll velocity
          if (dt > 0.01) {
            const velocity = Math.abs(dy) / dt; // px/sec
            scrollSamples.current.push(velocity);
            if (scrollSamples.current.length > 50) scrollSamples.current.shift();
            const avgVel = scrollSamples.current.reduce((a, b) => a + b, 0) / scrollSamples.current.length;
            metricsRef.current.avgScrollVelocity = parseFloat(avgVel.toFixed(2));
          }

          // 4. Scroll reversals (> 40px)
          const direction = dy > 0 ? 'down' : dy < 0 ? 'up' : lastScrollDirection.current;
          if (direction && direction !== lastScrollDirection.current) {
            const distanceSinceAnchor = Math.abs(currentY - reversalAnchorY.current);
            if (distanceSinceAnchor > 40) {
              metricsRef.current.scrollReversalsCount += 1;
              reversalAnchorY.current = currentY;
              lastScrollDirection.current = direction;
              logRawEvent('scroll_reversal', null, `reversal_${direction}`);
              if (onRecordOffTaskAction) onRecordOffTaskAction('reversal');
            }
          }

          lastScrollY.current = currentY;
          lastTime = now;
          ticking = false;
        });
        ticking = true;
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [isRunning, logRawEvent, startTimeRef, onRecordOffTaskAction]);

  // Ad viewable duration via IntersectionObserver (>= 50% visibility)
  useEffect(() => {
    if (!isRunning) return;

    const observer = new IntersectionObserver((entries) => {
      const now = performance.now();
      entries.forEach((entry) => {
        const el = entry.target;
        if (entry.isIntersecting && entry.intersectionRatio >= 0.5) {
          if (!viewableAdsTimers.current.has(el)) {
            viewableAdsTimers.current.set(el, now);
          }
        } else {
          if (viewableAdsTimers.current.has(el)) {
            const start = viewableAdsTimers.current.get(el);
            const duration = now - start;
            metricsRef.current.adViewableDurationMs += Math.round(duration);
            viewableAdsTimers.current.delete(el);
          }
        }
      });
    }, { threshold: [0.5] });

    const adElements = document.querySelectorAll('[data-ad-slot="true"]');
    adElements.forEach((el) => observer.observe(el));

    return () => {
      // Flush active visibility timers
      const now = performance.now();
      viewableAdsTimers.current.forEach((start) => {
        metricsRef.current.adViewableDurationMs += Math.round(now - start);
      });
      viewableAdsTimers.current.clear();
      observer.disconnect();
    };
  }, [isRunning]);

  // Helper when user searches or filters
  const recordSearchAction = useCallback(() => {
    searchInteractions.current += 1;
    logRawEvent('search_query', null, 'search_bar');
  }, [logRawEvent]);

  // Compile final summary metrics
  const getCompiledMetrics = useCallback(() => {
    // Flush remaining visible ads
    const now = performance.now();
    viewableAdsTimers.current.forEach((start) => {
      metricsRef.current.adViewableDurationMs += Math.round(now - start);
    });
    viewableAdsTimers.current.clear();

    // Determine navigation style: search_dominant, scroll_dominant, or hybrid
    let navStyle = 'scroll_dominant';
    const searches = searchInteractions.current;
    const scrolls = scrollInteractions.current;

    if (searches >= 2 && scrolls <= 3) {
      navStyle = 'search_dominant';
    } else if (searches >= 1 && scrolls >= 4) {
      navStyle = 'hybrid';
    } else {
      navStyle = 'scroll_dominant';
    }
    metricsRef.current.navigationStyle = navStyle;

    return { ...metricsRef.current };
  }, []);

  const resetTracker = useCallback(() => {
    metricsRef.current = {
      timeToFirstActionMs: null,
      navigationStyle: 'scroll_dominant',
      maxScrollDepthPct: 0,
      avgScrollVelocity: 0,
      scrollReversalsCount: 0,
      deadClicksCount: 0,
      accidentalAdClicksCount: 0,
      adViewableDurationMs: 0,
      rawEvents: []
    };
    lastScrollY.current = 0;
    lastScrollDirection.current = null;
    reversalAnchorY.current = 0;
    scrollSamples.current = [];
    searchInteractions.current = 0;
    scrollInteractions.current = 0;
    viewableAdsTimers.current.clear();
  }, []);

  return {
    getCompiledMetrics,
    resetTracker,
    logRawEvent,
    recordSearchAction
  };
}
