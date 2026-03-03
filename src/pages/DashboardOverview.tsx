import { useState, useMemo } from 'react';
import { useDashboardData } from '@/hooks/useDashboardData';
import { enrichLaufeinheiten } from '@/lib/enrich';
import type { Laufeinheiten, Ziele } from '@/types/app';
import { LivingAppsService } from '@/services/livingAppsService';
import { formatDate, displayLookup, lookupKey } from '@/lib/formatters';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { StatCard } from '@/components/StatCard';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import { LaufeinheitenDialog } from '@/components/dialogs/LaufeinheitenDialog';
import { ZieleDialog } from '@/components/dialogs/ZieleDialog';
import { AI_PHOTO_SCAN } from '@/config/ai-features';
import {
  AlertCircle, Plus, Pencil, Trash2, Activity, Route, Target, Flame,
  TrendingUp, Award, Calendar
} from 'lucide-react';
import {
  AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid
} from 'recharts';
import { format, parseISO, startOfWeek, endOfWeek, isWithinInterval, subWeeks } from 'date-fns';
import { de } from 'date-fns/locale';

// --- Helpers ---
const WETTER_ICONS: Record<string, string> = {
  sonnig: '☀️', bewoelkt: '☁️', regen: '🌧️', schnee: '❄️', wind: '💨'
};
const GEFUEHL_COLORS: Record<string, string> = {
  sehr_gut: 'text-emerald-500', gut: 'text-green-500', okay: 'text-yellow-500',
  anstrengend: 'text-orange-500', sehr_anstrengend: 'text-red-500'
};
const SCHWIERIGKEIT_COLORS: Record<string, string> = {
  leicht: 'bg-emerald-100 text-emerald-700', mittel: 'bg-yellow-100 text-yellow-700',
  schwer: 'bg-orange-100 text-orange-700', sehr_schwer: 'bg-red-100 text-red-700'
};
const ZIEL_TYP_LABELS: Record<string, string> = {
  gesamtdistanz: 'Gesamtdistanz', laufhaeufigkeit: 'Häufigkeit',
  zeitverbesserung: 'Zeitverbesserung', wettkampf: 'Wettkampf', sonstiges: 'Sonstiges'
};

export default function DashboardOverview() {
  const {
    strecken, ziele, laufeinheiten,
    streckenMap,
    loading, error, fetchAll,
  } = useDashboardData();

  // All hooks before early returns
  const [laufDialog, setLaufDialog] = useState(false);
  const [editLauf, setEditLauf] = useState<Laufeinheiten | null>(null);
  const [deleteLaufTarget, setDeleteLaufTarget] = useState<Laufeinheiten | null>(null);
  const [zieleDialog, setZieleDialog] = useState(false);
  const [editZiel, setEditZiel] = useState<Ziele | null>(null);
  const [deleteZielTarget, setDeleteZielTarget] = useState<Ziele | null>(null);

  const enrichedLaufeinheiten = enrichLaufeinheiten(laufeinheiten, { streckenMap });

  const sortedLauf = useMemo(
    () => [...enrichedLaufeinheiten].sort((a, b) =>
      (b.fields.datum_zeit ?? '').localeCompare(a.fields.datum_zeit ?? '')),
    [enrichedLaufeinheiten]
  );

  const totalKm = useMemo(
    () => laufeinheiten.reduce((s, r) => s + (r.fields.tatsaechliche_distanz ?? 0), 0),
    [laufeinheiten]
  );
  const totalKalorien = useMemo(
    () => laufeinheiten.reduce((s, r) => s + (r.fields.kalorien ?? 0), 0),
    [laufeinheiten]
  );

  const weeklyData = useMemo(() => {
    const weeks: { label: string; km: number }[] = [];
    for (let i = 7; i >= 0; i--) {
      const ref = subWeeks(new Date(), i);
      const start = startOfWeek(ref, { locale: de });
      const end = endOfWeek(ref, { locale: de });
      const km = laufeinheiten
        .filter(r => {
          if (!r.fields.datum_zeit) return false;
          try { return isWithinInterval(parseISO(r.fields.datum_zeit), { start, end }); } catch { return false; }
        })
        .reduce((s, r) => s + (r.fields.tatsaechliche_distanz ?? 0), 0);
      weeks.push({ label: format(start, 'dd.MM', { locale: de }), km: Math.round(km * 10) / 10 });
    }
    return weeks;
  }, [laufeinheiten]);

  if (loading) return <DashboardSkeleton />;
  if (error) return <DashboardError error={error} onRetry={fetchAll} />;

  const recentLauf = sortedLauf.slice(0, 10);
  const avgKm = laufeinheiten.length > 0 ? totalKm / laufeinheiten.length : 0;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Trainingstagebuch</h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            {laufeinheiten.length} Einheit{laufeinheiten.length !== 1 ? 'en' : ''} · {totalKm.toFixed(1)} km gesamt
          </p>
        </div>
        <Button onClick={() => { setEditLauf(null); setLaufDialog(true); }} size="sm" className="gap-1.5 shrink-0">
          <Plus size={15} />
          Lauf erfassen
        </Button>
      </div>

      {/* KPI Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <StatCard
          title="Läufe gesamt"
          value={String(laufeinheiten.length)}
          description="Einheiten"
          icon={<Activity size={18} className="text-muted-foreground" />}
        />
        <StatCard
          title="Kilometer"
          value={totalKm.toFixed(1)}
          description="km gelaufen"
          icon={<Route size={18} className="text-muted-foreground" />}
        />
        <StatCard
          title="Ø Distanz"
          value={avgKm.toFixed(1)}
          description="km pro Lauf"
          icon={<TrendingUp size={18} className="text-muted-foreground" />}
        />
        <StatCard
          title="Kalorien"
          value={totalKalorien > 0 ? String(Math.round(totalKalorien).toLocaleString('de-DE')) : '—'}
          description="kcal verbrannt"
          icon={<Flame size={18} className="text-muted-foreground" />}
        />
      </div>

      {/* Main Grid: Activity Feed + Goals */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* Activity Feed - hero */}
        <div className="lg:col-span-2 space-y-4">

          {/* Weekly Chart */}
          <div className="rounded-2xl border bg-card p-5">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="font-semibold text-sm">Wöchentliche Distanz</h2>
                <p className="text-xs text-muted-foreground">Letzte 8 Wochen</p>
              </div>
              <TrendingUp size={16} className="text-muted-foreground" />
            </div>
            {weeklyData.some(w => w.km > 0) ? (
              <ResponsiveContainer width="100%" height={150}>
                <AreaChart data={weeklyData}>
                  <defs>
                    <linearGradient id="kmGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="var(--primary)" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="var(--primary)" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                  <XAxis dataKey="label" tick={{ fontSize: 11, fill: 'var(--muted-foreground)' }} tickLine={false} axisLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: 'var(--muted-foreground)' }} tickLine={false} axisLine={false} unit=" km" width={50} />
                  <Tooltip
                    contentStyle={{ backgroundColor: 'var(--card)', border: '1px solid var(--border)', borderRadius: 8, fontSize: 12 }}
                    formatter={(v: number) => [`${v} km`, 'Distanz']}
                  />
                  <Area type="monotone" dataKey="km" stroke="var(--primary)" strokeWidth={2} fill="url(#kmGradient)" dot={{ r: 3, fill: 'var(--primary)' }} />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-[150px] flex items-center justify-center text-sm text-muted-foreground">
                Noch keine Daten vorhanden
              </div>
            )}
          </div>

          {/* Recent Runs */}
          <div className="rounded-2xl border bg-card overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 border-b">
              <h2 className="font-semibold text-sm">Letzte Läufe</h2>
              <span className="text-xs text-muted-foreground">{laufeinheiten.length} gesamt</span>
            </div>
            {recentLauf.length === 0 ? (
              <div className="px-5 py-12 text-center">
                <Activity size={32} className="mx-auto mb-3 text-muted-foreground/40" />
                <p className="text-sm font-medium text-muted-foreground">Noch keine Läufe erfasst</p>
                <p className="text-xs text-muted-foreground mt-1">Klicke auf "Lauf erfassen" um zu beginnen</p>
              </div>
            ) : (
              <div className="divide-y">
                {recentLauf.map(r => {
                  const gefuehlKey = lookupKey(r.fields.gefuehl);
                  const wetterKey = lookupKey(r.fields.wetter);
                  return (
                    <div key={r.record_id} className="flex items-center gap-4 px-5 py-3.5 hover:bg-muted/30 transition-colors group">
                      {/* Date bubble */}
                      <div className="flex flex-col items-center justify-center w-10 h-10 rounded-xl bg-primary/10 shrink-0">
                        <span className="text-[10px] font-medium text-primary leading-tight">
                          {r.fields.datum_zeit ? format(parseISO(r.fields.datum_zeit), 'MMM', { locale: de }) : '—'}
                        </span>
                        <span className="text-sm font-bold text-primary leading-tight">
                          {r.fields.datum_zeit ? format(parseISO(r.fields.datum_zeit), 'dd', { locale: de }) : ''}
                        </span>
                      </div>

                      {/* Main info */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-sm font-semibold truncate">
                            {r.streckeName || 'Freier Lauf'}
                          </span>
                          {wetterKey && WETTER_ICONS[wetterKey] && (
                            <span title={displayLookup(r.fields.wetter)}>{WETTER_ICONS[wetterKey]}</span>
                          )}
                          {gefuehlKey && (
                            <span className={`text-xs font-medium ${GEFUEHL_COLORS[gefuehlKey] ?? 'text-muted-foreground'}`}>
                              {displayLookup(r.fields.gefuehl)}
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-3 mt-0.5 flex-wrap">
                          {r.fields.tatsaechliche_distanz != null && (
                            <span className="text-xs text-muted-foreground font-medium">
                              {r.fields.tatsaechliche_distanz} km
                            </span>
                          )}
                          {r.fields.dauer && (
                            <span className="text-xs text-muted-foreground">⏱ {r.fields.dauer}</span>
                          )}
                          {r.fields.durchschnittstempo && (
                            <span className="text-xs text-muted-foreground">⚡ {r.fields.durchschnittstempo} min/km</span>
                          )}
                          {r.fields.kalorien != null && (
                            <span className="text-xs text-muted-foreground">🔥 {r.fields.kalorien} kcal</span>
                          )}
                        </div>
                      </div>

                      {/* Actions */}
                      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
                        <button
                          onClick={() => { setEditLauf(r); setLaufDialog(true); }}
                          className="p-1.5 rounded-lg hover:bg-muted transition-colors text-muted-foreground hover:text-foreground"
                        >
                          <Pencil size={13} />
                        </button>
                        <button
                          onClick={() => setDeleteLaufTarget(r)}
                          className="p-1.5 rounded-lg hover:bg-destructive/10 transition-colors text-muted-foreground hover:text-destructive"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Goals + Strecken */}
        <div className="space-y-4">

          {/* Goals */}
          <div className="rounded-2xl border bg-card overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 border-b">
              <div className="flex items-center gap-2">
                <Target size={15} className="text-primary" />
                <h2 className="font-semibold text-sm">Trainingsziele</h2>
              </div>
              <button
                onClick={() => { setEditZiel(null); setZieleDialog(true); }}
                className="p-1 rounded-lg hover:bg-muted transition-colors text-muted-foreground hover:text-foreground"
              >
                <Plus size={15} />
              </button>
            </div>
            {ziele.length === 0 ? (
              <div className="px-5 py-8 text-center">
                <Award size={28} className="mx-auto mb-2 text-muted-foreground/40" />
                <p className="text-xs text-muted-foreground">Noch keine Ziele gesetzt</p>
                <button
                  onClick={() => { setEditZiel(null); setZieleDialog(true); }}
                  className="mt-2 text-xs text-primary hover:underline"
                >
                  Ziel hinzufügen
                </button>
              </div>
            ) : (
              <div className="divide-y">
                {ziele.map(z => {
                  const typKey = lookupKey(z.fields.ziel_typ);
                  const progress = z.fields.ziel_distanz && z.fields.ziel_distanz > 0
                    ? Math.min(100, (totalKm / z.fields.ziel_distanz) * 100)
                    : null;
                  return (
                    <div key={z.record_id} className="px-5 py-3.5 group">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-semibold truncate">{z.fields.ziel_name || 'Unbenanntes Ziel'}</p>
                          <div className="flex items-center gap-2 mt-0.5 flex-wrap">
                            {typKey && (
                              <span className="text-[10px] font-medium text-muted-foreground">
                                {ZIEL_TYP_LABELS[typKey] ?? typKey}
                              </span>
                            )}
                            {z.fields.ziel_datum && (
                              <span className="text-[10px] text-muted-foreground flex items-center gap-0.5">
                                <Calendar size={9} />
                                {formatDate(z.fields.ziel_datum)}
                              </span>
                            )}
                          </div>
                        </div>
                        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
                          <button
                            onClick={() => { setEditZiel(z); setZieleDialog(true); }}
                            className="p-1 rounded hover:bg-muted transition-colors text-muted-foreground"
                          >
                            <Pencil size={11} />
                          </button>
                          <button
                            onClick={() => setDeleteZielTarget(z)}
                            className="p-1 rounded hover:bg-destructive/10 transition-colors text-muted-foreground hover:text-destructive"
                          >
                            <Trash2 size={11} />
                          </button>
                        </div>
                      </div>
                      {progress !== null && (
                        <div className="mt-2">
                          <div className="flex items-center justify-between mb-1">
                            <span className="text-[10px] text-muted-foreground">
                              {totalKm.toFixed(1)} / {z.fields.ziel_distanz} km
                            </span>
                            <span className="text-[10px] font-semibold text-primary">{Math.round(progress)}%</span>
                          </div>
                          <div className="w-full h-1.5 bg-muted rounded-full overflow-hidden">
                            <div
                              className="h-full bg-primary rounded-full transition-all duration-500"
                              style={{ width: `${progress}%` }}
                            />
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Strecken */}
          <div className="rounded-2xl border bg-card overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 border-b">
              <div className="flex items-center gap-2">
                <Route size={15} className="text-primary" />
                <h2 className="font-semibold text-sm">Strecken</h2>
              </div>
              <span className="text-xs text-muted-foreground">{strecken.length}</span>
            </div>
            {strecken.length === 0 ? (
              <div className="px-5 py-6 text-center">
                <p className="text-xs text-muted-foreground">Noch keine Strecken angelegt</p>
              </div>
            ) : (
              <div className="divide-y">
                {strecken.slice(0, 6).map(s => {
                  const schwKey = lookupKey(s.fields.schwierigkeitsgrad);
                  return (
                    <div key={s.record_id} className="flex items-center gap-3 px-5 py-3 hover:bg-muted/30 transition-colors">
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate">{s.fields.strecke_name || 'Unbenannte Strecke'}</p>
                        <div className="flex items-center gap-2 mt-0.5 flex-wrap">
                          {s.fields.distanz != null && (
                            <span className="text-xs text-muted-foreground">{s.fields.distanz} km</span>
                          )}
                          {s.fields.gelaende && (
                            <span className="text-xs text-muted-foreground">{displayLookup(s.fields.gelaende)}</span>
                          )}
                        </div>
                      </div>
                      {schwKey && (
                        <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${SCHWIERIGKEIT_COLORS[schwKey] ?? 'bg-muted text-muted-foreground'}`}>
                          {displayLookup(s.fields.schwierigkeitsgrad)}
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Dialogs */}
      <LaufeinheitenDialog
        open={laufDialog}
        onClose={() => { setLaufDialog(false); setEditLauf(null); }}
        onSubmit={async (fields) => {
          if (editLauf) {
            await LivingAppsService.updateLaufeinheitenEntry(editLauf.record_id, fields);
          } else {
            await LivingAppsService.createLaufeinheitenEntry(fields);
          }
          fetchAll();
        }}
        defaultValues={editLauf?.fields}
        streckenList={strecken}
        enablePhotoScan={AI_PHOTO_SCAN['Laufeinheiten']}
      />

      <ZieleDialog
        open={zieleDialog}
        onClose={() => { setZieleDialog(false); setEditZiel(null); }}
        onSubmit={async (fields) => {
          if (editZiel) {
            await LivingAppsService.updateZieleEntry(editZiel.record_id, fields);
          } else {
            await LivingAppsService.createZieleEntry(fields);
          }
          fetchAll();
        }}
        defaultValues={editZiel?.fields}
        enablePhotoScan={AI_PHOTO_SCAN['Ziele']}
      />

      <ConfirmDialog
        open={!!deleteLaufTarget}
        title="Lauf löschen"
        description="Diesen Lauf wirklich löschen? Diese Aktion kann nicht rückgängig gemacht werden."
        onConfirm={async () => {
          if (deleteLaufTarget) {
            await LivingAppsService.deleteLaufeinheitenEntry(deleteLaufTarget.record_id);
            setDeleteLaufTarget(null);
            fetchAll();
          }
        }}
        onClose={() => setDeleteLaufTarget(null)}
      />

      <ConfirmDialog
        open={!!deleteZielTarget}
        title="Ziel löschen"
        description="Dieses Ziel wirklich löschen?"
        onConfirm={async () => {
          if (deleteZielTarget) {
            await LivingAppsService.deleteZieleEntry(deleteZielTarget.record_id);
            setDeleteZielTarget(null);
            fetchAll();
          }
        }}
        onClose={() => setDeleteZielTarget(null)}
      />
    </div>
  );
}

function DashboardSkeleton() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-9 w-36" />
      </div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[...Array(4)].map((_, i) => <Skeleton key={i} className="h-24 rounded-2xl" />)}
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-4">
          <Skeleton className="h-52 rounded-2xl" />
          <Skeleton className="h-64 rounded-2xl" />
        </div>
        <div className="space-y-4">
          <Skeleton className="h-48 rounded-2xl" />
          <Skeleton className="h-48 rounded-2xl" />
        </div>
      </div>
    </div>
  );
}

function DashboardError({ error, onRetry }: { error: Error; onRetry: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center py-24 gap-4">
      <div className="w-12 h-12 rounded-2xl bg-destructive/10 flex items-center justify-center">
        <AlertCircle size={22} className="text-destructive" />
      </div>
      <div className="text-center">
        <h3 className="font-semibold text-foreground mb-1">Fehler beim Laden</h3>
        <p className="text-sm text-muted-foreground max-w-xs">{error.message}</p>
      </div>
      <Button variant="outline" size="sm" onClick={onRetry}>Erneut versuchen</Button>
    </div>
  );
}
