// AUTOMATICALLY GENERATED TYPES - DO NOT EDIT

export interface Strecken {
  record_id: string;
  createdat: string;
  updatedat: string | null;
  fields: {
    strecke_name?: string;
    beschreibung?: string;
    distanz?: number;
    geschaetzte_dauer?: string;
    schwierigkeitsgrad?: 'leicht' | 'mittel' | 'schwer' | 'sehr_schwer';
    startpunkt?: string;
    gelaende?: 'asphalt' | 'waldweg' | 'feldweg' | 'mischgelaende' | 'trail';
    startposition?: string;
  };
}

export interface Ziele {
  record_id: string;
  createdat: string;
  updatedat: string | null;
  fields: {
    ziel_name?: string;
    ziel_beschreibung?: string;
    ziel_distanz?: number;
    ziel_datum?: string; // Format: YYYY-MM-DD oder ISO String
    ziel_typ?: 'gesamtdistanz' | 'laufhaeufigkeit' | 'zeitverbesserung' | 'wettkampf' | 'sonstiges';
  };
}

export interface Laufeinheiten {
  record_id: string;
  createdat: string;
  updatedat: string | null;
  fields: {
    datum_zeit?: string; // Format: YYYY-MM-DD oder ISO String
    strecke?: string; // applookup -> URL zu 'Strecken' Record
    tatsaechliche_distanz?: number;
    dauer?: string;
    durchschnittstempo?: string;
    kalorien?: number;
    wetter?: 'sonnig' | 'bewoelkt' | 'regen' | 'schnee' | 'wind';
    gefuehl?: 'sehr_gut' | 'gut' | 'okay' | 'anstrengend' | 'sehr_anstrengend';
    notizen?: string;
  };
}

export const APP_IDS = {
  STRECKEN: '69a706c7cec7553978f0b8a0',
  ZIELE: '69a706ced8eb02ca79713896',
  LAUFEINHEITEN: '69a706cf373e144aac418845',
} as const;

// Helper Types for creating new records
export type CreateStrecken = Strecken['fields'];
export type CreateZiele = Ziele['fields'];
export type CreateLaufeinheiten = Laufeinheiten['fields'];