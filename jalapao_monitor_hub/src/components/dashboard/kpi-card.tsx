import { LucideIcon } from 'lucide-react';

interface KpiCardProps {
    title: string;
    value: string | number;
    icon: LucideIcon;
    description?: string;
}

export function KpiCard({ title, value, icon: Icon, description }: KpiCardProps) {
    return (
        <div className="premium-card p-6 flex items-start gap-4 hover:border-jalapao-primary/50">
            <div className="p-3 bg-jalapao-primary/10 rounded-xl">
                <Icon className="w-6 h-6 text-jalapao-primary" />
            </div>
            <div>
                <p className="text-sm font-bold text-jalapao-text/60 uppercase tracking-wide">{title}</p>
                <h3 className="text-3xl font-black mt-1 text-jalapao-text">{value}</h3>
                {description && <p className="text-xs text-jalapao-text/50 mt-2 font-medium">{description}</p>}
            </div>
        </div>
    );
}
