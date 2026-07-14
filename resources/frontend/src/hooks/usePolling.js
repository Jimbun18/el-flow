import { useEffect, useRef, useState, useCallback } from 'react';
import { prdApi } from '../services/api';

export function usePolling(prdId, enabled = false, interval = 2000) {
  const [data, setData] = useState(null);
  const [isPolling, setIsPolling] = useState(false);
  const timerRef = useRef(null);
  const enabledRef = useRef(enabled);
  enabledRef.current = enabled;

  const stopPolling = useCallback(() => {
    setIsPolling(false);
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const poll = useCallback(async () => {
    if (!enabledRef.current || !prdId) return;

    try {
      const res = await prdApi.getStatus(prdId);
      setData(res.data);

      const latestGen = res.data.latest_generation;
      if (latestGen && (latestGen.status === 'completed' || latestGen.status === 'failed')) {
        stopPolling();
        return;
      }

      if (enabledRef.current) {
        timerRef.current = setTimeout(poll, interval);
      }
    } catch (err) {
      console.error('Polling error:', err);
      stopPolling();
    }
  }, [prdId, interval, stopPolling]);

  const startPolling = useCallback(() => {
    setIsPolling(true);
    poll();
  }, [poll]);

  useEffect(() => {
    if (enabled) {
      startPolling();
    } else {
      stopPolling();
    }
    return () => stopPolling();
  }, [enabled, startPolling, stopPolling]);

  return { data, isPolling, startPolling, stopPolling };
}
