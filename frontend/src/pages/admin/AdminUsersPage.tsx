import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { DataTable, type Column } from '@/components/dashboard/DataTable';
import { StatusBadge } from '@/components/dashboard/StatusBadge';
import { Button } from '@/components/ui/button';
import { ShieldCheck, ShieldX, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import type { User } from '@/types';


export function AdminUsersPage() {
  const [search, setSearch] = useState('');
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['admin-users', search],
    queryFn: () =>
      api.get<{ items: User[] }>(
        `/admin/users${search ? `?email=${encodeURIComponent(search)}` : ''}`,
      ),
    staleTime: 0,
  });

  const toggle = useMutation({
    mutationFn: (id: string) => api.patch(`/admin/users/${id}/toggle`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-users'], exact: false });
      toast.success('Статус обновлён');
    },
    onError: (e: { message?: string }) => toast.error(e.message ?? 'Ошибка'),
  });

  const setRole = useMutation({
    mutationFn: ({ id, role }: { id: string; role: User['role'] }) =>
      api.patch(`/admin/users/${id}/role`, { role }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-users'], exact: false });
      queryClient.invalidateQueries({ queryKey: ['admin-brands'], exact: false });
      toast.success('Роль обновлена');
    },
    onError: (e: { message?: string }) => toast.error(e.message ?? 'Ошибка'),
  });

  const removeUser = useMutation({
    mutationFn: (id: string) => api.delete(`/admin/users/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-users'], exact: false });
      toast.success('Пользователь удалён');
    },
    onError: (e: { message?: string }) => toast.error(e.message ?? 'Ошибка'),
  });

  const columns: Column<User>[] = [
    {
      key: 'name',
      label: 'Пользователь',
      sortable: true,
      getValue: (u) => u.name || u.email,
      render: (u) => (
        <div className="min-w-0">
          <p className="font-medium truncate">{u.name || 'Без имени'}</p>
          <p className="text-xs text-muted-foreground truncate">{u.email}</p>
        </div>
      ),
    },
    {
      key: 'role',
      label: 'Роль',
      render: (u) =>
        u.role === 'ADMIN' ? (
          <StatusBadge variant="default" dot>Админ</StatusBadge>
        ) : (
          <select
            value={u.role}
            onClick={(e) => e.stopPropagation()}
            onChange={(e) => {
              e.stopPropagation();
              setRole.mutate({ id: u.id, role: e.target.value as User['role'] });
            }}
            className="h-8 rounded-md border border-border bg-background px-2 text-xs"
          >
            <option value="CUSTOMER">Клиент</option>
            <option value="BRAND_OWNER">Владелец бренда</option>
          </select>
        ),
    },
    {
      key: 'status',
      label: 'Статус',
      render: (u) => (
        <StatusBadge
          variant={u.isActive !== false ? 'success' : 'danger'}
          dot
        >
          {u.isActive !== false ? 'Активен' : 'Заблокирован'}
        </StatusBadge>
      ),
    },
    {
      key: 'created',
      label: 'Регистрация',
      sortable: true,
      getValue: (u) => u.createdAt ?? '',
      render: (u) => (
        <span className="text-xs text-muted-foreground whitespace-nowrap">
          {u.createdAt ? new Date(u.createdAt).toLocaleDateString('ru-RU') : '—'}
        </span>
      ),
    },
    {
      key: 'actions',
      label: '',
      className: 'text-right w-28',
      render: (u) =>
        u.role !== 'ADMIN' ? (
          <div className="flex items-center gap-1 justify-end" onClick={(e) => e.stopPropagation()}>
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8"
              title={u.isActive !== false ? 'Заблокировать' : 'Разблокировать'}
              onClick={() => toggle.mutate(u.id)}
            >
              {u.isActive !== false ? <ShieldX size={14} /> : <ShieldCheck size={14} />}
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 text-destructive hover:text-destructive"
              title="Удалить"
              onClick={() => {
                if (window.confirm('Удалить пользователя? Нельзя удалить пользователя с брендом или заказами.')) {
                  removeUser.mutate(u.id);
                }
              }}
            >
              <Trash2 size={14} />
            </Button>
          </div>
        ) : null,
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Пользователи</h1>
        <p className="text-sm text-muted-foreground mt-1">Управление аккаунтами и ролями</p>
      </div>

      <DataTable
        data={data?.items ?? []}
        columns={columns}
        keyField="id"
        loading={isLoading}
        searchable
        searchPlaceholder="Поиск по email…"
        onSearch={setSearch}
        selectable
        selectedIds={selectedIds}
        onSelectionChange={setSelectedIds}
        emptyMessage="Пользователи не найдены"
        csvFilename="users.csv"
      />
    </div>
  );
}
