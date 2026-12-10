import { savedLocationsReducer } from './savedLocationsReducer';
import type { SavedLocation, Weather } from '../types/weather';

const initialWeather: Weather = {
  tempC: 12,
  code: 3,
  fetchedAt: 1_700_000_000_000,
};

const savedLocation: SavedLocation = {
  id: '42',
  name: 'London',
  latitude: 51.5,
  longitude: -0.1,
  units: 'metric',
  weather: initialWeather,
  status: 'success',
};

function createFailedLocation(): SavedLocation {
  return { ...savedLocation, status: 'error', error: 'Network error' };
}

describe('savedLocationsReducer collection actions', () => {
  it('adds a saved location', () => {
    const result = savedLocationsReducer([], { type: 'save', location: savedLocation });

    expect(result).toEqual([savedLocation]);
  });

  it('updates an existing location without duplicating it or changing its id', () => {
    const updatedLocation: SavedLocation = {
      ...savedLocation,
      units: 'imperial',
      weather: { ...initialWeather, tempC: 15 },
    };

    const result = savedLocationsReducer([savedLocation], {
      type: 'save',
      location: updatedLocation,
    });

    expect(result).toEqual([updatedLocation]);
    expect(result[0].id).toBe(savedLocation.id);
  });

  it('removes a location by id', () => {
    const result = savedLocationsReducer([savedLocation], {
      type: 'remove',
      id: savedLocation.id,
    });

    expect(result).toEqual([]);
  });
});

describe('savedLocationsReducer refetch actions', () => {
  it('marks a refetch as loading while keeping the cached weather', () => {
    const result = savedLocationsReducer([createFailedLocation()], {
      type: 'refetch-start',
      id: savedLocation.id,
    });

    expect(result[0]).toMatchObject({
      status: 'loading',
      weather: initialWeather,
    });
    expect(result[0].error).toBeUndefined();
  });

  it('stores successful weather and clears the previous error', () => {
    const refreshedWeather = { ...initialWeather, tempC: 14 };

    const result = savedLocationsReducer([createFailedLocation()], {
      type: 'refetch-success',
      id: savedLocation.id,
      weather: refreshedWeather,
    });

    expect(result[0]).toMatchObject({ status: 'success', weather: refreshedWeather });
    expect(result[0].error).toBeUndefined();
  });

  it('stores a refetch error without discarding cached weather', () => {
    const result = savedLocationsReducer([savedLocation], {
      type: 'refetch-error',
      id: savedLocation.id,
      error: 'Network error',
    });

    expect(result[0]).toMatchObject({
      status: 'error',
      error: 'Network error',
      weather: initialWeather,
    });
  });
});
