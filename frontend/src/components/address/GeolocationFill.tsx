import { useState } from 'react';
import { MapPin, Loader2 } from 'lucide-react';
import { getAddressFromGeolocation } from '@/lib/geolocation';
import type { GeoAddress } from '@/lib/geolocation';

interface GeolocationFillProps {
  onFill: (address: GeoAddress) => void;
  className?: string;
}

/**
 * Плашка с кнопкой «Определить по геолокации» для быстрого заполнения города, региона, индекса, страны.
 * На мобильных — GPS, на ПК — по WiFi. Только для России, Казахстана, Беларуси и др. стран доставки.
 */
export function GeolocationFill({ onFill, className = '' }: GeolocationFillProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleClick = async () => {
    setError(null);
    setLoading(true);
    try {
      const address = await getAddressFromGeolocation();
      onFill(address);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Не удалось определить адрес');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className={`rounded-xl border border-primary/30 bg-primary/5 p-3 ${className}`}
    >
      <p className="text-sm text-muted-foreground mb-2">
        Предоставить геопозицию для быстрого заполнения города, региона и индекса
      </p>
      <p className="text-xs text-muted-foreground mb-3">
        На телефоне и ноутбуке — по GPS, на ПК — по Wi‑Fi. Только Россия, Казахстан, Беларусь и страны доставки СДЭК/Почты России.
      </p>
      <button
        type="button"
        onClick={handleClick}
        disabled={loading}
        className="inline-flex items-center gap-2 rounded-lg bg-primary/15 hover:bg-primary/25 text-foreground px-4 py-2 text-sm font-medium transition-colors disabled:opacity-60"
      >
        {loading ? (
          <>
            <Loader2 size={16} className="animate-spin" />
            Определяем…
          </>
        ) : (
          <>
            <MapPin size={16} />
            Определить по геолокации
          </>
        )}
      </button>
      {error && (
        <p className="text-sm text-destructive mt-2" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
