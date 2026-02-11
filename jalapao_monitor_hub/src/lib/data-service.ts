import pb from './pb';
import { RecordVisit, VisitorGroup, DashboardMetrics } from './types';

export async function fetchAllVisits(): Promise<RecordVisit[]> {
    try {
        const records = await pb.collection('visits').getFullList<RecordVisit>({
            sort: '-created',
        });
        return records;
    } catch (error) {
        console.error('Error fetching visits:', error);
        return [];
    }
}

export function aggregateVisits(visits: RecordVisit[]): VisitorGroup[] {
    const groupsMap = new Map<string, VisitorGroup>();

    for (const visit of visits) {
        const gid = visit.group_id;
        if (!groupsMap.has(gid)) {
            groupsMap.set(gid, {
                groupId: gid,
                atrativo: visit.atrativo,
                tabletId: visit.tablet_id,
                originalArrivalTime: new Date(visit.arrival_time),
                totalPax: 0,
                capacityLimit: visit.capacity_limit || 0,
                status: visit.status,
                fragments: [],
            });
        }

        const group = groupsMap.get(gid)!;
        group.fragments.push(visit);
        group.totalPax += visit.pax_qty;

        if (visit.capacity_limit && visit.capacity_limit > 0) {
            group.capacityLimit = visit.capacity_limit;
        }

        // Status logic: if any is in water, group is partly in water, etc.
        // For simplicity, we can tag as 'misto' if statuses differ
        if (group.status !== visit.status) {
            group.status = 'misto';
        }
    }

    // Calculate metrics for each group
    Array.from(groupsMap.values()).forEach(group => {
        const entries = group.fragments
            .map(f => f.entry_time ? new Date(f.entry_time).getTime() : null)
            .filter((t): t is number => t !== null);

        const exits = group.fragments
            .map(f => f.exit_time ? new Date(f.exit_time).getTime() : null)
            .filter((t): t is number => t !== null);

        if (entries.length > 0) {
            const firstEntry = Math.min(...entries);
            group.averageWaitTimeMin = (firstEntry - group.originalArrivalTime.getTime()) / 60000;

            if (exits.length > 0) {
                const lastExit = Math.max(...exits);
                group.totalStayDurationMin = (lastExit - firstEntry) / 60000;
            }
        }
    });

    return Array.from(groupsMap.values()).sort((a, b) =>
        b.originalArrivalTime.getTime() - a.originalArrivalTime.getTime()
    );
}

export function calculateMetrics(groups: VisitorGroup[]): DashboardMetrics {
    const concluded = groups.filter(g => g.totalStayDurationMin !== undefined);
    const inWater = groups.filter(g => g.fragments.some(f => f.status === 'agua'));

    const totalVisitors = groups.reduce((sum, g) => sum + g.totalPax, 0);
    const averageStayMin = concluded.length > 0
        ? concluded.reduce((sum, g) => sum + (g.totalStayDurationMin || 0), 0) / concluded.length
        : 0;

    const activeInWater = inWater.reduce((sum, g) => {
        return sum + g.fragments
            .filter(f => f.status === 'agua')
            .reduce((s, f) => s + f.pax_qty, 0);
    }, 0);

    const avgGroupSize = groups.length > 0 ? totalVisitors / groups.length : 0;

    return {
        totalVisitors,
        averageStayMin: Math.round(averageStayMin),
        activeInWater,
        avgGroupSize: Number(avgGroupSize.toFixed(1)),
    };
}
