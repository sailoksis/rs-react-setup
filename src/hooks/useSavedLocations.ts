import { useMemo } from 'react';
import {
  savedLocationsReducer,
  type SavedLocationsAction,
} from '../reducers/savedLocationsReducer';
import type { GeoLocation, SavedLocation, Units, Weather } from '../types/weather';
import { useLocalStorage } from './useLocalStorage';

const initialLocations: SavedLocation[] = [];

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isWeather(value: unknown): value is Weather {
  if (!isRecord(value)) return false;
  return (
    typeof value.tempC === 'number' &&
    Number.isFinite(value.tempC) &&
    typeof value.code === 'number' &&
    Number.isFinite(value.code) &&
    typeof value.fetchedAt === 'number' &&
    Number.isFinite(value.fetchedAt)
  );
}

function isSavedLocation(value: unknown): value is SavedLocation {
  if (!isRecord(value)) return false;
  const isValidStatus =
    value.status === 'idle' ||
    value.status === 'loading' ||
    value.status === 'success' ||
    value.status === 'error';

  return (
    typeof value.id === 'string' &&
    typeof value.name === 'string' &&
    typeof value.latitude === 'number' &&
    Number.isFinite(value.latitude) &&
    typeof value.longitude === 'number' &&
    Number.isFinite(value.longitude) &&
    (value.units === 'metric' || value.units === 'imperial') &&
    isValidStatus &&
    (value.weather === undefined || isWeather(value.weather)) &&
    (value.error === undefined || typeof value.error === 'string')
  );
}

function isSavedLocations(value: unknown): value is SavedLocation[] {
  return Array.isArray(value) && value.every((location) => isSavedLocation(location));
}

function createActions(dispatch: (action: SavedLocationsAction) => void) {
  return {
    saveLocation: (location: GeoLocation, weather: Weather, units: Units) => {
      dispatch({
        type: 'save',
        location: {
          id: String(location.id),
          name: location.name,
          latitude: location.latitude,
          longitude: location.longitude,
          units,
          weather,
          status: 'success',
        },
      });
    },
    removeLocation: (id: string) => {
      dispatch({ type: 'remove', id });
    },
    refetchLocation: (id: string) => {
      dispatch({ type: 'refetch-start', id });
    },
    updateWeather: (id: string, weather: Weather) => {
      dispatch({ type: 'refetch-success', id, weather });
    },
    setRefetchError: (id: string, error: string) => {
      dispatch({ type: 'refetch-error', id, error });
    },
  };
}

export function useSavedLocations() {
  const {
    state: locations,
    dispatch,
    recoverStorage,
    storageError,
  } = useLocalStorage('saved-locations', savedLocationsReducer, initialLocations, isSavedLocations);
  const actions = useMemo(() => createActions(dispatch), [dispatch]);

  return {
    locations,
    storageError,
    recoverStorage,
    ...actions,
  };
}
