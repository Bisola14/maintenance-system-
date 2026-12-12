# Maintenance & Repair Management System

A full-stack service and warranty repair tracking prototype originally developed during the AIMlearning programme at Centria University of Applied Sciences (2024), refreshed in December 2026 as a portfolio project.

The application helps a repair workshop record incoming products, keep track of open repairs, and document completed work and costs.

## Features

- Repair intake with product, model, warranty, receipt, fault and customer details.
- Persistent repair records in SQLite through a REST API.
- Dashboard with total, open and completed counts.
- Search by repair ID, product, model, fault or customer name; filter by status.
- Complete an existing repair with an execution date, procedures and itemized service, parts and labour costs. The server calculates the total in CAD.
- Input validation, duplicate-completion protection, loading/error states and a print-friendly repair list.
- Automated validation and API integration tests.

## Architecture

```mermaid
flowchart LR
    A[React dashboard] -->|HTTP JSON| B[Express REST API]
    B --> C[Validation and repair routes]
    C -->|Parameterized SQL| D[(SQLite)]
```

| Layer | Technology |
| --- | --- |
| Frontend | React, JavaScript, CSS |
| Backend | Node.js, Express |
| Database | SQLite, sqlite3 |
| Testing | Node.js Test Runner, React Testing Library |

## Run locally

Prerequisites: Node.js 22 LTS, npm and two terminal windows.

```bash
git clone https://github.com/Bisola14/maintenance-system-.git
cd maintenance-system-
cd backend
npm ci
npm start
```

In another terminal, from the repository root:

```bash
cd frontend
npm ci
npm start
```

Open http://localhost:3000. The API defaults to http://localhost:5000 and `/health` reports readiness. Create a fictional repair, refresh the page to see persistence, select **Complete**, enter procedures and costs, then filter by **Completed**.

The frontend uses `REACT_APP_API_URL` (see `frontend/.env.example`). Backend environment variables: `PORT`, `HOST`, `CORS_ORIGINS` (comma-separated allowed frontend origins) and `DB_PATH`. Set them in the shell if needed. The default database is `backend/db/maintenance.sqlite`, created at startup. The earlier tracked `database.sqlite` is not used by default; back it up before explicitly selecting it with `DB_PATH`.

## API

| Method | Path | Purpose |
| --- | --- | --- |
| GET | /health | Check API/database readiness |
| GET | /api/repairs | List repairs |
| POST | /api/repairs | Create a repair (also available at /api/repairs/add) |
| PATCH | /api/repairs/:id/complete | Complete an open repair |

New repair example (fictional data):

```json
{
  "product": "Bicycle",
  "model": "City",
  "faultDescription": "Brake noise",
  "customer": {"name": "Demo User", "phone": "555-0100", "email": "demo@example.com"},
  "serviceDate": "2026-12-12",
  "warrantyValid": true
}
```

Completion example:

```json
{
  "executionDate": "2026-12-13",
  "performedProcedures": "Adjusted brakes",
  "serviceAmount": 10,
  "spareParts": 20,
  "work": 5
}
```

The resulting total is 35.00 CAD. Invalid input returns 400; a missing repair returns 404; an already completed repair returns 409.

## Tests

```bash
cd backend
npm test                   # validation and in-memory SQLite API integration
node --test test/validation.test.js  # dependency-free validation tests
cd ../frontend
CI=true npm test -- --watch=false
npm run build
```

## Repository notes and limitations

- Active app: `frontend/` and `backend/`. The nested `maintenance-system/` package is an earlier setup retained for history.
- This is a local portfolio prototype, not production-ready: there is no user authentication or access control. Use fictional data only and do not expose the API publicly with real customer information. A production deployment would need authentication, authorization, backups and privacy safeguards.
- On Render (detected via its `RENDER=true` environment variable), the backend binds to `0.0.0.0` on the assigned `PORT`. The hosted API is a read-only portfolio demo: `/` describes the service, `/health` reports readiness and `/api/repairs` returns fictional sample records only. It never opens the SQLite database, and create/complete requests are disabled. The full workflow remains available locally. Hosting the React frontend is a separate deployment.

## Author

Arafat Bisola Adigun — [GitHub](https://github.com/Bisola14) · [LinkedIn](https://www.linkedin.com/in/arafat-adigun-1a5900263)
