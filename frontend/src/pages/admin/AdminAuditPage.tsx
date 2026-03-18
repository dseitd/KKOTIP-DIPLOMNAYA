import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { DataTable, type Column } from '@/components/dashboard/DataTable';
import { StatusBadge } from '@/components/dashboard/StatusBadge';

interface AuditLog {
  id: string;
  action: string;
  entity: string;
  path?: string | null;
  details?: Record<string, unknown> | null;
  createdAt: string;
  ipAddress?: string | null;
  userAgent?: string | null;
  deviceFingerprint?: string | null;
  userEmail?: string | null;
  user?: { email: string; name: string };
}

function auditLogSearch(log: AuditLog, q: string): boolean {
  const email = log.userEmail ?? log.user?.email ?? '';
  return (
    log.action.toLowerCase().includes(q) ||
    (log.entity?.toLowerCase() ?? '').includes(q) ||
    email.toLowerCase().includes(q) ||
    (log.ipAddress ?? '').includes(q) ||
    (log.path ?? '').toLowerCase().includes(q) ||
    (log.deviceFingerprint ?? '').toLowerCase().includes(q)
  );
}

export function AdminAuditPage() {
  const [search, setSearch] = useState('');

  const { data, isLoading } = useQuery({
    queryKey: ['admin-audit'],
    queryFn: () => api.get<{ items: AuditLog[] }>('/admin/audit'),
  });

  const filtered = (data?.items ?? []).filter((log) =>
    !search ? true : auditLogSearch(log, search.toLowerCase())
  );

  const columns: Column<AuditLog>[] = [
    {
      key: 'time',
      label: 'Время',
      sortable: true,
      getValue: (l) => l.createdAt,
      className: 'w-40',
      render: (l) => (
        <span className="text-xs text-muted-foreground whitespace-nowrap">
          {new Date(l.createdAt).toLocaleString('ru-RU')}
        </span>
      ),
    },
    {
      key: 'action',
      label: 'Действие',
      render: (l) => (
        <StatusBadge variant="default">
          {l.action}
        </StatusBadge>
      ),
    },
    {
      key: 'path',
      label: 'Путь / страница',
      className: 'max-w-[200px] hidden xl:table-cell',
      render: (l) => (
        <span className="text-xs text-muted-foreground font-mono truncate block" title={l.path ?? undefined}>
          {l.path || '—'}
        </span>
      ),
    },
    {
      key: 'entity',
      label: 'Сущность',
      render: (l) => (
        <span className="text-sm text-muted-foreground font-mono text-xs">{l.entity || '—'}</span>
      ),
    },
    {
      key: 'user',
      label: 'Пользователь',
      render: (l) => (
        <span className="text-sm">{l.userEmail ?? l.user?.email ?? '—'}</span>
      ),
    },
    {
      key: 'ip',
      label: 'IP',
      className: 'hidden lg:table-cell',
      render: (l) => (
        <span className="text-xs text-muted-foreground font-mono">{l.ipAddress || '—'}</span>
      ),
    },
    {
      key: 'device',
      label: 'Устройство / детали',
      className: 'hidden xl:table-cell max-w-[220px]',
      render: (l) => {
        const parts: string[] = [];
        if (l.deviceFingerprint) parts.push(`FP: ${l.deviceFingerprint}`);
        if (l.userAgent) parts.push(l.userAgent.slice(0, 50) + (l.userAgent.length > 50 ? '…' : ''));
        const text = parts.join(' · ');
        const detailsJson = l.details && Object.keys(l.details).length > 0 ? JSON.stringify(l.details) : '';
        const title = [l.userAgent, l.deviceFingerprint ? `Отпечаток: ${l.deviceFingerprint}` : '', detailsJson].filter(Boolean).join('\n');
        if (!text && !detailsJson) return <span className="text-muted-foreground">—</span>;
        return (
          <span className="text-xs text-muted-foreground font-mono truncate block" title={title}>
            {text || (detailsJson ? 'Детали в подсказке' : '—')}
          </span>
        );
      },
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Аудит</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Журнал действий: регистрации, входы, посещённые страницы, API-запросы, устройство и отпечаток браузера
        </p>
      </div>

      <DataTable
        data={filtered}
        columns={columns}
        keyField="id"
        loading={isLoading}
        searchable
        searchPlaceholder="Поиск по действию, email, IP, пути, отпечатку…"
        onSearch={setSearch}
        emptyMessage="Записей не найдено"
      />
    </div>
  );
}
