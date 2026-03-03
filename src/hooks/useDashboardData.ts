import { useState, useEffect, useMemo, useCallback } from 'react';
import type { Strecken, Ziele, Laufeinheiten } from '@/types/app';
import { LivingAppsService } from '@/services/livingAppsService';

export function useDashboardData() {
  const [strecken, setStrecken] = useState<Strecken[]>([]);
  const [ziele, setZiele] = useState<Ziele[]>([]);
  const [laufeinheiten, setLaufeinheiten] = useState<Laufeinheiten[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchAll = useCallback(async () => {
    setError(null);
    try {
      const [streckenData, zieleData, laufeinheitenData] = await Promise.all([
        LivingAppsService.getStrecken(),
        LivingAppsService.getZiele(),
        LivingAppsService.getLaufeinheiten(),
      ]);
      setStrecken(streckenData);
      setZiele(zieleData);
      setLaufeinheiten(laufeinheitenData);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Fehler beim Laden der Daten'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  const streckenMap = useMemo(() => {
    const m = new Map<string, Strecken>();
    strecken.forEach(r => m.set(r.record_id, r));
    return m;
  }, [strecken]);

  return { strecken, setStrecken, ziele, setZiele, laufeinheiten, setLaufeinheiten, loading, error, fetchAll, streckenMap };
}