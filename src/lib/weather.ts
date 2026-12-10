import type { WeatherSnapshot } from '../domain/types';

const CACHE_KEY = 'outfit_planner_weather_v1';
const CACHE_TTL_MS = 30 * 60 * 1000;

interface CachedWeather {
  fetchedAt: number;
  weather: WeatherSnapshot;
}

function describeCode(code: number): { label: string; isRainy: boolean } {
  if (code === 0) return { label: 'Clear', isRainy: false };
  if (code <= 3) return { label: 'Cloudy', isRainy: false };
  if (code <= 48) return { label: 'Fog', isRainy: false };
  if (code <= 67 || (code >= 80 && code <= 82)) return { label: 'Rain', isRainy: true };
  if (code <= 77 || code === 85 || code === 86) return { label: 'Snow', isRainy: true };
  return { label: 'Storm', isRainy: true };
}

export async function fetchWeather(lat: number, lon: number): Promise<WeatherSnapshot> {
  const url =
    `https://api.open-meteo.com/v1/forecast?latitude=${lat.toFixed(3)}&longitude=${lon.toFixed(3)}` +
    `&current=temperature_2m,apparent_temperature,precipitation,weather_code`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Weather API error (${res.status})`);
  const data = (await res.json()) as {
    current?: { temperature_2m?: number; apparent_temperature?: number; precipitation?: number; weather_code?: number };
  };
  const c = data.current;
  if (!c || typeof c.temperature_2m !== 'number') throw new Error('Invalid weather response');
  const tempC = Math.round(c.apparent_temperature ?? c.temperature_2m);
  const { label, isRainy } = describeCode(c.weather_code ?? 0);
  const weather: WeatherSnapshot = {
    tempC,
    isRainy: isRainy || (c.precipitation ?? 0) > 0,
    label,
  };
  localStorage.setItem(CACHE_KEY, JSON.stringify({ fetchedAt: Date.now(), weather } satisfies CachedWeather));
  return weather;
}

export function getCachedWeather(): WeatherSnapshot | null {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as CachedWeather;
    if (Date.now() - parsed.fetchedAt > CACHE_TTL_MS) return null;
    return parsed.weather;
  } catch {
    return null;
  }
}

export function getBrowserCoords(): Promise<{ lat: number; lon: number }> {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) return reject(new Error('Geolocation not supported'));
    navigator.geolocation.getCurrentPosition(
      (pos) => resolve({ lat: pos.coords.latitude, lon: pos.coords.longitude }),
      (err) => reject(new Error(err.message || 'Location permission denied')),
      { timeout: 6000, maximumAge: 10 * 60 * 1000 },
    );
  });
}
