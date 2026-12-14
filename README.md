# Folio | Library Management

An Angular 22 library-management frontend built with Optimus UI, OpenNG Icons, Tailwind CSS, and a responsive light/dark theme.

## Run locally

Start the API at `https://localhost:7145`, trust its local HTTPS development certificate, then run:

```powershell
npm install
npm start
```

Open `http://localhost:4200`. The backend Development CORS policy allows Angular's default origin. For a different API environment, update `API_BASE_URL` in `src/app/core/services/api.service.ts` and allow the Angular origin in the API CORS configuration.

The first librarian must be provisioned outside the API. Signed-in librarians can create additional librarian accounts from the Readers workspace. Members can register from the sign-in screen; registration does not automatically sign them in.

## Workspaces

- Overview: collection metrics, recent circulation, and member-specific account activity.
- Book catalog: title, author, and genre filters with server pagination; librarians can add books.
- Catalog desk: librarian CRUD for books, authors, and categories.
- Circulation: librarian loan creation, status filtering, and returns.
- Readers: librarian member-name edits, reversible deactivation/restoration, and librarian registration.
- My account: member profile and personal loan history.

Angular role guards improve navigation but do not replace API authorization. JWTs are retained in browser `localStorage`; review the storage approach against the deployment threat model before production use.

Dates are sent as `YYYY-MM-DD` strings, paged list metadata is read from response headers, and `204` operations are not deserialized as JSON.

## Build

```powershell
npm run build
```
