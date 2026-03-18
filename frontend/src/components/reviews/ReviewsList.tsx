import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { StarRating } from './StarRating';
import { Skeleton } from '@/components/ui/skeleton';
import type { Review, PaginatedResponse } from '@/types';

interface ReviewsResponse extends PaginatedResponse<Review> {
  averageRating: number | null;
}

interface ReviewsListProps {
  productId: string;
}

function timeAgo(dateStr: string) {
  const diff = Date.now() - new Date(dateStr).getTime();
  const days = Math.floor(diff / 86400000);
  if (days === 0) return 'сегодня';
  if (days === 1) return 'вчера';
  if (days < 30) return `${days} дн. назад`;
  const months = Math.floor(days / 30);
  if (months < 12) return `${months} мес. назад`;
  return `${Math.floor(months / 12)} г. назад`;
}

export function ReviewsList({ productId }: ReviewsListProps) {
  const { data, isLoading } = useQuery({
    queryKey: ['reviews', productId],
    queryFn: () =>
      api.get<ReviewsResponse>(`/products/${productId}/reviews?limit=20`),
  });

  if (isLoading) {
    return (
      <div className="space-y-4">
        {[1, 2, 3].map((i) => (
          <Skeleton key={i} className="h-20 w-full rounded-xl bg-muted" />
        ))}
      </div>
    );
  }

  if (!data || data.items.length === 0) {
    return (
      <p className="text-muted-foreground text-sm py-6 text-center">
        Пока нет отзывов. Будьте первым!
      </p>
    );
  }

  return (
    <div className="space-y-4">
      {data.items.map((review) => (
        <div key={review.id} className="p-4 rounded-xl border border-border bg-card">
          <div className="flex items-start gap-3">
            <div className="w-9 h-9 rounded-full bg-muted flex-shrink-0 overflow-hidden">
              {review.user.avatar ? (
                <img
                  src={review.user.avatar}
                  alt={review.user.name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-sm font-semibold text-muted-foreground">
                  {review.user.name.charAt(0).toUpperCase()}
                </div>
              )}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <span className="font-medium text-sm">{review.user.name}</span>
                <span className="text-xs text-muted-foreground">{timeAgo(review.createdAt)}</span>
              </div>
              <StarRating value={review.rating} size="sm" className="mt-1" />
              {review.comment && (
                <p className="mt-2 text-sm text-foreground/80 leading-relaxed">{review.comment}</p>
              )}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
