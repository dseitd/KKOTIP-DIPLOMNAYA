import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { useAuthStore } from '@/stores/auth.store';
import { StarRating } from './StarRating';
import { Button } from '@/components/ui/button';
import type { Review } from '@/types';

interface ReviewFormProps {
  productId: string;
}

export function ReviewForm({ productId }: ReviewFormProps) {
  const { user } = useAuthStore();
  const queryClient = useQueryClient();
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const { data: canReviewData, isLoading: canReviewLoading } = useQuery({
    queryKey: ['can-review', productId],
    queryFn: () => api.get<{ canReview: boolean }>(`/products/${productId}/reviews/can-review`),
    enabled: !!user,
  });

  const { mutate, isPending, error } = useMutation({
    mutationFn: () =>
      api.post<Review>(`/products/${productId}/reviews`, { rating, comment: comment.trim() || undefined }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reviews', productId] });
      setSubmitted(true);
    },
  });

  if (!user) return null;
  if (canReviewLoading) return null;

  if (!canReviewData?.canReview) {
    return (
      <div className="p-4 rounded-xl border border-border bg-muted/30 text-sm text-muted-foreground">
        Оставить отзыв можно только после получения товара.
      </div>
    );
  }

  if (submitted) {
    return (
      <div className="p-4 rounded-xl border border-border bg-card text-sm text-muted-foreground">
        Спасибо за отзыв! После проверки он появится в списке.
      </div>
    );
  }

  const apiError = error as { message?: string } | null;

  return (
    <div className="p-4 rounded-xl border border-border bg-card space-y-3">
      <p className="text-sm font-medium">Оставить отзыв</p>
      <div>
        <p className="text-xs text-muted-foreground mb-1.5">Оценка</p>
        <StarRating value={rating} interactive onChange={setRating} />
      </div>
      <textarea
        placeholder="Ваш комментарий (необязательно)"
        value={comment}
        onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setComment(e.target.value)}
        rows={3}
        className="w-full resize-none rounded-md border border-input bg-background px-3 py-2 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring"
      />
      {apiError && (
        <p className="text-xs text-destructive">{apiError.message ?? 'Произошла ошибка'}</p>
      )}
      <Button
        size="sm"
        onClick={() => mutate()}
        disabled={rating === 0 || isPending}
      >
        {isPending ? 'Отправка...' : 'Отправить'}
      </Button>
    </div>
  );
}
