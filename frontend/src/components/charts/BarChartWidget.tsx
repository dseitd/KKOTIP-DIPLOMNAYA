import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { cn } from '@/lib/utils';

interface DataPoint {
  label: string;
  value: number;
}

interface BarChartWidgetProps {
  data: DataPoint[];
  title?: string;
  height?: number;
  color?: string;
  horizontal?: boolean;
  formatValue?: (v: number) => string;
  className?: string;
}

export function BarChartWidget({
  data,
  title,
  height = 280,
  color = 'hsl(var(--foreground))',
  horizontal,
  formatValue = (v) => String(v),
  className,
}: BarChartWidgetProps) {
  const layout = horizontal ? 'vertical' : 'horizontal';

  return (
    <div className={cn('rounded-xl border border-border bg-card p-5', className)}>
      {title && <h3 className="text-sm font-semibold mb-4">{title}</h3>}
      <ResponsiveContainer width="100%" height={height}>
        <BarChart data={data} layout={layout} margin={{ top: 4, right: 4, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" horizontal={!horizontal} vertical={horizontal} />
          {horizontal ? (
            <>
              <XAxis type="number" tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }} axisLine={false} tickLine={false} tickFormatter={formatValue} />
              <YAxis type="category" dataKey="label" tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }} axisLine={false} tickLine={false} width={100} />
            </>
          ) : (
            <>
              <XAxis dataKey="label" tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }} axisLine={false} tickLine={false} tickFormatter={formatValue} width={50} />
            </>
          )}
          <Tooltip
            contentStyle={{
              background: 'hsl(var(--card))',
              border: '1px solid hsl(var(--border))',
              borderRadius: 8,
              fontSize: 12,
              boxShadow: '0 8px 32px -8px rgba(0,0,0,0.4)',
            }}
            formatter={(value) => [formatValue(Number(value)), '']}
          />
          <Bar dataKey="value" fill={color} radius={[4, 4, 0, 0]} maxBarSize={40} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
