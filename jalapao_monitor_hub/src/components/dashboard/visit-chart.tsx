'use client';

import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { VisitorGroup } from '@/lib/types';

interface VisitChartProps {
    groups: VisitorGroup[];
}

export function VisitChart({ groups }: VisitChartProps) {
    const hourlyData = Array.from({ length: 24 }).map((_, i) => ({
        hour: `${i.toString().padStart(2, '0')}:00`,
        vendedores: 0,
        pax: 0,
    }));

    groups.forEach(g => {
        const hour = g.originalArrivalTime.getHours();
        hourlyData[hour].pax += g.totalPax;
        hourlyData[hour].vendedores += 1;
    });

    const chartData = hourlyData.slice(6, 20);

    return (
        <div className="premium-card p-6 h-[400px]">
            <h2 className="text-lg font-black text-jalapao-text uppercase tracking-wide mb-6">Fluxo por Horário (PAX)</h2>
            <ResponsiveContainer width="100%" height="80%">
                <BarChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#D7CCC8" vertical={false} />
                    <XAxis
                        dataKey="hour"
                        stroke="#3E2723"
                        fontSize={12}
                        tickLine={false}
                        axisLine={false}
                        tick={{ fill: '#3E2723', opacity: 0.6 }}
                    />
                    <YAxis
                        stroke="#3E2723"
                        fontSize={12}
                        tickLine={false}
                        axisLine={false}
                        tick={{ fill: '#3E2723', opacity: 0.6 }}
                    />
                    <Tooltip
                        contentStyle={{
                            backgroundColor: '#FFFFFF',
                            border: '1px solid #D7CCC8',
                            borderRadius: '12px',
                            boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                        }}
                        itemStyle={{ color: '#D87D4A', fontWeight: 'bold' }}
                        labelStyle={{ color: '#3E2723', opacity: 0.5, marginBottom: '4px', fontSize: '12px' }}
                        cursor={{ fill: '#FBE9E7', opacity: 0.5 }}
                    />
                    <Bar
                        dataKey="pax"
                        fill="#D87D4A"
                        radius={[6, 6, 0, 0]}
                        name="Visitantes"
                    />
                </BarChart>
            </ResponsiveContainer>
        </div>
    );
}
