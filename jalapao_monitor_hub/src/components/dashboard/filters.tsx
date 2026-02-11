'use client';

import { Filter, XCircle, Calendar } from 'lucide-react';

interface FiltersProps {
    atrativo: string;
    tabletId: string;
    selectedDate: string;
    availableAtrativos: string[];
    availableTablets: string[];
    onAtrativoChange: (val: string) => void;
    onTabletChange: (val: string) => void;
    onDateChange: (val: string) => void;
    onReset: () => void;
}

export function Filters({
    atrativo,
    tabletId,
    selectedDate,
    availableAtrativos,
    availableTablets,
    onAtrativoChange,
    onTabletChange,
    onDateChange,
    onReset
}: FiltersProps) {
    return (
        <div className="premium-card p-4 flex flex-wrap items-center gap-6 bg-white/80 backdrop-blur-md">
            <div className="flex items-center gap-2 text-jalapao-secondary">
                <Filter className="w-5 h-5" />
                <span className="text-sm font-black uppercase tracking-wider">Filtros</span>
            </div>

            <div className="flex flex-wrap gap-4 items-center flex-1">
                {/* Date Filter */}
                <div className="flex flex-col gap-1 min-w-[160px]">
                    <label className="text-[10px] uppercase text-jalapao-text/60 font-bold ml-1">Data</label>
                    <div className="relative">
                        <input
                            type="date"
                            value={selectedDate}
                            onChange={(e) => onDateChange(e.target.value)}
                            className="w-full bg-white border border-jalapao-border rounded-xl px-4 py-2.5 text-sm font-medium text-jalapao-text focus:border-jalapao-secondary focus:ring-2 focus:ring-jalapao-secondary/20 outline-none hover:border-jalapao-primary/50 transition-all appearance-none shadow-sm uppercase"
                        />
                        <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-jalapao-text/40">
                            <Calendar className="w-4 h-4" />
                        </div>
                    </div>
                </div>

                {/* Attraction Filter */}
                <div className="flex flex-col gap-1 min-w-[200px]">
                    <label className="text-[10px] uppercase text-jalapao-text/60 font-bold ml-1">Atrativo</label>
                    <div className="relative">
                        <select
                            value={atrativo}
                            onChange={(e) => onAtrativoChange(e.target.value)}
                            className="w-full bg-white border border-jalapao-border rounded-xl px-4 py-2.5 text-sm font-medium text-jalapao-text focus:border-jalapao-secondary focus:ring-2 focus:ring-jalapao-secondary/20 outline-none hover:border-jalapao-primary/50 transition-all appearance-none shadow-sm"
                        >
                            <option value="">Todos os Pontos</option>
                            {availableAtrativos.map(a => (
                                <option key={a} value={a}>{a}</option>
                            ))}
                        </select>
                        <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-jalapao-text/40">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
                        </div>
                    </div>
                </div>

                {/* Tablet Filter */}
                <div className="flex flex-col gap-1 min-w-[200px]">
                    <label className="text-[10px] uppercase text-jalapao-text/60 font-bold ml-1">Tablet ID</label>
                    <div className="relative">
                        <select
                            value={tabletId}
                            onChange={(e) => onTabletChange(e.target.value)}
                            className="w-full bg-white border border-jalapao-border rounded-xl px-4 py-2.5 text-sm font-medium text-jalapao-text focus:border-jalapao-secondary focus:ring-2 focus:ring-jalapao-secondary/20 outline-none hover:border-jalapao-primary/50 transition-all appearance-none shadow-sm"
                        >
                            <option value="">Todos os Tablets</option>
                            {availableTablets.map(t => (
                                <option key={t} value={t}>{t}</option>
                            ))}
                        </select>
                        <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-jalapao-text/40">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
                        </div>
                    </div>
                </div>

                {(atrativo || tabletId || selectedDate) && (
                    <button
                        onClick={onReset}
                        className="ml-auto flex items-center gap-2 px-4 py-2 text-xs font-bold text-jalapao-error bg-red-50 hover:bg-red-100 rounded-lg transition-colors border border-red-200"
                    >
                        <XCircle className="w-4 h-4" />
                        LIMPAR
                    </button>
                )}
            </div>
        </div>
    );
}
