import { useState } from 'react';
import type { Units } from '../types/weather';

type SearchFormProps = {
  onSearch: (city: string, units: Units) => void;
};

export function SearchForm({ onSearch }: SearchFormProps) {
  const [city, setCity] = useState('');
  const [units, setUnits] = useState<Units>('metric');
  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!city.trim()) return;

    onSearch(city.trim(), units);
  }
  return (
    <form onSubmit={handleSubmit}>
      <input
        type="text"
        placeholder="Enter a city..."
        value={city}
        onChange={(e) => setCity(e.target.value)}
      />
      <select value={units} onChange={(e) => setUnits(e.target.value as Units)}>
        <option value="metric">Celsius</option>
        <option value="imperial">Fahrenheit</option>
      </select>
      <button type="submit">Search</button>
      <button
        type="button"
        onClick={() => {
          setCity('');
          setUnits('metric');
        }}
      >
        Clear
      </button>
    </form>
  );
}
