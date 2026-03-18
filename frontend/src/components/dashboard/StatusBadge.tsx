import { cn } from '@/lib/utils';

type Variant = 'default' | 'success' | 'warning' | 'danger' | 'info' | 'muted';

const VARIANT_CLASSES: Record<Variant, string> = {
  default: 'bg-foreground/10 text-foreground',
  success: 'bg-emerald-500/15 text-emerald-500',
  warning: 'bg-amber-500/15 text-amber-500',
  danger: 'bg-red-500/15 text-red-400',
  info: 'bg-blue-500/15 text-blue-400',
  muted: 'bg-muted text-muted-foreground',
};

interface StatusBadgeProps {
  children: React.ReactNode;
  variant?: Variant;
  className?: string;
  dot?: boolean;
}

export function StatusBadge({ children, variant = 'default', className, dot }: StatusBadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md text-[11px] font-medium tracking-wide uppercase',
        VARIANT_CLASSES[variant],
        className,
      )}
    >
      {dot && (
        <span className={cn('w-1.5 h-1.5 rounded-full bg-current')} />
      )}
      {children}
    </span>
  );
}

// Helpers for common status mappings
export function orderStatusVariant(status: string): Variant {
  switch (status) {
    case 'PENDING': return 'warning';
    case 'PAID': return 'info';
    case 'PROCESSING': return 'default';
    case 'SHIPPED': return 'info';
    case 'DELIVERED': return 'success';
    case 'CANCELLED': return 'danger';
    case 'REFUNDED': return 'muted';
    default: return 'default';
  }
}

export function orderStatusLabel(status: string): string {
  const labels: Record<string, string> = {
    PENDING: 'Оформлен',
    PAID: 'Оплачен',
    PROCESSING: 'В обработке',
    SHIPPED: 'В пути',
    DELIVERED: 'Доставлен',
    CANCELLED: 'Отменён',
    REFUNDED: 'Возврат',
  };
  return labels[status] ?? status;
}
