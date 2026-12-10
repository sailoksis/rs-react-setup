export type Units = 'metric' | 'imperial';
export type Status = 'idle' | 'loading' | 'success' | 'error';

export type SearchQuery = {
  city: string;
  units: Units;
};

export interface GeoLocation {
  id: number;
  name: string;
  latitude: number;
  longitude: number;
  country?: string;
}

export interface GeocodingLocationResponse {
  id: number;
  name: string;
  latitude: number;
  longitude: number;
  country?: string;
}

export interface GeocodingResponse {
  results?: GeocodingLocationResponse[];
}

export interface WeatherResponse {
  current: {
    temperature_2m: number;
    weather_code: number;
  };
}

export interface Weather {
  tempC: number;
  code: number;
  fetchedAt: number;
}

export interface SavedLocation {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
  units: Units;
  weather?: Weather;
  status: Status;
  error?: string;
}
