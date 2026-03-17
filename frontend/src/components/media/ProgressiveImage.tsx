import { useState } from 'react';
import { cn } from '@/lib/utils';

type Props = {
  src: string;
  placeholderSrc?: string;
  fallbackSrc?: string;
  alt: string;
  className?: string;
  imgClassName?: string;
  loading?: 'lazy' | 'eager';
  fetchPriority?: 'high' | 'low' | 'auto';
};

export function ProgressiveImage({
  src,
  placeholderSrc,
  fallbackSrc,
  alt,
  className,
  imgClassName,
  loading = 'lazy',
  fetchPriority = 'low',
}: Props) {
  const [loaded, setLoaded] = useState(false);
  const [currentSrc, setCurrentSrc] = useState(src);

  return (
    <div className={cn('relative overflow-hidden', className)}>
      {placeholderSrc && (
        <img
          src={placeholderSrc}
          alt=""
          aria-hidden="true"
          className={cn(
            'absolute inset-0 h-full w-full object-cover',
            'scale-110 blur-2xl opacity-100 transition-opacity duration-300',
            loaded && 'opacity-0'
          )}
          decoding="async"
          loading="eager"
        />
      )}
      <img
        src={currentSrc}
        alt={alt}
        className={cn(
          'absolute inset-0 h-full w-full object-cover',
          'opacity-0 transition-opacity duration-300',
          loaded && 'opacity-100',
          imgClassName
        )}
        onLoad={() => setLoaded(true)}
        onError={() => {
          if (fallbackSrc && currentSrc !== fallbackSrc) {
            setCurrentSrc(fallbackSrc);
            return;
          }
          setLoaded(true);
        }}
        loading={loading}
        decoding="async"
        fetchPriority={fetchPriority}
      />
    </div>
  );
}

