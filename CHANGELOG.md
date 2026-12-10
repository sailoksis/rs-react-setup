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
