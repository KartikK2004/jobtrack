# JobTrack

A full-stack job application tracker. An admin posts job openings, and every user keeps a private tracker of the jobs they applied to, with a status pipeline, status history and notes.

## Features

- Register and login with JWT authentication
- Two roles: **ADMIN** (posts jobs, sees the admin console) and **USER** (browses jobs and tracks applications)
- Job list with search by title or company, and pagination
- Apply to a job (one application per job per user)
- Application status pipeline: Applied, Shortlisted, Interview, Offer, Rejected
- Status history for every application, plus notes
- Dashboard with status counts, a chart and recent applications
- Admin console with user list and system-wide statistics

## Tech stack

| Layer    | Technology                                                               |
| -------- | ------------------------------------------------------------------------ |
| Backend  | Java 17, Spring Boot 3.3.5, Spring Security, JWT (jjwt), Spring Data JPA |
| Database | MySQL                                                                    |
| Frontend | React (Vite), React Router, Axios, Bootstrap                             |

## Project structure

```
jobtrack/
├── src/            Spring Boot backend
├── pom.xml
└── frontend/       React frontend
```

## Getting started

### Requirements

- Java 17
- Maven
- MySQL
- Node.js and npm

### 1. Backend

1. Copy the example settings file and fill in your own values:

   ```
   src/main/resources/application.properties.example
   ```

   Save the copy as `src/main/resources/application.properties` and set your MySQL password, a JWT secret of at least 32 characters, and an admin password. This file is ignored by git, so your secrets stay on your computer.

2. Start the backend:

   ```
   mvn spring-boot:run
   ```

   The API runs on `http://localhost:8080`. The `jobtrack` database is created automatically, and an admin account (`admin@jobtrack.com`) is created on first run using the password from your settings file. A few sample jobs are added when the jobs table is empty.

### 2. Frontend

```
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173`.

## API overview

| Method     | Endpoint                                | Access    | Description                 |
| ---------- | --------------------------------------- | --------- | --------------------------- |
| POST       | `/api/auth/register`                    | Public    | Create an account           |
| POST       | `/api/auth/login`                       | Public    | Login, returns a JWT        |
| GET        | `/api/jobs?q=&page=&size=`              | Logged in | Search jobs with pagination |
| GET        | `/api/jobs/{id}`                        | Logged in | Get one job                 |
| POST       | `/api/jobs`                             | Admin     | Add a job                   |
| POST       | `/api/applications`                     | Logged in | Apply to a job              |
| GET        | `/api/applications?status=&page=&size=` | Logged in | List my applications        |
| PUT        | `/api/applications/{id}/status`         | Logged in | Change status               |
| GET        | `/api/applications/{id}/history`        | Logged in | Status history              |
| GET / POST | `/api/applications/{id}/notes`          | Logged in | List or add notes           |
| GET        | `/api/applications/stats`               | Logged in | My status counts            |
| GET        | `/api/admin/users`                      | Admin     | List users                  |
| GET        | `/api/admin/stats`                      | Admin     | System-wide statistics      |

## Notes

- The jobs added by the seeder are sample data, not real openings.
- JobTrack does not submit applications to companies. You apply on the company's site, then record it here and keep the status up to date.

## Author

Kartik Kadam - [GitHub](https://github.com/KartikK2004)
