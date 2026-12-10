import { useEffect } from 'react';
import { fetchWeather } from '../services/weatherApi';
import type { SavedLocation, Weather } from '../types/weather';

type SavedLocationRowProps = {
  location: SavedLocation;
  onRemove: (id: string) => void;
  onRefetch: (id: string) => void;
  onRefetchSuccess: (id: string, weather: Weather) => void;
  onRefetchError: (id: string, error: string) => void;
};

async function loadSavedWeather(
  location: SavedLocation,
  signal: AbortSignal,
  onRefetchSuccess: SavedLocationRowProps['onRefetchSuccess'],
  onRefetchError: SavedLocationRowProps['onRefetchError'],
) {
  try {
    const weather = await fetchWeather(location, signal);
    if (signal.aborted) return;

    onRefetchSuccess(location.id, weather);
  } catch (error) {
    if (signal.aborted) return;

    const message =
      error instanceof TypeError
        ? 'Could not connect to the weather service. Check your connection and try again.'
        : error instanceof Error
          ? error.message
          : 'Could not refresh weather. Please try again.';
    onRefetchError(location.id, message);
  }
}

function SavedLocationWeather({ location }: { location: SavedLocation }) {
  const temperature =
    location.weather === undefined
      ? null
      : location.units === 'metric'
        ? location.weather.tempC
        : (location.weather.tempC * 9) / 5 + 32;
  const fetchedAt = location.weather?.fetchedAt;

  return (
    <>
      {temperature !== null && (
        <p>
          Temperature: {temperature.toFixed(1)}°{location.units === 'metric' ? 'C' : 'F'}
        </p>
      )}
      {fetchedAt !== undefined && (
        <p>
          Last updated:{' '}
          <time dateTime={new Date(fetchedAt).toISOString()}>
            {new Date(fetchedAt).toLocaleString()}
          </time>
        </p>
      )}
    </>
  );
}

export function SavedLocationRow({
  location,
  onRemove,
  onRefetch,
  onRefetchSuccess,
  onRefetchError,
}: SavedLocationRowProps) {
  useEffect(() => {
    if (location.status !== 'loading') return;

    const controller = new AbortController();
    void loadSavedWeather(location, controller.signal, onRefetchSuccess, onRefetchError);
    return () => controller.abort();
  }, [location, onRefetchError, onRefetchSuccess]);

  return (
    <li>
      <h3>{location.name}</h3>
      <p>Status: {location.status}</p>
      {location.error && <p role="alert">{location.error}</p>}
      <SavedLocationWeather location={location} />
      <button
        type="button"
        disabled={location.status === 'loading'}
        onClick={() => onRefetch(location.id)}
      >
        Refresh {location.name}
      </button>
      <button type="button" onClick={() => onRemove(location.id)}>
        Remove {location.name}
      </button>
    </li>
  );
}
