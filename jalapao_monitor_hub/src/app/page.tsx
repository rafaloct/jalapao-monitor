'use client';

import { useEffect, useState } from 'react';
import {
  Users,
  Clock,
  Droplets,
  LayoutGrid,
  Download,
  RefreshCw,
  AlertTriangle,
  CheckCircle2,
  Database,
  BookOpen
} from 'lucide-react';
import Link from 'next/link';
import { KpiCard } from '@/components/dashboard/kpi-card';
import { VisitChart } from '@/components/dashboard/visit-chart';
import { GroupTable } from '@/components/dashboard/group-table';
import { Filters } from '@/components/dashboard/filters';
import { BackupList } from '@/components/dashboard/backup-list';
import { fetchAllVisits, aggregateVisits, calculateMetrics } from '@/lib/data-service';
import { VisitorGroup, DashboardMetrics, RecordVisit } from '@/lib/types';

export default function DashboardPage() {
  const [rawVisits, setRawVisits] = useState<RecordVisit[]>([]);
  const [filteredGroups, setFilteredGroups] = useState<VisitorGroup[]>([]);
  const [metrics, setMetrics] = useState<DashboardMetrics | null>(null);
  const [loading, setLoading] = useState(true);

  // Filters
  const [atrativoFilter, setAtrativoFilter] = useState('');
  const [tabletFilter, setTabletFilter] = useState('');
  const [dateFilter, setDateFilter] = useState('');

  // Modals
  const [isBackupModalOpen, setIsBackupModalOpen] = useState(false);

  const availableAtrativos = Array.from(new Set(rawVisits.map(v => v.atrativo))).filter(Boolean);
  const availableTablets = Array.from(new Set(rawVisits.map(v => v.tablet_id))).filter(Boolean);

  async function loadData() {
    setLoading(true);
    const visits = await fetchAllVisits();
    setRawVisits(visits);
    applyFilters(visits, atrativoFilter, tabletFilter, dateFilter);
    setLoading(false);
  }

  function applyFilters(visits: RecordVisit[], atrativo: string, tablet: string, date: string) {
    let filtered = visits;

    // Date Filter
    if (date) {
      filtered = filtered.filter(v =>
        new Date(v.arrival_time).toISOString().startsWith(date)
      );
    }

    if (atrativo) filtered = filtered.filter(v => v.atrativo === atrativo);
    if (tablet) filtered = filtered.filter(v => v.tablet_id === tablet);

    const aggregated = aggregateVisits(filtered);
    const calculated = calculateMetrics(aggregated);

    setFilteredGroups(aggregated);
    setMetrics(calculated);
  }

  useEffect(() => {
    loadData();
    const interval = setInterval(loadData, 30000); // Auto refresh every 30s
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    applyFilters(rawVisits, atrativoFilter, tabletFilter, dateFilter);
  }, [atrativoFilter, tabletFilter, dateFilter]);

  const exportForBigQuery = () => {
    if (filteredGroups.length === 0) return;

    const headers = [
      'group_id',
      'atrativo',
      'tablet_id',
      'total_pax',
      'arrival_time',
      'wait_time_min',
      'stay_duration_min',
      'status',
      'capacity_limit'
    ];

    const rows = filteredGroups.map(g => [
      g.groupId,
      g.atrativo,
      g.tabletId,
      g.totalPax,
      g.originalArrivalTime.toISOString(),
      Math.round(g.averageWaitTimeMin || 0),
      Math.round(g.totalStayDurationMin || 0),
      g.status,
      g.capacityLimit
    ]);

    const formatCSVCell = (val: any) => {
      if (val === null || val === undefined) return '';
      const str = String(val);
      if (str.includes(',') || str.includes('"') || str.includes('\n')) {
        return `"${str.replace(/"/g, '""')}"`;
      }
      return str;
    };

    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.map(formatCSVCell).join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `bigquery_export_v2_${dateFilter || 'all'}_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (loading && rawVisits.length === 0) {
    return (
      <div className="flex h-screen items-center justify-center bg-jalapao-terra text-jalapao-primary">
        <RefreshCw className="w-8 h-8 animate-spin" />
      </div>
    );
  }

  // Capacity analysis for the overview atrativo (if filtered)
  const isOverCapacity = atrativoFilter && metrics && filteredGroups.length > 0 &&
    metrics.activeInWater > (filteredGroups[0].capacityLimit || 999);

  return (
    <main className="min-h-screen p-8 max-w-7xl mx-auto space-y-8 text-jalapao-text relative">
      {/* Header */}
      <header className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
        <div>
          <h1 className="text-4xl font-black tracking-tight text-jalapao-primary uppercase">Jalapão Monitor Hub</h1>
          <p className="text-jalapao-text/60 mt-2 font-medium">Monitoramento de Fluxo e Auditoria de Capacidade</p>
        </div>
        <div className="flex gap-4">
          <button
            onClick={loadData}
            className="p-3 premium-card hover:bg-jalapao-primary/10 text-jalapao-primary"
            title="Atualizar agora"
          >
            <RefreshCw className={`w-5 h-5 ${loading ? 'animate-spin' : ''}`} />
          </button>

          <Link
            href="/docs"
            className="flex items-center gap-2 px-4 py-3 bg-white border border-jalapao-border text-jalapao-text font-bold rounded-xl hover:bg-jalapao-terra transition-all shadow-sm"
          >
            <BookOpen className="w-5 h-5 text-jalapao-secondary" />
            Docs
          </Link>

          <button
            onClick={() => setIsBackupModalOpen(true)}
            className="flex items-center gap-2 px-4 py-3 bg-white border border-jalapao-border text-jalapao-text font-bold rounded-xl hover:bg-jalapao-terra transition-all shadow-sm"
          >
            <Database className="w-5 h-5 text-jalapao-secondary" />
            Backups
          </button>

          <button
            onClick={exportForBigQuery}
            className="flex items-center gap-2 px-6 py-3 bg-jalapao-secondary hover:bg-jalapao-secondary/90 text-white rounded-xl font-bold transition-all shadow-lg shadow-jalapao-secondary/20"
          >
            <Download className="w-5 h-5" />
            Exportar Atual
          </button>
        </div>
      </header>

      {/* Filters Section */}
      <Filters
        atrativo={atrativoFilter}
        tabletId={tabletFilter}
        selectedDate={dateFilter}
        availableAtrativos={availableAtrativos}
        availableTablets={availableTablets}
        onAtrativoChange={setAtrativoFilter}
        onTabletChange={setTabletFilter}
        onDateChange={setDateFilter}
        onReset={() => { setAtrativoFilter(''); setTabletFilter(''); setDateFilter(''); }}
      />

      {/* Overcrowding Alert (Only visible when filtering by specific attraction) */}
      {atrativoFilter && (
        <div className={`p-4 rounded-xl flex items-center gap-4 border transition-all ${isOverCapacity
          ? 'bg-red-50 border-red-200 text-red-600 shadow-lg'
          : 'bg-green-50 border-green-200 text-green-700'
          }`}>
          {isOverCapacity ? (
            <>
              <AlertTriangle className="w-6 h-6 animate-pulse text-red-500" />
              <div>
                <h3 className="font-bold">Alerta de Superlotação</h3>
                <p className="text-sm opacity-80">
                  Ocupação real ({metrics?.activeInWater}) excedeu o limite do atrativo ({filteredGroups[0].capacityLimit}).
                </p>
              </div>
            </>
          ) : (
            <>
              <CheckCircle2 className="w-6 h-6 text-green-600" />
              <div>
                <h3 className="font-bold">Capacidade Nominal</h3>
                <p className="text-sm opacity-80">
                  Fluxo operando dentro dos limites ({metrics?.activeInWater} / {filteredGroups[0].capacityLimit}).
                </p>
              </div>
            </>
          )}
        </div>
      )}

      {/* KPI Section */}
      {metrics && (
        <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <KpiCard
            title="Fluxo Total (PAX)"
            value={metrics.totalVisitors}
            icon={Users}
            description={dateFilter ? `Em ${new Date(dateFilter).toLocaleDateString()}` : "Total acumulado"}
          />
          <KpiCard
            title="Média de Banho"
            value={`${metrics.averageStayMin} min`}
            icon={Clock}
            description="Tempo efetivo na água"
          />
          <KpiCard
            title="Ativos na Água"
            value={metrics.activeInWater}
            icon={Droplets}
            description="Monitoramento em tempo real"
          />
          <KpiCard
            title="Espera Estimada"
            value={filteredGroups.length > 0
              ? `${Math.round(filteredGroups.reduce((s, g) => s + (g.averageWaitTimeMin || 0), 0) / filteredGroups.length)} min`
              : '0 min'
            }
            icon={Clock}
            description="Tempo médio de fila"
          />
        </section>
      )}

      {/* Visualizations */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <VisitChart groups={filteredGroups} />
        </div>
        <div className="premium-card p-6 flex flex-col justify-center items-center text-center space-y-4 bg-white/50">
          <div className="w-20 h-20 rounded-full bg-jalapao-secondary/10 flex items-center justify-center">
            <LayoutGrid className="w-10 h-10 text-jalapao-secondary" />
          </div>
          <h2 className="text-lg font-bold text-jalapao-text">Auditoria Cloud</h2>
          <p className="text-sm text-jalapao-text/60 max-w-xs">
            {atrativoFilter ? `Exibindo inteligência específica para ${atrativoFilter}.` : 'Nenhum filtro aplicado. Exibindo visão consolidada da região.'}
          </p>
          <div className="text-[10px] text-jalapao-text/40 font-mono bg-jalapao-primary/5 p-2 rounded">
            {dateFilter ? `DATA: ${dateFilter}` : 'DATA: TODAS'} | PB_SYNC: ACTIVE
          </div>
        </div>
      </section>

      {/* Audit Table */}
      <section>
        <GroupTable groups={filteredGroups} />
      </section>

      {/* Backup Modal */}
      <BackupList
        visits={rawVisits}
        isOpen={isBackupModalOpen}
        onClose={() => setIsBackupModalOpen(false)}
      />
    </main>
  );
}
