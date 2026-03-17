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
  /** Улица/дом одной строкой (если удалось определить) */
  street?: string;
  /** ISO country code (ru/kz/...) */
  countryCode?: string;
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
  road?: string;
  house_number?: string;
  house?: string;
  pedestrian?: string;
  suburb?: string;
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
  url.searchParams.set('zoom', '18'); // пытаемся получить улицу/дом + индекс

  const res = await fetch(url.toString(), {
    headers: {
      'Accept-Language': 'ru',
      'User-Agent': 'MERCHWORK/1.0 (address form; contact: support@merchwork.ru)',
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

  const road = addr.road ?? addr.pedestrian ?? '';
  const house = addr.house_number ?? addr.house ?? '';
  const street = [road, house].filter(Boolean).join(', ') || undefined;

  return { city, state, zip, country, street, countryCode };
}

async function fetchOverpassJson(query: string, timeoutMs = 8000) {
  const controller = new AbortController();
  const t = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch('https://overpass-api.de/api/interpreter', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8' },
      body: `data=${encodeURIComponent(query)}`,
      signal: controller.signal,
    });
    if (!res.ok) return null;
    return (await res.json()) as any;
  } catch {
    return null;
  } finally {
    clearTimeout(t);
  }
}

/**
 * Best-effort: для РФ пытаемся уточнить индекс по ближайшему отделению почты.
 * В OSM у отделений часто есть addr:postcode.
 */
async function getRuPostcodeFromNearestPostOffice(
  lat: number,
  lon: number,
): Promise<string | null> {
  const radiusMeters = 6000;
  const q = `
[out:json][timeout:8];
(
  node(around:${radiusMeters},${lat},${lon})["amenity"="post_office"];
  way(around:${radiusMeters},${lat},${lon})["amenity"="post_office"];
  relation(around:${radiusMeters},${lat},${lon})["amenity"="post_office"];
);
out center 15;
`.trim();

  const json = await fetchOverpassJson(q);
  const els: any[] = Array.isArray(json?.elements) ? json.elements : [];
  if (els.length === 0) return null;

  // выбираем первый элемент с postcode
  for (const el of els) {
    const tags = el?.tags ?? {};
    const pc =
      tags['addr:postcode'] ??
      tags['postal_code'] ??
      tags['postcode'] ??
      tags['addr:postal_code'];
    if (typeof pc === 'string' && pc.trim().length >= 5) {
      return pc.trim();
    }
  }
  return null;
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

  // Для РФ пытаемся уточнить индекс по ближайшей почте, если индекс не найден / выглядит странно
  if (address.countryCode === 'ru') {
    const zip = (address.zip ?? '').trim();
    const looksValid = /^\d{6}$/.test(zip);
    if (!looksValid) {
      const pc = await getRuPostcodeFromNearestPostOffice(lat, lon);
      if (pc && /^\d{6}$/.test(pc)) {
        address.zip = pc;
      }
    }
  }

  return address;
}
