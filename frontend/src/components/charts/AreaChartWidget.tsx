import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { cn } from '@/lib/utils';

interface DataPoint {
  label: string;
  value: number;
}

interface AreaChartWidgetProps {
  data: DataPoint[];
  title?: string;
  height?: number;
  color?: string;
  formatValue?: (v: number) => string;
  className?: string;
}

export function AreaChartWidget({
  data,
  title,
  height = 280,
  color = 'var(--color-primary)',
  formatValue = (v) => String(v),
  className,
}: AreaChartWidgetProps) {
  return (
    <div className={cn('rounded-xl border border-border bg-card p-5', className)}>
      {title && <h3 className="text-sm font-semibold mb-4">{title}</h3>}
      <ResponsiveContainer width="100%" height={height}>
        <AreaChart data={data} margin={{ top: 4, right: 4, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id="areaFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={color} stopOpacity={0.15} />
              <stop offset="100%" stopColor={color} stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" strokeOpacity={0.8} vertical={false} />
          <XAxis
            dataKey="label"
            tick={{ fontSize: 11, fill: 'var(--color-muted-foreground)' }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            tick={{ fontSize: 11, fill: 'var(--color-muted-foreground)' }}
            axisLine={false}
            tickLine={false}
            tickFormatter={formatValue}
            width={50}
          />
          <Tooltip
            contentStyle={{
              background: 'var(--color-card)',
              border: '1px solid var(--color-border)',
              borderRadius: 8,
              fontSize: 12,
              color: 'var(--color-card-foreground)',
              boxShadow: '0 8px 32px -8px rgba(0,0,0,0.25)',
            }}
            labelStyle={{ color: 'var(--color-muted-foreground)', fontSize: 11 }}
            formatter={(value) => [formatValue(Number(value)), '']}
          />
          <Area
            type="monotone"
            dataKey="value"
            stroke={color}
            strokeWidth={2}
            fill="url(#areaFill)"
            dot={false}
            activeDot={{ r: 4, strokeWidth: 0, fill: color }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
