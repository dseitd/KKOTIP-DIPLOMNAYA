import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { cn } from '@/lib/utils';

interface DonutItem {
  label: string;
  value: number;
  color: string;
}

interface DonutChartWidgetProps {
  data: DonutItem[];
  title?: string;
  size?: number;
  className?: string;
}

export function DonutChartWidget({ data, title, size = 200, className }: DonutChartWidgetProps) {
  const total = data.reduce((sum, d) => sum + d.value, 0);

  return (
    <div className={cn('rounded-xl border border-border bg-card p-5', className)}>
      {title && <h3 className="text-sm font-semibold mb-4">{title}</h3>}
      <div className="flex items-center gap-6">
        <div style={{ width: size, height: size }} className="shrink-0">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={data}
                dataKey="value"
                nameKey="label"
                cx="50%"
                cy="50%"
                innerRadius="60%"
                outerRadius="85%"
                paddingAngle={2}
                strokeWidth={0}
              >
                {data.map((entry, i) => (
                  <Cell key={i} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{
                  background: 'var(--color-card)',
                  border: '1px solid var(--color-border)',
                  borderRadius: 8,
                  fontSize: 12,
                  color: 'var(--color-card-foreground)',
                  boxShadow: '0 8px 32px -8px rgba(0,0,0,0.25)',
                }}
                formatter={(value, name) => [`${value} (${total ? ((Number(value) / total) * 100).toFixed(0) : 0}%)`, name]}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
        <div className="flex flex-col gap-2 min-w-0">
          {data.map((item, i) => (
            <div key={i} className="flex items-center gap-2 text-sm">
              <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: item.color }} />
              <span className="text-muted-foreground truncate">{item.label}</span>
              <span className="font-medium ml-auto">{item.value}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
