import { Star } from 'lucide-react';
import { cn } from '@/lib/utils';

interface StarRatingProps {
  value: number;
  max?: number;
  interactive?: boolean;
  onChange?: (value: number) => void;
  size?: 'sm' | 'md';
  className?: string;
}

export function StarRating({
  value,
  max = 5,
  interactive = false,
  onChange,
  size = 'md',
  className,
}: StarRatingProps) {
  const sizeClass = size === 'sm' ? 'w-3.5 h-3.5' : 'w-5 h-5';

  return (
    <div className={cn('flex items-center gap-0.5', className)}>
      {Array.from({ length: max }, (_, i) => i + 1).map((star) => (
        <button
          key={star}
          type={interactive ? 'button' : undefined}
          onClick={interactive && onChange ? () => onChange(star) : undefined}
          className={cn(
            interactive && 'cursor-pointer hover:scale-110 transition-transform',
            !interactive && 'cursor-default pointer-events-none',
          )}
          aria-label={interactive ? `Rate ${star} stars` : undefined}
        >
          <Star
            className={cn(
              sizeClass,
              star <= value
                ? 'fill-amber-400 text-amber-400'
                : 'fill-none text-muted-foreground/40',
            )}
          />
        </button>
      ))}
    </div>
  );
}
