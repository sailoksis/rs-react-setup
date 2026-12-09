import { useState } from 'react';
import type { Units } from '../types/weather';

export function SearchForm() {
  const [city, setCity] = useState('');
  const [units, setUnits] = useState<Units>('metric');

  return (
    <form>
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
