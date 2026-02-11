export interface RecordVisit {
    id: string;
    collectionId: string;
    collectionName: string;
    created: string;
    updated: string;
    pax_qty: number;
    status: 'fila' | 'agua' | 'concluido';
    arrival_time: string;
    entry_time: string | null;
    exit_time: string | null;
    atrativo: string;
    tablet_id: string;
    group_id: string;
    capacity_limit: number;
}

export interface VisitorGroup {
    groupId: string;
    atrativo: string;
    tabletId: string;
    originalArrivalTime: Date;
    totalPax: number;
    capacityLimit: number;
    status: 'fila' | 'agua' | 'concluido' | 'misto';
    fragments: RecordVisit[];
    // Calculated metrics
    averageWaitTimeMin?: number;
    totalStayDurationMin?: number;
}

export interface DashboardMetrics {
    totalVisitors: number;
    averageStayMin: number;
    activeInWater: number;
    avgGroupSize: number;
}
