# Folio Library Management

Folio is the Angular frontend for a library management system. It provides public catalog discovery, member account views, and librarian workspaces for managing the collection, members, and circulation. The application communicates with a separate HTTP API; it does not include or start the backend.

## Features

### Public experience

- View collection and availability metrics on the overview.
- Browse and search books by title, author, and category, sort results, and move through server-paginated results.
- Sign in or register a member account. New member registration returns to sign-in and does not create an authenticated session.

### Member experience

- View account details, membership status, and personal loan history.
- Review recent activity from the overview.
- Borrowing and returns are handled through the library; the frontend does not provide member self-checkout.

### Librarian workspaces

- Create, edit, and remove books, authors, and categories.
- Create loans, filter the loan register by status, and record returns.
- Edit member names, deactivate or restore member accounts, and register additional librarians.
- Review collection statistics and circulation activity.

## Technology

- Angular 22 with standalone, lazy-loaded feature components and TypeScript.
- RxJS and Angular `HttpClient` for asynchronous API integration.
- Optimus UI, OpenNG Icons, and Tailwind CSS for the interface.
- Signal-based local state and a persisted light/dark theme preference.
- Vitest through Angular's configured unit-test target.

## Application routes

| Route            | Access    | Purpose                               |
| ---------------- | --------- | ------------------------------------- |
| `/`              | Public    | Overview and role-specific activity   |
| `/catalog`       | Public    | Search and browse the book collection |
| `/sign-in`       | Public    | Member sign-in and registration       |
| `/catalog-admin` | Librarian | Manage books, authors, and categories |
| `/loans`         | Librarian | Manage circulation and returns        |
| `/members`       | Librarian | Manage members and librarian accounts |
| `/my-account`    | Member    | View profile and loan history         |

Feature routes are lazy-loaded. Client-side role guards control navigation; the backend must independently authenticate and authorize every protected operation.

## Requirements

- Node.js and npm compatible with the installed Angular CLI and project dependencies.
- Access to a running instance of the library API.
- For local development, a trusted certificate if the API uses the configured local HTTPS endpoint.

## Run locally

Install dependencies and start the Angular development server:

```powershell
npm install
npm start
```

Open `http://localhost:4200`. The development build targets `https://localhost:7145/api`; start the backend at that address, or change the development environment configuration before running the frontend. The backend's CORS policy must allow the frontend origin (`http://localhost:4200`). If the local API certificate is not trusted, configure/trust the backend development certificate before making requests.

The production environment currently targets `https://library-management-asp.runasp.net/api`. To use another API deployment, update `apiBaseUrl` in the relevant environment file:

- Development: `src/environments/environment.development.ts`
- Production: `src/environments/environment.ts`

The initial librarian account must be provisioned through the backend's supported administrative process. After a librarian signs in, additional librarian accounts can be registered from the Members workspace. Members can register themselves from the sign-in screen.

## Available commands

```powershell
npm start          # Start the development server
npm run build      # Create a production build
npm run watch      # Rebuild on changes using development configuration
npm test           # Run unit tests
```

Angular CLI serves the app at `http://localhost:4200` by default. Production build artifacts are written under `dist/`.

## API integration notes

- `ApiService` centralizes HTTP requests and reads the API base URL from the active environment configuration.
- Paginated list responses use the `X-Total-Count`, `X-Total-Pages`, and `X-Response-Time-Ms` response headers.
- Date-only loan values are submitted as `YYYY-MM-DD` strings.
- Empty `204 No Content` operations are handled as void responses.
- The authentication interceptor attaches the stored bearer token and clears the session after applicable `401 Unauthorized` responses.

## Security considerations

The frontend stores the JWT in browser `localStorage`. This is convenient for this client-side application, but tokens accessible to JavaScript are exposed to the impact of cross-site scripting. Review the token-storage and content-security approach against the deployment threat model before production use. Client-side route guards are a user-experience measure, not a security boundary; enforce permissions and validate input on the API.

## Project layout

```text
src/app/
	core/       Authentication, API access, guards, models, pipes, and theme
	features/   Overview, catalog, sign-in, member, and librarian screens
	shared/     Reusable UI components
src/environments/  Development and production API configuration
```
