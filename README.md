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

The application uses a dedicated database role with limited permissions. Database credentials are kept private.

