# Browser Extensions Manager UI

A responsive and accessible browser extensions manager built with React and TypeScript. This project is a solution to the [Browser extensions manager UI challenge on Frontend Mentor](https://www.frontendmentor.io/challenges/browser-extension-manager-ui-yNZnOfsMAp).

## Screenshot

![Browser Extensions Manager UI](./screenshot.png)

## Links

- [Live site](https://yehudahason.github.io/Browser-extensions-manager-ui/)
- [Frontend Mentor challenge](https://www.frontendmentor.io/challenges/browser-extension-manager-ui-yNZnOfsMAp)

## Features

- View a list of browser extensions.
- Filter extensions by all, active, or inactive status.
- Activate, deactivate, and remove extensions.
- Switch between light and dark themes.
- Responsive layouts for mobile, tablet, and desktop.
- Keyboard navigation and screen-reader support.
- Accessible loading, error, and empty-list states.

The application uses local JSON data to simulate extension management; it does not modify actual browser extensions.

## Built with

- React 19
- TypeScript
- Vite
- React Router
- CSS Flexbox, Grid, custom properties, and media queries
- ESLint
- Node.js test runner, Playwright, and axe-core
- GitHub Pages

## What I learned

- Organizing a React application into reusable components, custom hooks, typed models, and utility functions.
- Managing state immutably and deriving filtered lists from a single source of truth.
- Fetching and validating JSON data, handling loading and error states, and cancelling requests with `AbortController`.
- Using native HTML controls, accessible names, `aria-pressed`, and live status announcements to support assistive technology.
- Preserving keyboard focus when an item is removed or disappears from a filtered list.
- Supporting visible focus, sufficient color contrast, reduced motion, and forced-colors mode.
- Testing application logic and real browser interactions, including automated accessibility checks with axe-core.

## Project structure

```text
src/
├── components/    # Extension cards, filters, theme header, and footer
├── hooks/         # Extension data and state management
├── lib/           # Filtering, toggling, and removal utilities
├── pages/         # Main application page
├── types/         # TypeScript models
└── App.css        # Responsive layout, themes, and accessibility styles

public/
├── assets/        # Images and fonts
├── design/        # Original design references
└── data.json      # Extension data

tests/
├── extensions.test.mjs
└── browser/       # Interaction, responsive, and accessibility tests
```

## Getting started

Requires Node.js 24 and npm.

```bash
git clone https://github.com/yehudahason/Browser-extensions-manager-ui.git
cd Browser-extensions-manager-ui
npm ci
npm run dev
```

## Testing

```bash
npm test
npm run lint
npm run build
```

Install Chromium for Playwright and run the browser tests:

```bash
npx playwright install chromium
npm run test:browser
```

The test suite covers filtering, extension activation and removal, keyboard navigation, focus management, responsive layouts, forced colors, reduced motion, and automated WCAG A/AA accessibility checks in both themes.

## Deployment

```bash
npm run deploy
```

The production build is deployed to GitHub Pages.

## Author

Coded by **Yehuda Hason**.

- [GitHub](https://github.com/yehudahason)
- [Frontend Mentor](https://www.frontendmentor.io/profile/yehudahason)
