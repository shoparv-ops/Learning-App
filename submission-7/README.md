# Learning App – Submission 7 and Flip 8

## Project Overview

Learning App is a React and TypeScript application for recording and reviewing learning entries.

The application uses:
- React and Vite for the frontend.
- Express and Node.js for the backend API.
- MariaDB for persistent data storage.
- Zustand for frontend state management.
- TypeScript for type safety.

The application is deployed as one Render Web Service. Render serves the production React frontend and the Express API. The MariaDB database is hosted on Filess.io.

**Production URL:** https://learning-app-w67l.onrender.com

**API health check:** https://learning-app-w67l.onrender.com/api/health

---

## 1. Submission 7 – Validation, Error Handling and Tests

### Implementation

- `backend/validation.ts` contains reusable validation rules.
- `isValidConfidence` accepts only integer values from 1 to 5.
- `isNonEmptyText` rejects missing, non-string and whitespace-only required text.
- `isValidDate` checks both the YYYY-MM-DD format and that the calendar date exists.
- The POST route validates the request before accessing MariaDB.
- Invalid requests return HTTP 400 and do not execute an INSERT.
- The INSERT uses placeholders (`?`) and a separate values array (parameterised SQL).
- `EntryForm` displays the backend error with `role="alert"`.
- Zustand is updated only after POST succeeds and the refreshed GET request succeeds.
- If saving fails, the existing Zustand entries array is not changed.

### Unit tests

Run from the project root:

```bash
npm install
npm test
```

Expected result: 2 tests pass, 0 fail.

The tests check:
1. Valid and invalid confidence values.
2. Valid and invalid required text and the POST validation result.

### Production build

Run:

```bash
npm run build
```

The command runs TypeScript project checks and creates the production frontend build using Vite.

The generated frontend files are placed in the `dist` directory.

---

## 2. Development Server vs Production Build

### Development server

During development, the application uses Vite's development server and the Express backend separately.

Start both with:

```bash
npm run dev
```

The development frontend normally runs at:

`http://localhost:5173`

The backend runs at:

`http://localhost:3001`

Vite proxies API requests from `/api` to the local Express backend.

### Production build

A production build is created with:

```bash
npm run build
```

Unlike the development server, the production build creates optimized static frontend files.

In production, Express serves the generated React files from `dist` and handles API requests under `/api`.

This allows the frontend and backend to run through one Render Web Service.

The production application does not need a separate Vite development server.

---

## 3. Environment Variables

The backend uses environment variables for database configuration.

Create a local `backend/.env` file for development.

Example:

```env
DB_HOST=localhost
DB_PORT=3306
DB_USER=your_database_user
DB_PASSWORD=your_database_password
DB_NAME=your_database_name
PORT=3001
```

Do not commit the real `.env` file or database credentials to GitHub.

### Frontend environment variable

The frontend uses:

```env
VITE_API_URL=/api
```

This value is used during the Vite production build.

### Production environment

The Render Web Service uses the following environment variables:

| Variable | Description |
|---|---|
| `DB_HOST` | Filess.io database hostname |
| `DB_PORT` | Filess.io database port |
| `DB_USER` | Database username |
| `DB_PASSWORD` | Database password |
| `DB_NAME` | Database name |
| `NODE_ENV` | Production environment |
| `VITE_API_URL` | `/api` |

Render provides the production `PORT` environment variable automatically.

Environment variables are configured in the Render Dashboard under the Web Service's Environment settings.

---

## 4. Database Configuration

The application uses MariaDB hosted on Filess.io.

The database table is:

`learning_entries`

The table contains learning entry information such as:

- ID
- Topic
- Entry date
- What was learned
- Confidence
- Category

The database schema is available in:

`database/schema.sql`

The backend connects to MariaDB using the `mysql2` package.

The connection pool is configured in:

`backend/db.ts`

---

## 5. Architecture

The application has three main parts:

### Frontend

- React
- TypeScript
- Vite
- Zustand
- React Router

The frontend provides the user interface for creating and viewing learning entries.

### Backend

- Node.js
- Express
- TypeScript
- mysql2

The backend provides the REST API, validates incoming requests and communicates with MariaDB.

### Database

- MariaDB
- Hosted on Filess.io

The database stores learning entries persistently.

### Production request flow

1. The browser requests the React application from Render.
2. Express serves the production frontend from `dist`.
3. The frontend sends API requests to `/api/entries`.
4. Express validates requests and communicates with MariaDB.
5. The backend returns the results to the frontend.
6. Zustand updates the frontend state after successful requests.

---

## 6. Deployment

### Render deployment

The application is deployed as one Render Web Service.

Configuration:

| Setting | Value |
|---|---|
| Repository | `shoparv-ops/Learning-App` |
| Branch | `submission-7` |
| Root Directory | `submission-7` |
| Build Command | `npm ci && npm run build` |
| Start Command | `npm run start:backend` |

Render builds the React frontend and starts the Express backend.

Express serves both the frontend and the API from the same service.

### Filess.io deployment

MariaDB is hosted separately on Filess.io.

The database connection details are configured through Render environment variables.

Database credentials are not stored in the GitHub repository.

### Production URL

https://learning-app-w67l.onrender.com

### API health check

https://learning-app-w67l.onrender.com/api/health

---

## 7. Manual API Checks

Start the local backend with:

```bash
npm run dev:backend
```

Use the authorised database configuration in the ignored `backend/.env` file.

### Check 1 – Missing topic

```bash
curl.exe -i -X POST http://localhost:3001/api/entries -H "Content-Type: application/json" -d "{\"topic\":\"\",\"date\":\"2026-11-25\",\"learned\":\"Test description\",\"confidence\":3,\"category\":\"Programming\"}"
```

Expected: HTTP 400 and `{"message":"Topic is required."}`. No database row is inserted.

### Check 2 – Confidence outside the allowed range

```bash
curl.exe -i -X POST http://localhost:3001/api/entries -H "Content-Type: application/json" -d "{\"topic\":\"Invalid confidence test\",\"date\":\"2026-11-25\",\"learned\":\"Test description\",\"confidence\":6,\"category\":\"Programming\"}"
```

Expected: HTTP 400 and a confidence validation message. No database row is inserted.

### Check 3 – Direct API request with missing category

```bash
curl.exe -i -X POST http://localhost:3001/api/entries -H "Content-Type: application/json" -d "{\"topic\":\"Direct API test\",\"date\":\"2026-11-25\",\"learned\":\"Sent directly with curl, not through React\",\"confidence\":4}"
```

Expected: HTTP 400 and `{"message":"Category is required."}`. No database row is inserted.

### Manual check results

| Check | Expected result | Actual result | Status |
|---|---|---|---|
| Missing topic | HTTP 400; no INSERT | Not recorded | NOT RUN |
| Confidence = 6 | HTTP 400; no INSERT | Not recorded | NOT RUN |
| Direct API, missing category | HTTP 400; no INSERT | Not recorded | NOT RUN |

Do not mark a check as passed until the request has been executed and its response observed.

---

## 8. Failed-Save Screenshot

To demonstrate error handling:

1. Run the frontend and backend.
2. Open the Home page.
3. In browser Developer Tools → Network, temporarily block the POST request to `/api/entries`, or stop the backend.
4. Submit a form with otherwise valid values.
5. Confirm that the page displays `Save failed: ...`.
6. Confirm that the Entries list in Zustand has not gained a new entry.
7. Capture a screenshot showing the visible error message.

Do not include credentials or `.env` contents in the screenshot.

---

## 9. Security

- POST uses parameterised SQL with `?` placeholders and a separate values array.
- `.gitignore` must ignore `.env` and `.env.*`, while allowing `.env.example`.
- Never commit `backend/.env`, passwords, database credentials, access tokens or other secrets.
- Production credentials are configured in Render Environment settings.
- Database validation takes place before an INSERT is executed.

Before committing, check:

```bash
git status --short
git diff --cached --name-only
```

The private `backend/.env` file must not appear as a staged file.

---

## 10. Final Verification

Run the following commands from the project root:

```bash
npm test
npm run build
git status --short
```

After updating the README and completing the required checks, commit and push the changes:

```bash
git add README.md
git diff --cached --name-only
git commit -m "Document production build and deployment"
git push origin submission-7
```

Finally, open the GitHub repository and verify that the new commit and README are visible.

---

## 11. Production Verification

The production application is available at:

https://learning-app-w67l.onrender.com

The Render deployment log confirmed:

- Production Vite build completed successfully.
- All five database environment variables were available to the backend.
- Express started successfully using the Render-provided port.
- Render reported that the service was live.

The production frontend loaded successfully and creating a learning entry was tested.

Further verification should include refreshing the browser and confirming that the saved entry remains visible.