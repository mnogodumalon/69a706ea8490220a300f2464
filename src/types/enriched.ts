import type { Laufeinheiten } from './app';

export type EnrichedLaufeinheiten = Laufeinheiten & {
  streckeName: string;
};
