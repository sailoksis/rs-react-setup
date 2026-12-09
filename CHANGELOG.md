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
