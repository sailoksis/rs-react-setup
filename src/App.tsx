import { Header } from './components/Header';
import { SavedLocations } from './components/SavedLocations';
import { SearchForm } from './components/SearchForm';
import { WeatherCard } from './components/WeatherCard';

/**
 * Placeholder starting point.
 *
 * This is a coaching starter, not a finished app. Do NOT ask the AI to fill in
 * the whole Weather Dashboard here — read TASK.md, plan the approach with your
 * assistant, and build it in small, understood steps. Replace this component as
 * you go, and record each decision in CHANGELOG.md.
 */
export function App() {
  return (
    <main>
      <Header />
      <SearchForm />
      <WeatherCard />
      <SavedLocations />
    </main>
  );
}
