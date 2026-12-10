import { useEffect, useState } from 'react';
import { fetchLocation, fetchWeather } from '../services/weatherApi';
import type { GeoLocation, SearchQuery, Weather } from '../types/weather';

type WeatherState = {
  query: SearchQuery | null;
  location: GeoLocation | null;
  weather: Weather | null;
  error: string | null;
};

type UseWeatherResult = {
  location: GeoLocation | null;
  weather: Weather | null;
  loading: boolean;
  error: string | null;
};

const initialState: WeatherState = {
  query: null,
  location: null,
  weather: null,
  error: null,
};

export function useWeather(query: SearchQuery | null): UseWeatherResult {
  const [state, setState] = useState<WeatherState>(initialState);

  useEffect(() => {
    if (query === null) return;

    const searchQuery = query;
    const controller = new AbortController();

    async function loadWeather() {
      try {
        const location = await fetchLocation(searchQuery.city, controller.signal);
        const weather = await fetchWeather(location, controller.signal);
        if (controller.signal.aborted) return;

        setState({ query: searchQuery, location, weather, error: null });
      } catch (error) {
        if (controller.signal.aborted) return;

        const message =
          error instanceof TypeError
            ? 'Could not connect to the weather service. Check your connection and try again.'
            : error instanceof Error
              ? error.message
              : 'Could not load weather. Please try again.';
        setState({ query: searchQuery, location: null, weather: null, error: message });
      }
    }

    void loadWeather();
    return () => controller.abort();
  }, [query]);

  const isCurrentQuery = query !== null && state.query === query;

  return {
    location: isCurrentQuery ? state.location : null,
    weather: isCurrentQuery ? state.weather : null,
    loading: query !== null && !isCurrentQuery,
    error: isCurrentQuery ? state.error : null,
  };
}
