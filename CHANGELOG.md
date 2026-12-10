# Decision log — Weather Dashboard (Task 1)

## 2026-12-08 — Session 1

### Completed

- Created a repository from the official RS School `rs-react-setup` template with all module branches.
- Cloned the repository using GitHub Desktop.
- Created the `functional-components_sailoksis` working branch from `functional-components`.
- Verified Node.js v24.12.0 and installed pnpm v12.4.1.
- Installed project dependencies using `pnpm install`.
- Started the Vite development server and verified the application in the browser.
- Successfully ran lint, format, test, build, and coaching harness checks.

### Decisions

- Kept the separate `react-learning` project for learning and experiments.
- Used the official RS School starter instead of creating a new React project to follow the task requirements.
- Used the pnpm version specified in `package.json` to maintain a consistent project environment.

### Learned

- The purpose of module branches and working branches.
- The difference between npm and pnpm.
- The purpose of `package.json`, `pnpm-lock.yaml`, and `node_modules`.
- The roles of Vite, Oxlint, Oxfmt, Husky, Vitest, and React Testing Library.
- How to start the development server and run project validation commands.
- The purpose of the AI coaching harness and decision log.

### Next steps

- Verify that the working branch is published on GitHub.
- Plan the Weather Dashboard component structure.
- Study functional components, props, and `useState`.
- Implement the basic layout, controlled search input, and units selector.

## 2026-12-08 — Session 2

### Completed

- Fixed formatting issues using Oxfmt.
- Successfully committed and published the working branch to GitHub.
- Created the initial functional components and integrated them into App.

### Decisions

- Split the application into Header, SearchForm, WeatherCard, and SavedLocations components to separate responsibilities.
- Plan to use a reusable SavedLocationCard component to render saved cities using map().
- Use the SavedLocation interface specified in the task to maintain consistent data types.
- Keep named exports for consistency with the starter project.

### Session 3 — December 9, 2026

**Decisions**

- Chose a lightweight layered architecture to separate UI components, API services, hooks, and shared types.
- Decided to keep draft form values in SearchForm and submitted search parameters in App to separate user input from application logic and avoid triggering weather requests while typing.

**Completed**

- Implemented controlled city input and units selector using useState.
- Added a Clear button to reset form values.

**Concepts learned**

- Controlled components.
- Type-only imports and value imports.
- Type assertions and union types.

### Session 4 — December 9, 2026

**Completed**

- Defined typed SearchFormProps with an onSearch callback.
- Implemented form submission using handleSubmit.
- Prevented default form submission and page reload.
- Added validation to prevent empty city searches.
- Used trim() to remove unnecessary whitespace from city names.
- Connected SearchForm to App through a callback prop.
- Verified submitted search parameters using temporary console output.

**Concepts learned**

- Passing functions through props.
- Child-to-parent communication using callbacks.
- TypeScript function and event typing.
- Form submission and preventDefault().
- Separation of form state and application logic.

**Next steps**

- Store submitted search parameters in App state.
- Connect WeatherCard to the submitted search parameters.
- Implement weather API integration.

## Session 5 — 2026-12-09

### Decisions

- Chose a single state object for submitted search parameters because the city and units are submitted and updated together.

### Completed

- Created the `SearchQuery` type.
- Added search query state to the `App` component using `useState`.
- Updated `handleSearch` to store submitted search parameters instead of logging them to the console.
- Added temporary JSON output to inspect the search state.

### Concepts learned

- Storing objects in React state.
- Using union types with `null`.
- Passing callback functions through props.
- Separating local form state from submitted search state.

### Next steps

- Pass search parameters to `WeatherCard` through props.
- Implement weather API integration using `useEffect`.

## 2026-12-09 — API integration design decision

- **Did:** Chose Open-Meteo and decided that the API service will map provider responses to application models.
- **Options considered:** Return typed raw API responses for the caller to map, or map them in the service to `GeoLocation` and `Weather`; compare where response mapping, HTTP checks, and UI-facing errors belong. Reviewed `docs/TASK.md` Feature 3 and the Open-Meteo Geocoding and Forecast API documentation.
- **Decision & justification:** “Выбираю преобразование API-ответов внутри сервиса, чтобы компоненты получали готовые модели GeoLocation и Weather и не зависели от структуры Open-Meteo. Температуру храню в Celsius, поскольку это соответствует полю tempC из ТЗ и позволяет преобразовывать температуру в Fahrenheit только при отображении, без повторного запроса к API.”
- **Concepts explained:** Difference between provider response types (DTOs) and application models.
- **TODO:** Define weather response and app model types, implement the API functions, then verify the build.

## Session 6 — 2026-12-09

- **Did:** Added `WeatherResponse` and `Weather` types, plus `fetchLocation` and `fetchWeather` in the Open-Meteo API service. The service returns app models, requests Celsius, and throws readable errors for unsuccessful HTTP responses or missing locations.
- **Options considered:** Map raw provider responses in the calling code or inside the service; considered where API details, response mapping, and HTTP errors should be handled. Read the Open-Meteo Geocoding and Forecast API documentation.
- **Decision & justification:** “Выбираю преобразование API-ответов внутри сервиса, чтобы компоненты получали готовые модели GeoLocation и Weather и не зависели от структуры Open-Meteo. Температуру храню в Celsius, поскольку это соответствует полю tempC из ТЗ и позволяет преобразовывать температуру в Fahrenheit только при отображении, без повторного запроса к API.”
- **Concepts explained:** Provider response types (DTOs) describe the external API shape; application models give the rest of the app a stable shape.
- **TODO:** Integrate these functions through `useEffect` and add loading/error UI. The collection state tool, effect cleanup approach, custom-hook boundary, testing strategy, and Error Boundary design remain unresolved because those decision points were not reached in this session. `pnpm build`, `pnpm lint`, and `pnpm format` passed.

## 2026-12-10 — API commit boundary

- **Did:** Separated API types from saved-location types for the planned API commit and made `fetchLocation` explicitly map the Open-Meteo response into `GeoLocation`.
- **Options considered:** Include all `weather.ts` changes in the API commit or split out `Status`/`SavedLocation`; return the Geocoding DTO directly or explicitly map it to the application model.
- **Decision & justification:** “В API-коммит включаю только сервис и связанные с ним типы, чтобы сохранить атомарность коммита и отделить работу с API от управления сохранёнными городами. В fetchLocation явно преобразую ответ Open-Meteo в GeoLocation, чтобы модель приложения не зависела от структуры внешнего API и реализация соответствовала решению в CHANGELOG.”
- **Concepts explained:** An API DTO and a domain model may share fields but represent different boundaries; an explicit projection prevents provider-specific fields leaking into the app.
- **TODO:** Verify the API changes, then stage only API-related hunks; do not stage or commit the other feature changes yet.

## 2026-12-09 — useEffect request cleanup decision

- **Did:** Chose the cleanup approach for search requests.
- **Options considered:** Cancel an in-flight request with `AbortController` or ignore its result after a newer search or unmount; compare network work and stale state updates. Read `docs/hooks.md` → Basic Hooks (`useEffect`).
- **Decision & justification:** “Выбираю AbortController, потому что при новом поиске или размонтировании компонента предыдущий запрос больше не нужен. Его отмена позволяет избежать лишних сетевых запросов и обновления состояния устаревшими данными.”
- **Concepts explained:** `AbortController` lets the effect cleanup cancel the request associated with that effect.
- **TODO:** Plan where query, loading, result, and error state belong and how the result reaches `WeatherCard` before implementing the effect.

## 2026-12-09 — Search weather state ownership

- **Did:** Chose to encapsulate search request state and effects in a `useWeather` custom hook.
- **Options considered:** Keep request state/effect in `App` and pass props to `WeatherCard`, or use a hook to encapsulate request state and effect; considered reuse and independent testability. Read `docs/hooks.md` → Basic Hooks (`useEffect`) and Custom Hooks.
- **Decision & justification:** “Выбираю отдельный хук useWeather, внутри которого useEffect будет последовательно вызывать fetchLocation для получения координат и fetchWeather для получения погоды. Состояния result, loading и error будут храниться внутри хука, а App будет передавать их в WeatherCard через props. Такой подход позволяет отделить логику запросов от UI, сохранить App компактным, переиспользовать хук при необходимости и тестировать его независимо от компонентов.”
- **Concepts explained:** A custom hook can encapsulate stateful logic and effects for use by a component.
- **TODO:** Decide whether to retain or clear the previous weather while a new search is loading before implementing the hook and UI.

## 2026-12-09 — Search loading display decision

- **Did:** Chose the result display behavior while a new search is in progress.
- **Options considered:** Keep the previous weather visible during loading or clear it; consider whether it could be mistaken for the new result and what remains visible if the new request fails. Reviewed `docs/TASK.md` Feature 3 and `docs/hooks.md` → Basic Hooks (`useEffect`).
- **Decision & justification:** “Выбираю очищать карточку при новом поиске, чтобы пользователь не путал предыдущую погоду с результатом нового запроса. Во время загрузки будет отображаться индикатор загрузки, а при ошибке только сообщение об ошибке без устаревших данных.”
- **Concepts explained:** Loading, success, and error are distinct request states; stale data should not be presented as the outcome of the new search.
- **TODO:** Implement the hook and pass its state to `WeatherCard`.

## 2026-12-09 — Search weather hook integration

- **Did:** Added `useWeather` to run geocoding followed by the weather request in `useEffect`, cancel superseded requests with `AbortController`, and expose result/loading/error state. Connected it to `App` and `WeatherCard`; the card converts the stored Celsius value for Fahrenheit display and shows loading or error feedback.
- **Options considered:** Keep request state/effect in `App` or extract it to `useWeather`; cancel prior requests or ignore stale results; retain or clear the previous result while loading. Read `docs/hooks.md` → Basic Hooks (`useEffect`) and Custom Hooks, and reviewed `docs/TASK.md` Feature 3.
- **Decision & justification:** “Выбираю отдельный хук useWeather, внутри которого useEffect будет последовательно вызывать fetchLocation для получения координат и fetchWeather для получения погоды. Состояния result, loading и error будут храниться внутри хука, а App будет передавать их в WeatherCard через props. Такой подход позволяет отделить логику запросов от UI, сохранить App компактным, переиспользовать хук при необходимости и тестировать его независимо от компонентов.” The student also chose `AbortController` to stop requests that are no longer needed and to clear old weather during a new search to avoid confusion.
- **Concepts explained:** The effect cleanup aborts its request; loading is derived for the current search so previous data is hidden immediately when a new query is submitted.
- **TODO:** Dedicated hook/API tests and the remaining collection-state, testing-strategy, and Error Boundary decisions were not reached in this session. `pnpm build`, `pnpm lint`, `pnpm format`, and the existing `pnpm test` suite passed.
