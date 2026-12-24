# Sweety

I built Sweety for a blood glucose tracking assignment using React, Express and PostgreSQL. After logging in, you can pick a date, add a reading in mg/dl, edit it or delete it. The reports update after each change.

## How the readings work

The four daily slots are morning (fasting), after breakfast, after lunch and after dinner. You can enter a whole number from 40 to 600 for each slot. The server checks for future dates using its local time, so I assumed the browser and server would be in the same time zone.

The four-reading limit comes from two rules in [create_readings.sql](database/create_readings.sql). PostgreSQL accepts only the four slots above and requires each combination of user, date and slot to be unique. Two people can both record an after-lunch reading on the same day.

I used these values to test the reports for 29 February 2024.

| Morning | After breakfast | After lunch | After dinner |
| ---: | ---: | ---: | ---: |
| 95 | 140 | 130 | 125 |

The daily report lists all four readings and shows a low of 95, a high of 140 and an average of 122.5 mg/dl. Month-to-date includes everything from the first of the month through the selected day. The monthly report covers the **previous** month, so selecting 1 March shows those four February readings in the monthly report.

## Running Sweety locally

I used Windows, Node.js 24.16.0 and PostgreSQL 18.7. The commands below are for PowerShell. Start PostgreSQL and make sure you can run `psql` from the terminal.

```powershell
git clone https://github.com/codemb-3004/Sweety-Blood-Glucose-Tracker.git
cd Sweety-Blood-Glucose-Tracker
```

### Database

For a fresh setup, connect as the PostgreSQL administrator from the project root.

```powershell
psql -U postgres -d postgres
```

Run these lines in `psql`. When `\password` prompts you, choose a password for the app's database account. You'll use it in the next step.

```sql
\set ON_ERROR_STOP on
CREATE DATABASE sweety;
CREATE ROLE sweety_app WITH LOGIN;
\password sweety_app
\c sweety
\i database/create_users.sql
\i database/create_readings.sql
\i database/permissions.sql
\i database/create_sessions.sql
\q
```

### Backend

From the project root, run the following. The copy command leaves an existing `.env` alone.

```powershell
cd backend
npm.cmd ci
if (-not (Test-Path .env)) { Copy-Item .env.example .env }
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
```

In `backend/.env`, set `DB_PASSWORD` to the password you chose for `sweety_app` and `SESSION_SECRET` to the random string printed by Node. Keep this file private.

```powershell
npm.cmd run dev
```

Open [the health check](http://localhost:3000/api/health) to see if Express can reach PostgreSQL.

### Frontend

Keep the backend running and open a second terminal in the project root.

```powershell
cd frontend
npm.cmd ci
npm.cmd run dev
```

Open [http://localhost:5173/](http://localhost:5173/) or use the address Vite prints. Vite forwards `/api` requests to Express on port 3000.

## Login and privacy

Passwords are hashed with bcrypt. Login and registration share a limit of 10 requests per IP address every 15 minutes. The counter resets when the server restarts.

The browser keeps an HTTP-only session cookie and PostgreSQL stores the session. When you edit a reading, Express uses both the reading ID and the user ID from the session in the update query. I tested this with two accounts. The second account got a 404 when it tried to edit the first account's reading.

## Tests

Run these from the project root.

```powershell
npm.cmd --prefix backend test
npm.cmd --prefix frontend run lint
npm.cmd --prefix frontend run build
```

The backend tests cover input validation, leap years, the change from December to January, rounding and empty reports. They run without PostgreSQL.
