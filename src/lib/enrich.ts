import type { EnrichedLaufeinheiten } from '@/types/enriched';
import type { Laufeinheiten, Strecken } from '@/types/app';
import { extractRecordId } from '@/services/livingAppsService';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function resolveDisplay(url: string | undefined, map: Map<string, any>, ...fields: string[]): string {
  if (!url) return '';
  const id = extractRecordId(url);
  if (!id) return '';
  const r = map.get(id);
  if (!r) return '';
  return fields.map(f => String(r.fields[f] ?? '')).join(' ').trim();
}

interface LaufeinheitenMaps {
  streckenMap: Map<string, Strecken>;
}

export function enrichLaufeinheiten(
  laufeinheiten: Laufeinheiten[],
  maps: LaufeinheitenMaps
): EnrichedLaufeinheiten[] {
  return laufeinheiten.map(r => ({
    ...r,
    streckeName: resolveDisplay(r.fields.strecke, maps.streckenMap, 'strecke_name'),
  }));
}
