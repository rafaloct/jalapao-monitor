'use client';

import { Download, FileText, X } from 'lucide-react';
import { RecordVisit, VisitorGroup } from '@/lib/types';
import { aggregateVisits } from '@/lib/data-service';

interface BackupListProps {
    visits: RecordVisit[];
    isOpen: boolean;
    onClose: () => void;
}

export function BackupList({ visits, isOpen, onClose }: BackupListProps) {
    if (!isOpen) return null;

    // 1. Group visits by Date string (YYYY-MM-DD)
    const visitsByDate = visits.reduce((acc, visit) => {
        const dateKey = new Date(visit.arrival_time).toISOString().split('T')[0];
        if (!acc[dateKey]) acc[dateKey] = [];
        acc[dateKey].push(visit);
        return acc;
    }, {} as Record<string, RecordVisit[]>);

    // 2. Sort dates descending
    const sortedDates = Object.keys(visitsByDate).sort((a, b) => b.localeCompare(a));

    const downloadCSV = (date: string) => {
        const dailyVisits = visitsByDate[date];
        const aggregated = aggregateVisits(dailyVisits);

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

        const rows = aggregated.map(g => [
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
        link.setAttribute('download', `backup_jalapao_${date}.csv`);
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden border border-jalapao-border animate-in fade-in zoom-in duration-300">
                <div className="p-6 border-b border-jalapao-border flex justify-between items-center bg-jalapao-terra/30">
                    <div className="flex items-center gap-3">
                        <div className="bg-jalapao-secondary/10 p-2 rounded-lg text-jalapao-secondary">
                            <FileText className="w-5 h-5" />
                        </div>
                        <div>
                            <h2 className="text-xl font-bold text-jalapao-text">Backups Diários</h2>
                            <p className="text-xs text-jalapao-text/60">Histórico de operações para download</p>
                        </div>
                    </div>
                    <button onClick={onClose} className="p-2 hover:bg-jalapao-primary/10 rounded-full text-jalapao-text/40 hover:text-jalapao-primary transition-colors">
                        <X className="w-5 h-5" />
                    </button>
                </div>

                <div className="max-h-[60vh] overflow-y-auto p-4 space-y-3">
                    {sortedDates.length === 0 ? (
                        <div className="text-center py-12 text-jalapao-text/40">
                            <p>Nenhum dado registrado ainda.</p>
                        </div>
                    ) : (
                        sortedDates.map(date => (
                            <div key={date} className="flex items-center justify-between p-4 bg-white border border-jalapao-border rounded-xl hover:border-jalapao-secondary/50 transition-all group">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-full bg-jalapao-terra flex items-center justify-center text-jalapao-primary font-bold text-xs shadow-inner">
                                        {date.split('-')[2]}
                                    </div>
                                    <div>
                                        <h3 className="font-bold text-jalapao-text">{new Date(date).toLocaleDateString()}</h3>
                                        <p className="text-xs text-jalapao-text/50">{visitsByDate[date].length} registros brutos</p>
                                    </div>
                                </div>
                                <button
                                    onClick={() => downloadCSV(date)}
                                    className="flex items-center gap-2 px-3 py-2 bg-jalapao-secondary/10 text-jalapao-secondary rounded-lg text-xs font-bold hover:bg-jalapao-secondary hover:text-white transition-all"
                                >
                                    <Download className="w-4 h-4" />
                                    CSV
                                </button>
                            </div>
                        ))
                    )}
                </div>

                <div className="p-4 bg-jalapao-terra/30 border-t border-jalapao-border text-center">
                    <p className="text-[10px] text-jalapao-text/40">
                        O download contém consolidados de grupos e métricas calculadas.
                    </p>
                </div>
            </div>
        </div>
    );
}
