import type { GeoLocation, Units, Weather } from '../types/weather';

type WeatherCardProps = {
  location: GeoLocation | null;
  weather: Weather | null;
  units: Units;
  loading: boolean;
  error: string | null;
};

export function WeatherCard({
  location,
  weather,
  units,
  loading,
  error,
}: WeatherCardProps) {
  const temperature =
    weather === null ? null : units === 'metric' ? weather.tempC : (weather.tempC * 9) / 5 + 32;

  return (
    <section>
      <h2>Weather results</h2>
      {loading && <output aria-live="polite">Loading weather...</output>}
      {error && <p role="alert">{error}</p>}
      {!loading && !error && weather && location && (
        <div>
          <h3>
            {location.name}
            {location.country ? `, ${location.country}` : ''}
          </h3>
          <p>
            Temperature: {temperature?.toFixed(1)}°{units === 'metric' ? 'C' : 'F'}
          </p>
          <p>Weather code: {weather.code}</p>
        </div>
      )}
      {!loading && !error && !weather && <p>Search for a city to see its weather.</p>}
    </section>
  );
}
