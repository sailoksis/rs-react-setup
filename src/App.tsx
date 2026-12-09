import { Header } from './components/Header';
import { SavedLocations } from './components/SavedLocations';
import { SearchForm } from './components/SearchForm';
import { WeatherCard } from './components/WeatherCard';
import type { Units, SearchQuery } from './types/weather';
import { useState } from 'react';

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
  function handleSearch(city: string, units: Units) {
    setSearchQuery({ city, units });
  }
  return (
    <main>
      <Header />
      <SearchForm onSearch={handleSearch} />
      <pre>{JSON.stringify(searchQuery, null, 1)}</pre>
      <WeatherCard />
      <SavedLocations />
    </main>
  );
}
