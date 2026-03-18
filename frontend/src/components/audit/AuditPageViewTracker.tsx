import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router';
import { api, getAccessToken } from '@/lib/api';
import { getDeviceFingerprint } from '@/lib/deviceFingerprint';
import { useAuthStore } from '@/stores/auth.store';

/** Отправляет просмотр страницы в аудит при смене маршрута или когда пользователь появился (сессия восстановлена). */
export function AuditPageViewTracker() {
  const location = useLocation();
  const user = useAuthStore((s) => s.user);
  const sentPathRef = useRef<string | null>(null);

  useEffect(() => {
    const path = location.pathname + location.search;
    const hasToken = !!getAccessToken();
    const hasUser = !!user;
    if (!hasToken && !hasUser) return;
    if (sentPathRef.current === path) return;
    sentPathRef.current = path;

    api
      .post<{ ok: boolean }>('/audit/page-view', {
        path,
        deviceFingerprint: getDeviceFingerprint() || undefined,
      })
      .catch(() => {});
  }, [location.pathname, location.search, user]);

  return null;
}
