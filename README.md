# Sweety - Blood Glucose Tracker

## Project Overview

Sweety is a web application that helps diabetes patients record their daily blood glucose readings and view reports.

## Features

- User registration and login
- Add, view, edit and delete glucose readings
- Maximum of four readings per day
- Daily, month-to-date and monthly reports
- Secure access to personal readings

## Technology Stack

- Frontend - React
- Backend - Node.js and Express.js
- Database - PostgreSQL
- Version Control - Git and GitHub

## Database Setup

1. Connect to PostgreSQL as the postgres user.
2. Create a database named `sweety`.
3. Create a login role named `sweety_app` and set its password.
4. Connect to the `sweety` database.
5. Execute the SQL files in the following order:
    - `database/create_users.sql`
    - `database/create_readings.sql`
    - `database/permissions.sql`
    - `database/create_sessions.sql`

The application uses a dedicated database role with limited permissions. Database credentials are kept private.

## Backend Setup

1. Navigate to the `backend` folder.
2. Install dependencies using `npm ci`.
3. Copy `.env.example` to `.env`.
4. Configure your database credentials in `.env`.
5. Generate a session secret and paste the output into `.env` as the value of `SESSION_SECRET`.`node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"`
6. Start the server using `npm run dev`.

The API runs on port 3000 by default.

Health check: `GET /api/health`

