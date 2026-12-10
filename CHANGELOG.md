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

## 2026-12-09 — Saved collection state tool

- **Did:** Chose the state tool for the saved-locations collection and each item's fetch lifecycle.
- **Options considered:** Use `useState` with pure array update functions or `useReducer` with explicit collection actions; compare consistency for add/remove/refetch, clarity of per-item status transitions, and isolated testability. Read `docs/hooks.md` → Basic Hooks (`useState`) and Advanced Hooks (`useReducer`), plus `docs/TASK.md` Feature 4.
- **Decision & justification:** “useReducer, чтобы собрать логику добавления, удаления и обновления сохранённых городов в одном месте. Это позволит проще управлять статусами каждого города и тестировать переходы между idle, loading, success и error отдельно от React-компонентов.”
- **Concepts explained:** A reducer centralizes pure state transitions that can be unit-tested independently of rendering.
- **TODO:** Decide duplicate-save behavior before implementing the saved-locations actions.

## 2026-12-09 — Saved collection hook boundary

- **Did:** Chose to expose saved-collection behavior through a `useSavedLocations` custom hook.
- **Options considered:** Keep `useReducer` in `App` and pass state/callbacks through props, or encapsulate collection behavior in a hook; consider reuse, isolated testing, and the planned persistence work. Read `docs/hooks.md` → Advanced Hooks (`useReducer`) and Custom Hooks.
- **Decision & justification:** “Выбираю отдельный хук useSavedLocations, чтобы объединить управление коллекцией, добавление, удаление, обновление погоды и дальнейшую работу с LocalStorage. Это позволит сохранить App компактным и тестировать логику коллекции отдельно от UI.”
- **Concepts explained:** A custom hook can expose stateful collection behavior without coupling it to a particular UI component.
- **TODO:** Implement the hook and connect add/remove behavior to the components.

## 2026-12-09 — Per-location refetch effect boundary

- **Did:** Chose where each saved location's refetch effect will live.
- **Options considered:** Observe all loading entries in `useSavedLocations` or give each saved-location row its own effect; compare cancellation on removal, repeated requests when neighboring entries change, and reducer status updates. Read `docs/hooks.md` → Basic Hooks (`useEffect`).
- **Decision & justification:** “Размещаю useEffect в SavedLocationRow, чтобы каждая локация независимо обновляла погоду и отменяла свой запрос через AbortController при удалении. При корректных зависимостях эффекта обновление соседних городов не будет запускать лишние запросы, а изменения статусов продолжат обрабатываться через общий reducer.”
- **Concepts explained:** A component-local effect can scope an `AbortController` to one saved row's lifetime.
- **TODO:** Decide whether cached weather stays visible while a saved location is refetching, then implement the row effect.

## 2026-12-09 — Cached weather during refetch

- **Did:** Chose to retain cached weather while a saved location is refreshing.
- **Options considered:** Keep the cached value visible with a loading status, or clear it until the request finishes; compare cache usefulness, risk of confusing it with fresh data, and the result shown after an error.
- **Decision & justification:** “Оставляю предыдущую погоду видимой во время refetch, поскольку обновляется тот же город. Статус загрузки и время последнего успешного обновления (fetchedAt) помогут отличить кэшированные данные от новых, а при ошибке пользователь не потеряет ранее полученную информацию.”
- **Concepts explained:** A cache can remain useful during a refresh if its freshness and request status are visible.
- **TODO:** Implement per-row refetch with `useEffect`, preserving the cached weather on loading and error.

## 2026-12-09 — LocalStorage initialization strategy

- **Did:** Chose to read the saved collection in the `useState` lazy initializer and stated that later updates will be persisted through `useEffect`.
- **Options considered:** Read storage during state initialization or load it after mount in `useEffect`; compare immediate availability of saved cities and the risk of writing an empty initial list before hydration. Read `docs/hooks.md` → Basic Hooks (`useState`, `useEffect`) and Custom Hooks.
- **Decision & justification:** “Читаю данные из localStorage при инициализации состояния, чтобы сохранённые города были доступны сразу и не возникало риска перезаписать их пустым массивом до загрузки. Последующие изменения сохраняю через useEffect.”
- **Concepts explained:** A lazy state initializer runs during initial state creation; an effect can synchronize later state changes with browser storage.
- **TODO:** Decide how malformed or unavailable stored data should be surfaced before implementing the hook.

## 2026-12-09 — LocalStorage read error behavior

- **Did:** Chose how to handle malformed or unavailable LocalStorage data.
- **Options considered:** Show an error and use an in-memory fallback without automatically overwriting storage, clear invalid storage and notify the user, or stop initialization with an explicit error. Compared data preservation and continued app use.
- **Decision & justification:** “При ошибке чтения localStorage показываю сообщение об ошибке и использую временный пустой список без автоматической перезаписи хранилища. Это позволит продолжить работу приложения и избежать потери ранее сохранённых данных.”
- **Concepts explained:** A fallback is not silent when its error state is surfaced and the stored value is preserved.
- **TODO:** Choose how the generic `useLocalStorage` hook composes with the saved-locations reducer before implementation.

## 2026-12-09 — LocalStorage and reducer composition

- **Did:** Chose for `useLocalStorage` to accept the reducer and own the reducer state plus persistence synchronization.
- **Options considered:** A generic value/setter hook with a second reducer state to synchronize, or a reducer-aware persistence hook; compare a single source of truth, independent reducer testing, and reuse for other state. Read `docs/hooks.md` → Advanced Hooks (`useReducer`) and Custom Hooks, plus `docs/TASK.md` Feature 5.
- **Decision & justification:** “Выбираю интеграцию reducer внутри useLocalStorage, чтобы иметь единый источник истины и избежать синхронизации двух состояний. Reducer останется чистой функцией, которую можно тестировать отдельно, а хук будет отвечать за восстановление и сохранение данных.”
- **Concepts explained:** A persistence hook can wrap reducer state while preserving the reducer as a pure function.
- **TODO:** Implement the generic hook, validate stored data, and surface read/write errors without overwriting invalid stored data automatically.

## 2026-12-09 — LocalStorage persistence implementation

- **Did:** Added reducer-aware `useLocalStorage`; `useSavedLocations` now restores validated records during state initialization and persists reducer updates in an effect. Invalid/unavailable storage is surfaced in the saved-locations UI, and the original stored value is not overwritten automatically.
- **Options considered:** A generic value/setter hook with separately synchronized reducer state or a reducer-aware persistence hook; lazy initialization or effect hydration; preserve and report invalid storage, clear it with notice, or stop initialization. Compared single-source-of-truth, initial availability, data preservation, and testability.
- **Decision & justification:** “Выбираю интеграцию reducer внутри useLocalStorage, чтобы иметь единый источник истины и избежать синхронизации двух состояний. Reducer останется чистой функцией, которую можно тестировать отдельно, а хук будет отвечать за восстановление и сохранение данных.” On storage read failure, the student chose a visible error and temporary empty list without automatic overwrite.
- **Concepts explained:** TypeScript types do not validate parsed JSON at runtime; the hook validates stored `SavedLocation` data before using it. Persistence failure is surfaced while reducer state remains usable in memory.
- **TODO:** Add focused tests and make the testing-strategy decision; Error Boundary design remains unresolved and was not reached. `pnpm build`, `pnpm lint`, `pnpm format`, and the existing `pnpm test` passed.

## 2026-12-09 — Saved-location refetch

- **Did:** Added a `SavedLocationRow` effect that fetches each saved city's weather independently, aborts on removal, and dispatches success/error transitions through the reducer. The row retains cached weather and shows its last-updated time during refresh. Also checks the search request's abort signal before committing a successful response.
- **Options considered:** Place the per-location effect in `useSavedLocations` or in each row; keep cached weather during refetch or clear it. Compared cancellation scope, duplicate requests, and the usefulness of cached values after errors.
- **Decision & justification:** “Размещаю useEffect в SavedLocationRow, чтобы каждая локация независимо обновляла погоду и отменяла свой запрос через AbortController при удалении. При корректных зависимостях эффекта обновление соседних городов не будет запускать лишние запросы, а изменения статусов продолжат обрабатываться через общий reducer.” The student also chose to retain cached weather and show its last successful update time.
- **Concepts explained:** Check `signal.aborted` after asynchronous work and before updating state, since cancellation can happen while a request is in flight.
- **TODO:** Persist the reducer collection with `useLocalStorage`; add reducer, hook, and component tests after choosing the testing strategy. `pnpm build`, `pnpm lint`, `pnpm format`, and the existing `pnpm test` passed.

## 2026-12-09 — LocalStorage log clarification

- **Did:** Clarified the earlier initialization note: the final implementation uses the lazy initializer of the reducer-aware `useLocalStorage` hook, not a separate `useState` value.
- **Options considered:** The earlier `useState` wording records the initial plan; the later reducer-aware composition decision determined the implemented state owner.
- **Decision & justification:** The implementation follows the later choice of one reducer state source wrapped by `useLocalStorage`.
- **Concepts explained:** The lazy initializer is available with `useReducer` as well as `useState`.
- **TODO:** Confirm whether a normal user-initiated list action should enable persistence after a storage read error.

## 2026-12-09 — Saved locations add/remove

- **Did:** Connected `useSavedLocations` and the reducer to `App`; saving the current result stores its location, selected units, and Celsius weather. The list displays saved entries and per-item status/weather, and supports removal. Saving an existing location updates it using the same ID.
- **Options considered:** Keep collection state in `App` or encapsulate it in `useSavedLocations`; for duplicate saves, ignore, update, or allow another record. Evaluated reuse, testability, and stable location IDs.
- **Decision & justification:** “Выбираю отдельный хук useSavedLocations, чтобы объединить управление коллекцией, добавление, удаление, обновление погоды и дальнейшую работу с LocalStorage. Это позволит сохранить App компактным и тестировать логику коллекции отдельно от UI.” Repeated saves update the existing item and keep its ID.
- **Concepts explained:** `useReducer` centralizes collection transitions; the UI calls hook actions rather than modifying the collection directly.
- **TODO:** Implement per-location refetch through `useEffect`. The collection reducer, persistence, and hook still need focused tests; the testing-strategy decision was not reached. `pnpm build`, `pnpm lint`, and the existing `pnpm test` passed; `pnpm format` passed after formatting the component.

## 2026-12-09 — Duplicate saved locations

- **Did:** Chose how saving a city that is already in the collection will behave.
- **Options considered:** Ignore the repeat, update the existing entry, or allow multiple entries for one city; compare duplicate IDs with per-location units and weather. Reviewed `docs/TASK.md` Feature 4.
- **Decision & justification:** “При повторном сохранении города обновляю существующую запись, сохраняя её id. Это позволит избежать дубликатов и хранить актуальную погоду и выбранные пользователем единицы измерения.”
- **Concepts explained:** The geocoding ID can identify the saved place so repeated searches can update its existing record.
- **TODO:** Add the fixed `SavedLocation` model and pure reducer transitions.

## 2026-12-09 — Saved-location model and reducer

- **Did:** Added the task's `Status` and `SavedLocation` types and a pure reducer for saving/updating a city, removing it, and setting per-city refetch states.
- **Options considered:** `useState` with pure update helpers or `useReducer` with explicit actions; duplicate saves could be ignored, update an existing item, or create another item. Compared collection consistency, per-item status transitions, and how the behavior matches stable IDs and per-location units.
- **Decision & justification:** “useReducer, чтобы собрать логику добавления, удаления и обновления сохранённых городов в одном месте. Это позволит проще управлять статусами каждого города и тестировать переходы между idle, loading, success и error отдельно от React-компонентов.” For duplicate saves: “При повторном сохранении города обновляю существующую запись, сохраняя её id. Это позволит избежать дубликатов и хранить актуальную погоду и выбранные пользователем единицы измерения.”
- **Concepts explained:** The reducer is a pure function; each action describes a state transition, and reducer logic can be tested independently of rendering.
- **TODO:** Connect reducer state to the search result and saved-locations UI, then implement per-item refetch effects. `pnpm build`, `pnpm lint`, and `pnpm format` passed.

## 2026-12-09 — Explicit LocalStorage recovery

- **Did:** Chose whether a normal collection action may resume writes after a storage read error.
- **Options considered:** Let a user action enable writes, or keep actions in memory until a separate explicit recovery action confirms replacing stored data. Compared accidental data loss with the user's ability to preserve changes across reloads.
- **Decision & justification:** “После ошибки чтения localStorage обычные действия изменяют состояние только в памяти. Запись в хранилище разрешается после явного подтверждения пользователем замены повреждённых данных. Это предотвращает случайную потерю ранее сохранённой информации.”
- **Concepts explained:** Persistence permission can remain separate from reducer updates; an explicit recovery action can authorize replacing stored data.
- **TODO:** Keep `shouldPersist` disabled after ordinary actions when initialization failed, and expose an explicit replace/recovery control.

## 2026-12-09 — Explicit LocalStorage recovery implemented

- **Did:** Fixed the persistence permission so ordinary reducer actions preserve the existing `shouldPersist` value. After a read/write error, collection edits stay in memory; a separate “Replace stored data with current list” action explicitly enables persistence.
- **Options considered:** Allow ordinary actions to resume writes or require a distinct recovery action that confirms replacement.
- **Decision & justification:** “После ошибки чтения localStorage обычные действия изменяют состояние только в памяти. Запись в хранилище разрешается после явного подтверждения пользователем замены повреждённых данных. Это предотвращает случайную потерю ранее сохранённой информации.”
- **Concepts explained:** The reducer update and permission to persist are separate transitions.
- **TODO:** Implement the selected Error Boundary. Build, lint, formatting, and the existing test suite pass; dedicated regression tests remain pending the testing-strategy decision.

## 2026-12-10 — Saved features commit boundary

- **Did:** Grouped saved-locations management and LocalStorage persistence in one logical commit.
- **Options considered:** Separate Feature 4 and Feature 5 into separate commits or combine them; considered that `useSavedLocations` directly depends on `useLocalStorage` and `savedLocationsReducer`, and whether a separate commit would require an artificial intermediate implementation.
- **Decision & justification:** “Объединить Feature 4 и Feature 5 в один логический коммит, поскольку useSavedLocations напрямую зависит от useLocalStorage и savedLocationsReducer. Не хочу создавать искусственную промежуточную реализацию ради разделения коммитов.”
- **Concepts explained:** A logical commit can group tightly coupled changes when separating them would leave an incomplete intermediate state.
- **TODO:** Verify the staged feature scope; do not commit or push until requested.

## 2026-12-09 — Error Boundary design

- **Did:** Chose the Error Boundary scope, recovery behavior, error detail visibility, and test-trigger placement.
- **Options considered:** Wrap the whole dashboard or only results/saved locations; offer Retry/reset or page reload; show only a friendly message or technical details in the fallback. Considered which UI should remain available and what users need to recover. Read `docs/README.md` → Error Boundary.
- **Decision & justification:** “Оборачиваю результаты поиска и сохранённые города в Error Boundary, чтобы заголовок и форма поиска оставались доступными при ошибке рендера. Выбираю Retry для восстановления без перезагрузки страницы. Пользователю показываю понятное сообщение, технические детали логирую в консоль. Тестовую кнопку размещаю внутри защищённого поддерева.”
- **Concepts explained:** An Error Boundary catches render errors in its descendants and can preserve unrelated UI outside its subtree.
- **TODO:** Implement the selected boundary and its test trigger.

## 2026-12-09 — Error Boundary implementation

- **Did:** Added a class Error Boundary around search results and saved locations, a friendly fallback with Retry, console logging, and an in-boundary test button that throws during render. Retry remounts the protected children.
- **Options considered:** Protect the full dashboard or only results/saved locations; offer Retry/reset or reload; show friendly-only or technical error details. Considered preserving the search form and keeping internal details out of the fallback. Read `docs/README.md` → Error Boundary.
- **Decision & justification:** “Оборачиваю результаты поиска и сохранённые города в Error Boundary, чтобы заголовок и форма поиска оставались доступными при ошибке рендера. Выбираю Retry для восстановления без перезагрузки страницы. Пользователю показываю понятное сообщение, технические детали логирую в консоль. Тестовую кнопку размещаю внутри защищённого поддерева.”
- **Concepts explained:** Event-handler errors do not reach Error Boundaries directly, so the test button changes state and causes a child to throw during rendering.
- **TODO:** Choose the test strategy and add focused tests for the reducer, persistence/recovery, request effects, and Error Boundary. `pnpm build`, `pnpm lint`, `pnpm format`, and the existing `pnpm test` passed.

## 2026-12-09 — Test strategy

- **Did:** Chose behavior-focused RTL tests with `userEvent`, direct reducer tests, hook tests, and Vitest `fetch` mocks.
- **Options considered:** Test user-visible flows and pure reducer transitions or focus more on hook/component state and callbacks; mock `fetch` with Vitest or intercept requests with MSW. Selected targets: reducer transitions, LocalStorage persistence/recovery, search loading/error, saved add/remove/refetch, and Error Boundary trigger/retry.
- **Decision & justification:** “Выбираю RTL и userEvent, поскольку они позволяют проверять реальное поведение интерфейса через действия пользователя, а не внутреннюю реализацию компонентов. Отдельные unit-тесты reducer и custom hooks проверяют логику управления состоянием и сохранения данных. Mock fetch средствами Vitest заменяет реальные сетевые запросы контролируемыми ответами, позволяя воспроизводить успешные сценарии, загрузку и ошибки API. Подмена fetch перед каждым тестом и запрет необработанных запросов обеспечивают независимость тестов от сети и предсказуемость результатов.”
- **Concepts explained:** Tests can assert user-observable behavior while pure reducer logic is tested directly; mocked fetch keeps test cases deterministic and offline.
- **TODO:** Add focused tests and check the coverage thresholds.

## 2026-12-09 — Feature tests and coverage

- **Did:** Added reducer transition tests, direct `useLocalStorage` tests for restoration/persistence/read recovery/write failure, and RTL `userEvent` scenarios for search, loading/error, units, save/remove/refetch, cache retention, invalid-storage recovery, and Error Boundary retry/logging. Every app test stubs `fetch`; unexpected requests reject by default.
- **Options considered:** Follow the selected user-visible RTL strategy plus pure reducer and hook tests; use Vitest `fetch` mocks rather than MSW.
- **Decision & justification:** “Выбираю RTL и userEvent, поскольку они позволяют проверять реальное поведение интерфейса через действия пользователя, а не внутреннюю реализацию компонентов. Отдельные unit-тесты reducer и custom hooks проверяют логику управления состоянием и сохранения данных. Mock fetch средствами Vitest заменяет реальные сетевые запросы контролируемыми ответами, позволяя воспроизводить успешные сценарии, загрузку и ошибки API.”
- **Concepts explained:** Tests interact through accessible controls and assert visible outcomes; pure reducer transitions are isolated from React, and the network is intercepted at the `fetch` boundary.
- **Verification:** All 18 tests passed. Coverage: statements 92.89%, branches 73.94%, functions 98.33%, lines 96.93%. All required coverage thresholds are met.
- **TODO:** Run final project checks, deploy the application, and create a Pull Request.

## 2026-12-09 — GitHub Pages deployment choice

- **Did:** Chose GitHub Pages with a GitHub Actions workflow for publishing this repository.
- **Options considered:** GitHub Pages, Netlify, Vercel, or an existing deployment; compare Vite support, repository integration, required accounts/services, and ease of maintaining the PR link. Reviewed `docs/TASK.md` → Technical Requirements, item 5.
- **Decision & justification:** “GitHub Pages, поскольку проект уже находится в GitHub, а стартовый репозиторий предусматривает деплой через GitHub Actions. Это позволит автоматизировать публикацию приложения, не подключать дополнительные сервисы и получить постоянную ссылку для Pull Request.”
- **Concepts explained:** Vite's production `base` must match the repository subpath used by GitHub Pages; Actions builds and publishes the generated `dist` artifact.
- **TODO:** Add the Pages build/deploy workflow and verify its production asset paths. GitHub Pages may still need to be enabled in repository settings, and publishing requires pushing the workflow.

## 2026-12-09 — GitHub Pages workflow

- **Did:** Configured the production Vite base as `/rs-react-setup/` and added a GitHub Actions workflow to build and publish `dist` to Pages when the working branch is pushed or manually dispatched. Verified the generated HTML references assets under the repository subpath.
- **Options considered:** GitHub Pages, Netlify, Vercel, or an existing deployment; selected the repository-integrated GitHub Actions path.
- **Decision & justification:** “GitHub Pages, поскольку проект уже находится в GitHub, а стартовый репозиторий предусматривает деплой через GitHub Actions. Это позволит автоматизировать публикацию приложения, не подключать дополнительные сервисы и получить постоянную ссылку для Pull Request.”
- **Concepts explained:** GitHub Pages serves project sites below a repository URL path, so the production bundle needs a matching Vite base.
- **TODO:** Push the workflow branch and enable GitHub Pages with “GitHub Actions” as the build source in repository settings; after the run succeeds, add the live URL to the PR. No deployment or PR exists yet.

## 2026-12-10 — Minimal cool-neutral dashboard styling

- **Did:** Created the global stylesheet and added a responsive, minimal cool-neutral visual style for the weather dashboard.
- **Options considered:** Warm neutral, cool neutral, or soft monochrome with a green accent; compared text and control contrast, calm card appearance, and support for error/loading states.
- **Decision & justification:** Declined by student — chose Cool neutral (белый/серо-синий/синий) but gave no reason.
- **Concepts explained:** Global CSS tokens can consistently define page, card, control, alert, and responsive styles.
- **TODO:** Review the layout visually and refine only the states or spacing that need adjustment.
