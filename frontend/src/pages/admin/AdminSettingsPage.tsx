import { useEffect, useState } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Settings, Globe, Shield } from 'lucide-react';
import toast from 'react-hot-toast';
import { useSiteStore } from '@/stores/site.store';

export function AdminSettingsPage() {
  const { siteName, setSiteName } = useSiteStore();
  const [platformName, setPlatformName] = useState(siteName);
  const [platformDescription, setPlatformDescription] = useState('Маркетплейс российского стритвира');

  // Если имя поменялось извне (или после reload) — синхронизируем поле.
  useEffect(() => {
    setPlatformName(siteName);
  }, [siteName]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Настройки</h1>
        <p className="text-sm text-muted-foreground mt-1">Конфигурация платформы</p>
      </div>

      <div className="grid gap-6 max-w-2xl">
        {/* Platform Info */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Globe size={18} /> Общие
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="text-sm font-medium mb-1.5 block">Название платформы</label>
              <Input
                value={platformName}
                onChange={(e) => {
                  const next = e.target.value;
                  setPlatformName(next);
                  // Live update: сразу меняем название в хедере/футере/сайдбаре
                  setSiteName(next);
                }}
              />
            </div>
            <div>
              <label className="text-sm font-medium mb-1.5 block">Описание</label>
              <textarea
                value={platformDescription}
                onChange={(e) => setPlatformDescription(e.target.value)}
                className="w-full min-h-[80px] rounded-lg border border-border bg-background px-3 py-2 text-sm"
              />
            </div>
            <Button
              onClick={() => {
                setSiteName(platformName);
                toast.success('Настройки сохранены');
              }}
            >
              Сохранить
            </Button>
          </CardContent>
        </Card>

        {/* Feature Flags */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Settings size={18} /> Функции
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {[
              { label: 'Отзывы', desc: 'Разрешить пользователям оставлять отзывы', default: true },
              { label: 'Промокоды', desc: 'Брендам доступно создание промокодов', default: true },
              { label: 'Регистрация', desc: 'Открытая регистрация новых пользователей', default: true },
            ].map((flag) => (
              <label key={flag.label} className="flex items-center justify-between p-3 rounded-lg border border-border hover:bg-muted/30 transition-colors cursor-pointer">
                <div>
                  <p className="text-sm font-medium">{flag.label}</p>
                  <p className="text-xs text-muted-foreground">{flag.desc}</p>
                </div>
                <input type="checkbox" defaultChecked={flag.default} className="rounded" />
              </label>
            ))}
          </CardContent>
        </Card>

        {/* Security */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Shield size={18} /> Безопасность
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-center justify-between p-3 rounded-lg border border-border">
              <div>
                <p className="text-sm font-medium">Rate Limiting</p>
                <p className="text-xs text-muted-foreground">100 запросов / 60 сек</p>
              </div>
              <StatusDot active />
            </div>
            <div className="flex items-center justify-between p-3 rounded-lg border border-border">
              <div>
                <p className="text-sm font-medium">CSRF Protection</p>
                <p className="text-xs text-muted-foreground">Включена для всех мутаций</p>
              </div>
              <StatusDot active />
            </div>
            <div className="flex items-center justify-between p-3 rounded-lg border border-border">
              <div>
                <p className="text-sm font-medium">Account Lockout</p>
                <p className="text-xs text-muted-foreground">5 попыток → 15 мин блокировки</p>
              </div>
              <StatusDot active />
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function StatusDot({ active }: { active: boolean }) {
  return (
    <span className={`w-2 h-2 rounded-full ${active ? 'bg-emerald-500' : 'bg-red-400'}`} />
  );
}
