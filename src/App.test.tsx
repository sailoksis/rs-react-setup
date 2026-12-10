import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { App } from './App';

function jsonResponse(body: unknown, ok = true): Response {
  return {
    ok,
    json: () => Promise.resolve(body),
  } as Response;
}

function setupSuccessfulWeatherResponse() {
  fetchMock.mockImplementation((input) => {
    const url = String(input);
    if (url.includes('geocoding-api')) {
      return Promise.resolve(
        jsonResponse({
          results: [
            {
              id: 2643743,
              name: 'London',
              latitude: 51.5072,
              longitude: -0.1276,
              country: 'United Kingdom',
            },
          ],
        }),
      );
    }

    if (url.includes('/forecast')) {
      return Promise.resolve(jsonResponse({ current: { temperature_2m: 12, weather_code: 3 } }));
    }

    throw new Error(`Unexpected request: ${url}`);
  });
}

const fetchMock = vi.fn<typeof fetch>();

beforeEach(() => {
  window.localStorage.clear();
  fetchMock.mockReset();
  fetchMock.mockRejectedValue(new Error('Unexpected network request'));
  vi.stubGlobal('fetch', fetchMock);
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('weather search success', () => {
  it('renders the dashboard heading', () => {
    render(<App />);

    expect(screen.getByRole('heading', { name: /weather dashboard/iu })).toBeInTheDocument();
  });

  it('searches in the selected units and lets the user save the result', async () => {
    const user = userEvent.setup();
    setupSuccessfulWeatherResponse();
    render(<App />);

    await user.type(screen.getByPlaceholderText(/enter a city/iu), 'London');
    await user.selectOptions(screen.getByRole('combobox'), 'imperial');
    await user.click(screen.getByRole('button', { name: 'Search' }));

    expect(await screen.findByText('Temperature: 53.6°F')).toBeInTheDocument();
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(String(fetchMock.mock.calls[1][0])).toContain('temperature_unit=celsius');

    await user.click(screen.getByRole('button', { name: 'Save location' }));

    const savedLocation = screen.getByRole('listitem');
    expect(savedLocation).toHaveTextContent('London');
    expect(savedLocation).toHaveTextContent('Temperature: 53.6°F');
  });

  it('clears form values and does not search for an empty city', async () => {
    const user = userEvent.setup();
    render(<App />);

    const cityInput = screen.getByPlaceholderText(/enter a city/iu);
    const unitsSelect = screen.getByRole('combobox');
    await user.type(cityInput, 'London');
    await user.selectOptions(unitsSelect, 'imperial');
    await user.click(screen.getByRole('button', { name: 'Clear' }));

    expect(cityInput).toHaveValue('');
    expect(unitsSelect).toHaveValue('metric');
    await user.click(screen.getByRole('button', { name: 'Search' }));
    expect(fetchMock).not.toHaveBeenCalled();
  });
});

describe('weather search errors', () => {
  it('shows a loading state and a readable error when the city lookup fails', async () => {
    const user = userEvent.setup();
    let resolveGeocoding: ((response: Response) => void) | undefined;
    const geocodingResponse = new Promise<Response>((resolve) => {
      resolveGeocoding = resolve;
    });
    fetchMock.mockImplementationOnce(() => geocodingResponse);
    render(<App />);

    await user.type(screen.getByPlaceholderText(/enter a city/iu), 'Unknown place');
    await user.click(screen.getByRole('button', { name: 'Search' }));
    expect(screen.getByText('Loading weather...')).toBeInTheDocument();

    await act(async () => {
      resolveGeocoding?.(jsonResponse({}, false));
      await geocodingResponse;
    });

    expect(await screen.findByRole('alert')).toHaveTextContent(/could not search for this city/iu);
  });

  it('explains when no matching city is found', async () => {
    const user = userEvent.setup();
    fetchMock.mockResolvedValueOnce(jsonResponse({}));
    render(<App />);

    await user.type(screen.getByPlaceholderText(/enter a city/iu), 'Nowhere');
    await user.click(screen.getByRole('button', { name: 'Search' }));

    expect(await screen.findByRole('alert')).toHaveTextContent(/no location found/iu);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
});

describe('saved location controls', () => {
  it('refreshes and removes a saved location', async () => {
    const user = userEvent.setup();
    setupSuccessfulWeatherResponse();
    render(<App />);

    await user.type(screen.getByPlaceholderText(/enter a city/iu), 'London');
    await user.click(screen.getByRole('button', { name: 'Search' }));
    await screen.findByText('Temperature: 12.0°C');
    await user.click(screen.getByRole('button', { name: 'Save location' }));

    fetchMock.mockImplementationOnce(() =>
      Promise.resolve(jsonResponse({ current: { temperature_2m: 15, weather_code: 1 } })),
    );
    await user.click(screen.getByRole('button', { name: 'Refresh London' }));

    await waitFor(() => {
      expect(screen.getByRole('listitem')).toHaveTextContent('Temperature: 15.0°C');
    });

    await user.click(screen.getByRole('button', { name: 'Remove London' }));
    expect(screen.getByText('No saved locations yet.')).toBeInTheDocument();
  });

  it('keeps cached weather visible when a refetch fails', async () => {
    const user = userEvent.setup();
    setupSuccessfulWeatherResponse();
    render(<App />);

    await user.type(screen.getByPlaceholderText(/enter a city/iu), 'London');
    await user.click(screen.getByRole('button', { name: 'Search' }));
    await screen.findByText('Temperature: 12.0°C');
    await user.click(screen.getByRole('button', { name: 'Save location' }));

    fetchMock.mockResolvedValueOnce(jsonResponse({}, false));
    await user.click(screen.getByRole('button', { name: 'Refresh London' }));

    const savedLocation = screen.getByRole('listitem');
    expect(await screen.findByRole('alert')).toHaveTextContent(/could not load weather/iu);
    expect(savedLocation).toHaveTextContent('Temperature: 12.0°C');
    expect(savedLocation).toHaveTextContent('Status: error');
  });
});

describe('saved location storage recovery', () => {
  it('preserves invalid data until the user explicitly replaces it', async () => {
    const user = userEvent.setup();
    window.localStorage.setItem('saved-locations', JSON.stringify([{ id: 'invalid' }]));
    render(<App />);

    expect(screen.getByRole('alert')).toHaveTextContent(/saved data is invalid/iu);
    await user.click(screen.getByRole('button', { name: /replace stored data/iu }));

    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    expect(window.localStorage.getItem('saved-locations')).toBe('[]');
  });
});

describe('Error Boundary', () => {
  it('catches and logs the test render error, then recovers with Retry', async () => {
    const user = userEvent.setup();
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => '');
    render(<App />);

    await user.click(screen.getByRole('button', { name: 'Trigger test error' }));

    expect(await screen.findByRole('heading', { name: /temporarily unavailable/iu })).toBeVisible();
    expect(screen.getByRole('heading', { name: /weather dashboard/iu })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Search' })).toBeInTheDocument();
    expect(consoleError).toHaveBeenCalled();

    await user.click(screen.getByRole('button', { name: 'Retry' }));

    expect(screen.getByRole('button', { name: 'Trigger test error' })).toBeInTheDocument();
    expect(screen.getByText('No saved locations yet.')).toBeInTheDocument();
  });
});
