import type { SavedLocation } from '../types/weather';
import type { Weather } from '../types/weather';
import { SavedLocationRow } from './SavedLocationRow';

type SavedLocationsProps = {
  locations: SavedLocation[];
  storageError: string | null;
  onRecoverStorage: () => void;
  onRemove: (id: string) => void;
  onRefetch: (id: string) => void;
  onRefetchSuccess: (id: string, weather: Weather) => void;
  onRefetchError: (id: string, error: string) => void;
};

export function SavedLocations({
  locations,
  storageError,
  onRecoverStorage,
  onRemove,
  onRefetch,
  onRefetchSuccess,
  onRefetchError,
}: SavedLocationsProps) {
  return (
    <section>
      <h2>Saved Locations</h2>
      {storageError && (
        <div>
          <p role="alert">{storageError}</p>
          <button type="button" onClick={onRecoverStorage}>
            Replace stored data with current list
          </button>
        </div>
      )}
      {locations.length === 0 ? (
        <p>No saved locations yet.</p>
      ) : (
        <ul>
          {locations.map((location) => (
            <SavedLocationRow
              key={location.id}
              location={location}
              onRemove={onRemove}
              onRefetch={onRefetch}
              onRefetchSuccess={onRefetchSuccess}
              onRefetchError={onRefetchError}
            />
          ))}
        </ul>
      )}
    </section>
  );
}
