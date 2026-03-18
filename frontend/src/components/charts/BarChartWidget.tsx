import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { cn } from '@/lib/utils';

/** Цвет столбцов: контрастный и в теме (виден и в светлой, и в тёмной теме) */
const CHART_BAR_FILL = 'var(--color-primary)';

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
  color = CHART_BAR_FILL,
  horizontal,
  formatValue = (v) => String(v),
  className,
}: BarChartWidgetProps) {
  const layout = horizontal ? 'vertical' : 'horizontal';
  const gridStroke = 'var(--color-border)';
  const tickFill = 'var(--color-muted-foreground)';

  return (
    <div className={cn('rounded-xl border border-border bg-card p-5 shadow-sm', className)}>
      {title && (
        <h3 className="text-sm font-semibold text-foreground mb-1">{title}</h3>
      )}
      <div className="min-h-[120px]">
        <ResponsiveContainer width="100%" height={height}>
          <BarChart
            data={data}
            layout={layout}
            margin={{ top: 12, right: 12, left: 4, bottom: 4 }}
          >
            <CartesianGrid
              strokeDasharray="3 3"
              stroke={gridStroke}
              strokeOpacity={0.8}
              horizontal={!horizontal}
              vertical={horizontal}
            />
            {horizontal ? (
              <>
                <XAxis
                  type="number"
                  tick={{ fontSize: 11, fill: tickFill }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={formatValue}
                />
                <YAxis
                  type="category"
                  dataKey="label"
                  tick={{ fontSize: 11, fill: tickFill }}
                  axisLine={false}
                  tickLine={false}
                  width={100}
                />
              </>
            ) : (
              <>
                <XAxis
                  dataKey="label"
                  tick={{ fontSize: 11, fill: tickFill }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fontSize: 11, fill: tickFill }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={formatValue}
                  width={50}
                />
              </>
            )}
            <Tooltip
              contentStyle={{
                background: 'var(--color-card)',
                border: '1px solid var(--color-border)',
                borderRadius: 8,
                fontSize: 12,
                color: 'var(--color-card-foreground)',
                boxShadow: '0 8px 32px -8px rgba(0,0,0,0.25)',
              }}
              formatter={(value) => [formatValue(Number(value)), '']}
            />
            <Bar
              dataKey="value"
              fill={color}
              radius={[4, 4, 0, 0]}
              maxBarSize={40}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
