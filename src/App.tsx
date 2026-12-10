import { Header } from './components/Header';
import { ErrorBoundary } from './components/ErrorBoundary';
import { ErrorTrigger } from './components/ErrorTrigger';
import { SavedLocations } from './components/SavedLocations';
import { SearchForm } from './components/SearchForm';
import { WeatherCard } from './components/WeatherCard';
import type { Units, SearchQuery } from './types/weather';
import { useState } from 'react';
import { useWeather } from './hooks/useWeather';
import { useSavedLocations } from './hooks/useSavedLocations';

/**
 * Placeholder starting point.
 *
 * This is a coaching starter, not a finished app. Do NOT ask the AI to fill in
 * the whole Weather Dashboard here — read TASK.md, plan the approach with your
 * assistant, and build it in small, understood steps. Replace this component as
 * you go, and record each decision in CHANGELOG.md.
 */
export function App() {
  const [searchQuery, setSearchQuery] = useState<SearchQuery | null>(null);
  const { location, weather, loading, error } = useWeather(searchQuery);
  const {
    locations,
    storageError,
    recoverStorage,
    saveLocation,
    removeLocation,
    refetchLocation,
    updateWeather,
    setRefetchError,
  } = useSavedLocations();

  function handleSearch(city: string, units: Units) {
    setSearchQuery({ city, units });
  }

  return (
    <main>
      <Header />
      <SearchForm onSearch={handleSearch} />
      <ErrorBoundary>
        <ErrorTrigger />
        <WeatherCard
          location={location}
          weather={weather}
          units={searchQuery?.units ?? 'metric'}
          loading={loading}
          error={error}
          onSave={saveLocation}
        />
        <SavedLocations
          locations={locations}
          storageError={storageError}
          onRecoverStorage={recoverStorage}
          onRemove={removeLocation}
          onRefetch={refetchLocation}
          onRefetchSuccess={updateWeather}
          onRefetchError={setRefetchError}
        />
      </ErrorBoundary>
    </main>
  );
}
