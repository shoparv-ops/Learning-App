# Submission 7 – validation, error handling and tests

## Implementation

- `backend/validation.ts` contains reusable validation rules.
- `isValidConfidence` accepts only integer values from 1 to 5.
- `isNonEmptyText` rejects missing, non-string and whitespace-only required text.
- `isValidDate` checks both the YYYY-MM-DD format and that the calendar date exists.
- The POST route validates the request before accessing MariaDB. Invalid requests return HTTP 400 and do not execute an INSERT.
- The INSERT uses placeholders (`?`) and a values array (parameterised SQL).
- `EntryForm` displays the backend error with `role="alert"`.
- Zustand is updated only after POST succeeds and the refreshed GET request succeeds. If saving fails, the existing Zustand entries array is not changed.

## Unit tests

Run from the project root:

```bash
npm install
npm test
```

Expected result: 2 tests pass, 0 fail. The first test checks valid and invalid confidence values. The second checks valid and invalid required text and the POST validation result.

Record the actual terminal output and capture a screenshot showing both tests passing.

## Manual API checks

Start the backend with `npm run dev:backend`. Use the real authorised database configuration in the ignored `backend/.env` file.

Run these requests in PowerShell or a terminal. Replace the sample date only if necessary.

### Check 1 – missing topic

```bash
curl.exe -i -X POST http://localhost:3001/api/entries -H "Content-Type: application/json" -d "{\"topic\":\"\",\"date\":\"2026-11-25\",\"learned\":\"Test description\",\"confidence\":3,\"category\":\"Programming\"}"
```

Expected: HTTP 400 and `{"message":"Topic is required."}`. No database row is inserted.

### Check 2 – confidence outside the allowed range

```bash
curl.exe -i -X POST http://localhost:3001/api/entries -H "Content-Type: application/json" -d "{\"topic\":\"Invalid confidence test\",\"date\":\"2026-11-25\",\"learned\":\"Test description\",\"confidence\":6,\"category\":\"Programming\"}"
```

Expected: HTTP 400 and a confidence validation message. No database row is inserted.

### Check 3 – direct API request with missing category (bypasses React)

```bash
curl.exe -i -X POST http://localhost:3001/api/entries -H "Content-Type: application/json" -d "{\"topic\":\"Direct API test\",\"date\":\"2026-11-25\",\"learned\":\"Sent directly with curl, not through React\",\"confidence\":4}"
```

Expected: HTTP 400 and `{"message":"Category is required."}`. This request is sent directly to Express, without using the React form. No database row is inserted.

## Manual check results – complete after running

Do not mark a check as passed until you have run it and observed the response.

| Check | Expected result | Actual result | Status |
|---|---|---|---|
| Missing topic | HTTP 400; no INSERT | Not run yet – paste observed response | NOT RUN |
| Confidence = 6 | HTTP 400; no INSERT | Not run yet – paste observed response | NOT RUN |
| Direct API, missing category | HTTP 400; no INSERT; curl used without React | Not run yet – paste observed response | NOT RUN |

To verify that invalid requests did not write to MariaDB, compare the row count before and after the three invalid requests, or query the table for the unique test topics. Record the observed result here.

## Failed-save screenshot

1. Run the frontend and backend.
2. Open the Home page.
3. In browser Developer Tools → Network, temporarily block the POST request to `/api/entries` (or stop the backend).
4. Submit a form with otherwise valid values.
5. Confirm that the page displays `Save failed: ...`.
6. Confirm that the Entries list in Zustand has not gained a new entry.
7. Capture a screenshot showing the visible error message. Do not include credentials or `.env` contents.

## Security checks

- POST uses parameterised SQL with `?` placeholders and a separate values array.
- `.gitignore` must ignore `.env` and `.env.*`, while allowing `.env.example`.
- Never commit `backend/.env`, passwords, database credentials, access tokens or other secrets.
- Check the staged files before committing:

```bash
git status --short
git diff --cached --name-only
```

The private `backend/.env` file must not appear in either output as a staged file.

## Final verification

```bash
npm test
npm run build
git status --short
git add .
git diff --cached --name-only
git commit -m "Complete Submission 7 validation and tests"
git push
```

After pushing, open the GitHub repository in a browser and verify that the new files and commit are visible to the teacher.
