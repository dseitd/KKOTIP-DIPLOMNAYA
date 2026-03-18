import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { DataTable, type Column } from '@/components/dashboard/DataTable';
import { StatusBadge } from '@/components/dashboard/StatusBadge';

interface AuditLog {
  id: string;
  action: string;
  entity: string;
  createdAt: string;
  ipAddress?: string;
  user?: { email: string; name: string };
}

export function AdminAuditPage() {
  const [search, setSearch] = useState('');

  const { data, isLoading } = useQuery({
    queryKey: ['admin-audit'],
    queryFn: () => api.get<{ items: AuditLog[] }>('/admin/audit'),
  });

  const filtered = (data?.items ?? []).filter((log) => {
    if (!search) return true;
    const q = search.toLowerCase();
    return (
      log.action.toLowerCase().includes(q) ||
      log.entity?.toLowerCase().includes(q) ||
      log.user?.email.toLowerCase().includes(q) ||
      log.ipAddress?.includes(q)
    );
  });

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
        <span className="text-sm">{l.user?.email ?? 'System'}</span>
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
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Аудит</h1>
        <p className="text-sm text-muted-foreground mt-1">Журнал всех действий на платформе</p>
      </div>

      <DataTable
        data={filtered}
        columns={columns}
        keyField="id"
        loading={isLoading}
        searchable
        searchPlaceholder="Поиск по действию, email, IP…"
        onSearch={setSearch}
        emptyMessage="Записей не найдено"
      />
    </div>
  );
}
