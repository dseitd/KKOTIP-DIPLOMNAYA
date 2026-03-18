import { cn } from '@/lib/utils';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { Area, AreaChart, ResponsiveContainer } from 'recharts';
import type { LucideIcon } from 'lucide-react';

interface StatCardProps {
  label: string;
  value: string | number;
  change?: number; // percentage change
  icon?: LucideIcon;
  sparkData?: number[];
  className?: string;
}

export function StatCard({ label, value, change, icon: Icon, sparkData, className }: StatCardProps) {
  const trend = change === undefined ? null : change > 0 ? 'up' : change < 0 ? 'down' : 'flat';
  const chartData = sparkData?.map((v, i) => ({ i, v }));

  return (
    <div className={cn('rounded-xl border border-border bg-card p-5 relative overflow-hidden group', className)}>
      {/* Sparkline background */}
      {chartData && chartData.length > 1 && (
        <div className="absolute inset-0 top-1/2 opacity-[0.08] pointer-events-none">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData} margin={{ top: 0, right: 0, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="sparkGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="currentColor" stopOpacity={0.6} />
                  <stop offset="100%" stopColor="currentColor" stopOpacity={0} />
                </linearGradient>
              </defs>
              <Area
                type="monotone"
                dataKey="v"
                stroke="currentColor"
                strokeWidth={1.5}
                fill="url(#sparkGrad)"
                isAnimationActive={false}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}

      <div className="relative">
        <div className="flex items-center justify-between mb-3">
          <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">{label}</span>
          {Icon && <Icon size={16} className="text-muted-foreground" />}
        </div>
        <div className="flex items-end gap-3">
          <span className="text-2xl font-bold tracking-tight">{value}</span>
          {trend && (
            <span
              className={cn(
                'inline-flex items-center gap-0.5 text-xs font-medium pb-0.5',
                trend === 'up' && 'text-emerald-500',
                trend === 'down' && 'text-red-400',
                trend === 'flat' && 'text-muted-foreground',
              )}
            >
              {trend === 'up' && <TrendingUp size={12} />}
              {trend === 'down' && <TrendingDown size={12} />}
              {trend === 'flat' && <Minus size={12} />}
              {change !== undefined && `${change > 0 ? '+' : ''}${change.toFixed(1)}%`}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
