import { useMemo, useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { api } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { useAuthStore } from '@/stores/auth.store';

type SupportPayload = {
  name?: string;
  email?: string;
  subject?: string;
  message: string;
};

export function SupportDialog({
  trigger,
}: {
  trigger: React.ReactNode;
}) {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const me = useAuthStore((s) => s.user);

  const initial = useMemo(
    () => ({
      name: me?.name ?? '',
      email: me?.email ?? '',
      subject: '',
      message: '',
    }),
    [me?.email, me?.name]
  );

  const [form, setForm] = useState(initial);

  const send = useMutation({
    mutationFn: (payload: SupportPayload) => api.post('/support', payload),
    onSuccess: () => {
      toast.success('Сообщение отправлено. Мы ответим вам в ближайшее время.');
      setForm((prev) => ({ ...prev, subject: '', message: '' }));
    },
    onError: (err: unknown) => {
      const msg =
        err && typeof err === 'object' && 'message' in err
          ? String((err as { message: string }).message)
          : '';
      toast.error(msg || 'Не удалось отправить сообщение');
    },
  });

  const canSend =
    form.message.trim().length >= 10 &&
    (isAuthenticated || form.email.trim().length > 3);

  return (
    <Dialog>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent className="sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>Поддержка</DialogTitle>
          <DialogDescription>
            Опишите проблему или вопрос. Сообщение попадёт в админ‑панель, и мы
            свяжемся с вами.
          </DialogDescription>
        </DialogHeader>

        <form
          className="space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            if (!canSend || send.isPending) return;
            send.mutate({
              name: form.name.trim() || undefined,
              email: form.email.trim() || undefined,
              subject: form.subject.trim() || undefined,
              message: form.message.trim(),
            });
          }}
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="support-name">Имя</Label>
              <Input
                id="support-name"
                value={form.name}
                onChange={(e) =>
                  setForm((p) => ({ ...p, name: e.target.value }))
                }
                placeholder="Как к вам обращаться"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="support-email">Email</Label>
              <Input
                id="support-email"
                value={form.email}
                onChange={(e) =>
                  setForm((p) => ({ ...p, email: e.target.value }))
                }
                placeholder="email@example.com"
                type="email"
                required={!isAuthenticated}
                disabled={isAuthenticated}
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="support-subject">Тема</Label>
            <Input
              id="support-subject"
              value={form.subject}
              onChange={(e) =>
                setForm((p) => ({ ...p, subject: e.target.value }))
              }
              placeholder="Например: проблема с оплатой"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="support-message">Сообщение</Label>
            <textarea
              id="support-message"
              value={form.message}
              onChange={(e) =>
                setForm((p) => ({ ...p, message: e.target.value }))
              }
              className="min-h-[140px] w-full rounded-xl border border-border bg-card px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring"
              placeholder="Опишите, что произошло. Чем подробнее, тем быстрее поможем."
              required
            />
            <p className="text-xs text-muted-foreground">
              Минимум 10 символов. Для неавторизованных пользователей нужен
              email.
            </p>
          </div>

          <div className="flex items-center justify-end gap-2">
            <Button
              type="submit"
              disabled={!canSend || send.isPending}
              className="rounded-xl h-11 px-6 font-bold"
            >
              {send.isPending ? 'Отправляем…' : 'Отправить'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

