import type { GeoLocation, GeocodingResponse, Weather, WeatherResponse } from '../types/weather';

const GEOCODING_API_URL = 'https://geocoding-api.open-meteo.com/v1/search';
const WEATHER_API_URL = 'https://api.open-meteo.com/v1/forecast';

export async function fetchLocation(city: string, signal?: AbortSignal): Promise<GeoLocation> {
  const url = new URL(GEOCODING_API_URL);
  url.searchParams.set('name', city.trim());
  url.searchParams.set('count', '1');
  url.searchParams.set('language', 'en');
  url.searchParams.set('format', 'json');

  const response = await fetch(url, { signal });
  if (!response.ok) {
    throw new Error('Could not search for this city. Please try again.');
  }

  const data: GeocodingResponse = await response.json();
  const result = data.results?.[0];
  if (!result) {
    throw new Error(`No location found for "${city}". Check the spelling and try again.`);
  }

  return {
    id: result.id,
    name: result.name,
    latitude: result.latitude,
    longitude: result.longitude,
    ...(result.country === undefined ? {} : { country: result.country }),
  };
}

export async function fetchWeather(
  location: Pick<GeoLocation, 'latitude' | 'longitude'>,
  signal?: AbortSignal,
): Promise<Weather> {
  const url = new URL(WEATHER_API_URL);
  url.searchParams.set('latitude', String(location.latitude));
  url.searchParams.set('longitude', String(location.longitude));
  url.searchParams.set('current', 'temperature_2m,weather_code');
  url.searchParams.set('temperature_unit', 'celsius');
  url.searchParams.set('timezone', 'auto');

  const response = await fetch(url, { signal });
  if (!response.ok) {
    throw new Error('Could not load weather for this location. Please try again.');
  }

  const data: WeatherResponse = await response.json();
  return {
    tempC: data.current.temperature_2m,
    code: data.current.weather_code,
    fetchedAt: Date.now(),
  };
}
