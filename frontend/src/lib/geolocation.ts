/**
 * Геолокация и обратное геокодирование для быстрого заполнения адреса.
 * Работает по GPS (мобильные) и по WiFi/IP (ПК). Только для стран доставки СДЭК и Почты России.
 */

/** Коды стран, где работают СДЭК и/или Почта России */
export const ALLOWED_COUNTRY_CODES = [
  'ru', // Россия
  'kz', // Казахстан
  'by', // Беларусь
  'am', // Армения
  'kg', // Киргизия
  'uz', // Узбекистан
  'tj', // Таджикистан
  'ge', // Грузия
  'az', // Азербайджан
  'md', // Молдова
] as const;

const COUNTRY_NAMES: Record<string, string> = {
  ru: 'Россия',
  kz: 'Казахстан',
  by: 'Беларусь',
  am: 'Армения',
  kg: 'Киргизия',
  uz: 'Узбекистан',
  tj: 'Таджикистан',
  ge: 'Грузия',
  az: 'Азербайджан',
  md: 'Молдова',
};

export interface GeoAddress {
  city: string;
  state: string;
  zip: string;
  country: string;
}

function getNavigator(): Geolocation | undefined {
  return typeof navigator !== 'undefined' ? navigator.geolocation : undefined;
}

/**
 * Запрос текущей позиции. На мобильных — GPS (точнее), на ПК — WiFi/IP (быстрее).
 */
export function getCurrentPosition(): Promise<{ lat: number; lon: number }> {
  const nav = getNavigator();
  if (!nav) {
    return Promise.reject(new Error('Геолокация недоступна'));
  }
  return new Promise((resolve, reject) => {
    const opts: PositionOptions = {
      // На десктопе без GPS enableHighAccuracy даёт долгий таймаут; на мобильном — точнее по GPS
      enableHighAccuracy: true,
      timeout: 15000,
      maximumAge: 60000,
    };
    nav.getCurrentPosition(
      (pos) => resolve({ lat: pos.coords.latitude, lon: pos.coords.longitude }),
      (err) => {
        if (err.code === 1) reject(new Error('Доступ к геолокации запрещён'));
        else if (err.code === 2) reject(new Error('Местоположение недоступно'));
        else if (err.code === 3) reject(new Error('Превышено время ожидания'));
        else reject(new Error('Не удалось определить местоположение'));
      },
      opts
    );
  });
}

interface NominatimAddress {
  country?: string;
  country_code?: string;
  state?: string;
  region?: string;
  postcode?: string;
  city?: string;
  town?: string;
  village?: string;
  municipality?: string;
  county?: string;
}

/**
 * Обратное геокодирование через Nominatim (OpenStreetMap).
 * Использование: https://operations.osmfoundation.org/policies/nominatim/
 */
export async function reverseGeocode(lat: number, lon: number): Promise<GeoAddress | null> {
  const url = new URL('https://nominatim.openstreetmap.org/reverse');
  url.searchParams.set('lat', String(lat));
  url.searchParams.set('lon', String(lon));
  url.searchParams.set('format', 'json');
  url.searchParams.set('addressdetails', '1');
  url.searchParams.set('zoom', '10'); // город/регион, не улица

  const res = await fetch(url.toString(), {
    headers: {
      'Accept-Language': 'ru',
      'User-Agent': 'MerchWork/1.0 (address form; contact: support@merchwork.local)',
    },
  });
  if (!res.ok) return null;
  const data = (await res.json()) as { address?: NominatimAddress };
  const addr = data?.address;
  if (!addr) return null;

  const countryCode = (addr.country_code ?? '').toLowerCase();
  if (!(ALLOWED_COUNTRY_CODES as readonly string[]).includes(countryCode)) {
    return null;
  }

  const city =
    addr.city ?? addr.town ?? addr.village ?? addr.municipality ?? addr.county ?? '';
  const state = addr.state ?? addr.region ?? addr.county ?? '';
  const zip = addr.postcode ?? '';
  const country = COUNTRY_NAMES[countryCode] ?? addr.country ?? countryCode.toUpperCase();

  if (!city && !state) return null;

  return { city, state, zip, country };
}

/**
 * Определить адрес по геолокации: запрос позиции + обратное геокодирование.
 * Только для разрешённых стран (РФ, СНГ и др. зона доставки).
 */
export async function getAddressFromGeolocation(): Promise<GeoAddress> {
  const { lat, lon } = await getCurrentPosition();
  const address = await reverseGeocode(lat, lon);
  if (!address) {
    throw new Error('Определён регион вне зоны доставки. Укажите адрес вручную.');
  }
  return address;
}
