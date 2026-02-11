'use client';

import { useState } from 'react';
import { VisitorGroup } from '@/lib/types';
import { format } from 'date-fns';
import { ChevronDown, ChevronUp, User, Clock, MapPin } from 'lucide-react';

interface GroupTableProps {
    groups: VisitorGroup[];
}

export function GroupTable({ groups }: GroupTableProps) {
    const [expandedGroupId, setExpandedGroupId] = useState<string | null>(null);

    const toggleGroup = (id: string) => {
        setExpandedGroupId(expandedGroupId === id ? null : id);
    };

    return (
        <div className="premium-card overflow-hidden bg-white shadow-xl rounded-2xl border border-jalapao-border">
            <div className="p-6 border-b border-jalapao-border flex justify-between items-center bg-white">
                <h2 className="text-lg font-black text-jalapao-text uppercase tracking-wide">Auditoria de Grupos</h2>
                <span className="text-xs font-bold text-jalapao-text/40 bg-jalapao-terra px-3 py-1 rounded-full">
                    {groups.length} grupos totais
                </span>
            </div>
            <div className="overflow-x-auto">
                <table className="w-full text-left">
                    <thead>
                        <tr className="text-xs uppercase text-white bg-jalapao-primary">
                            <th className="px-6 py-4 font-bold w-10"></th>
                            <th className="px-6 py-4 font-bold">Chegada</th>
                            <th className="px-6 py-4 font-bold">Pax</th>
                            <th className="px-6 py-4 font-bold">Espera (Fila)</th>
                            <th className="px-6 py-4 font-bold">Banho (Água)</th>
                            <th className="px-6 py-4 font-bold">Atrativo</th>
                            <th className="px-6 py-4 font-bold">Status</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-jalapao-border">
                        {groups.map((group) => {
                            const isExpanded = expandedGroupId === group.groupId;
                            return (
                                <>
                                    <tr
                                        key={group.groupId}
                                        onClick={() => toggleGroup(group.groupId)}
                                        className={`transition-colors cursor-pointer ${isExpanded ? 'bg-jalapao-primary/5' : 'hover:bg-jalapao-terra/50'
                                            }`}
                                    >
                                        <td className="px-6 py-4">
                                            {isExpanded ?
                                                <ChevronUp className="w-4 h-4 text-jalapao-primary" /> :
                                                <ChevronDown className="w-4 h-4 text-jalapao-text/40" />
                                            }
                                        </td>
                                        <td className="px-6 py-4 text-sm font-medium text-jalapao-text">
                                            {format(group.originalArrivalTime, 'HH:mm')}
                                        </td>
                                        <td className="px-6 py-4 font-bold text-jalapao-text">{group.totalPax}</td>
                                        <td className="px-6 py-4 text-sm text-jalapao-text/60">
                                            {group.averageWaitTimeMin !== undefined
                                                ? `${Math.round(group.averageWaitTimeMin)} min`
                                                : '-'}
                                        </td>
                                        <td className="px-6 py-4 text-sm text-jalapao-text/60">
                                            {group.totalStayDurationMin !== undefined
                                                ? `${Math.round(group.totalStayDurationMin)} min`
                                                : '-'}
                                        </td>
                                        <td className="px-6 py-4 text-xs font-bold text-jalapao-secondary uppercase">
                                            {group.atrativo}
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className={`text-[10px] px-3 py-1 rounded-full font-black uppercase tracking-wider ${group.status === 'agua' ? 'bg-jalapao-secondary/20 text-jalapao-secondary' :
                                                    group.status === 'concluido' ? 'bg-green-100 text-green-700' :
                                                        group.status === 'misto' ? 'bg-purple-100 text-purple-700' :
                                                            'bg-jalapao-primary/20 text-jalapao-primary'
                                                }`}>
                                                {group.status}
                                            </span>
                                        </td>
                                    </tr>
                                    {isExpanded && (
                                        <tr className="bg-jalapao-terra/30 border-t border-b border-jalapao-border">
                                            <td colSpan={7} className="px-8 py-6">
                                                <div className="space-y-4">
                                                    <h3 className="text-xs uppercase font-bold text-jalapao-text/50 flex items-center gap-2">
                                                        <User className="w-4 h-4" />
                                                        Detalhamento de Integrantes
                                                    </h3>
                                                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                                        {group.fragments.map((fragment, idx) => (
                                                            <div key={idx} className="bg-white border border-jalapao-border p-4 rounded-xl shadow-sm hover:shadow-md transition-all">
                                                                <div className="flex justify-between items-start mb-3">
                                                                    <div className="flex items-center gap-3">
                                                                        <div className="bg-jalapao-terra p-2 rounded-lg text-jalapao-primary">
                                                                            <User className="w-5 h-5" />
                                                                        </div>
                                                                        <div>
                                                                            <span className="font-black text-xl text-jalapao-text block leading-none">{fragment.pax_qty}</span>
                                                                            <span className="text-[10px] uppercase font-bold text-jalapao-text/40">Visitantes</span>
                                                                        </div>
                                                                    </div>
                                                                    <span className={`text-[10px] px-2 py-1 rounded-md font-bold uppercase ${fragment.status === 'agua' ? 'bg-blue-50 text-blue-600' :
                                                                            fragment.status === 'concluido' ? 'bg-green-50 text-green-600' :
                                                                                'bg-orange-50 text-orange-600'
                                                                        }`}>
                                                                        {fragment.status}
                                                                    </span>
                                                                </div>

                                                                <div className="space-y-2 pt-2 border-t border-dashed border-jalapao-border">
                                                                    <div className="flex items-center justify-between text-xs">
                                                                        <span className="text-jalapao-text/50 font-medium">Chegada</span>
                                                                        <span className="font-mono text-jalapao-text">{format(new Date(fragment.arrival_time), 'HH:mm:ss')}</span>
                                                                    </div>
                                                                    {fragment.entry_time && (
                                                                        <div className="flex items-center justify-between text-xs">
                                                                            <span className="text-jalapao-secondary font-medium">Entrada</span>
                                                                            <span className="font-mono text-jalapao-secondary font-bold">{format(new Date(fragment.entry_time), 'HH:mm:ss')}</span>
                                                                        </div>
                                                                    )}
                                                                    {fragment.exit_time && (
                                                                        <div className="flex items-center justify-between text-xs">
                                                                            <span className="text-green-600 font-medium">Saída</span>
                                                                            <span className="font-mono text-green-600 font-bold">{format(new Date(fragment.exit_time), 'HH:mm:ss')}</span>
                                                                        </div>
                                                                    )}
                                                                </div>

                                                                <div className="pt-3 mt-3 border-t border-jalapao-border flex items-center justify-between text-[10px] text-jalapao-text/40 font-mono">
                                                                    <div className="flex items-center gap-1">
                                                                        <MapPin className="w-3 h-3" />
                                                                        {fragment.tablet_id}
                                                                    </div>
                                                                    <span>ID: {fragment.id.substring(0, 8)}...</span>
                                                                </div>
                                                            </div>
                                                        ))}
                                                    </div>
                                                </div>
                                            </td>
                                        </tr>
                                    )}
                                </>
                            );
                        })}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
