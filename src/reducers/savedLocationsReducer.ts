import type { SavedLocation, Weather } from '../types/weather';

export type SavedLocationsAction =
  | { type: 'save'; location: SavedLocation }
  | { type: 'remove'; id: string }
  | { type: 'refetch-start'; id: string }
  | { type: 'refetch-success'; id: string; weather: Weather }
  | { type: 'refetch-error'; id: string; error: string };

export function savedLocationsReducer(
  state: SavedLocation[],
  action: SavedLocationsAction,
): SavedLocation[] {
  switch (action.type) {
    case 'save': {
      const existingLocation = state.find(({ id }) => id === action.location.id);
      if (!existingLocation) return [...state, action.location];

      return state.map((location) =>
        location.id === existingLocation.id
          ? { ...action.location, id: existingLocation.id }
          : location,
      );
    }
    case 'remove':
      return state.filter(({ id }) => id !== action.id);
    case 'refetch-start':
      return state.map((location) => {
        if (location.id !== action.id) return location;

        const updatedLocation: SavedLocation = { ...location, status: 'loading' };
        delete updatedLocation.error;
        return updatedLocation;
      });
    case 'refetch-success':
      return state.map((location) => {
        if (location.id !== action.id) return location;

        const updatedLocation: SavedLocation = {
          ...location,
          weather: action.weather,
          status: 'success',
        };
        delete updatedLocation.error;
        return updatedLocation;
      });
    case 'refetch-error':
      return state.map((location) =>
        location.id === action.id
          ? { ...location, status: 'error', error: action.error }
          : location,
      );
    default: {
      const exhaustiveCheck: never = action;
      throw new Error(`Unhandled saved locations action: ${String(exhaustiveCheck)}`);
    }
  }
}
