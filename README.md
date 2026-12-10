# JobTrack - Job Application Tracker (Backend)

REST API to track job applications: search jobs, apply, update status, keep notes and see a stats dashboard.

**Tech:** Java 17, Spring Boot 3, Spring Security (JWT), Spring Data JPA / Hibernate, MySQL, Maven

## Features
- Register / login with JWT authentication
- Role-based access (USER, ADMIN)
- Job search by title or company with pagination
- Apply to jobs and track status: APPLIED, SHORTLISTED, INTERVIEW, OFFER, REJECTED
- Status change history for every application
- Notes on each application
- Stats dashboard (applications per status)
- Admin endpoints (all users, overall stats)

## Database (6 tables)
`users`, `companies`, `jobs`, `applications`, `application_status_history`, `notes`

## Run locally
1. Install Java 17, Maven and MySQL.
2. Set environment variables (or edit `application.properties`):
   `DB_USER`, `DB_PASSWORD`, `JWT_SECRET` (at least 32 characters)
3. Run: `mvn spring-boot:run`
4. API runs at `http://localhost:8080`. A default admin is created on first run: `admin@jobtrack.com` / `admin123` (change it).

## API
| Method | Endpoint | Description |
|---|---|---|
| POST | /api/auth/register | Create account, returns token |
| POST | /api/auth/login | Login, returns token |
| GET | /api/jobs?q=&page=&size= | Search jobs (paginated) |
| POST | /api/jobs | Add a job |
| POST | /api/applications | Apply to a job `{ "jobId": 1 }` |
| GET | /api/applications?status=&page=&size= | My applications |
| PUT | /api/applications/{id}/status | Change status `{ "status": "INTERVIEW" }` |
| GET | /api/applications/{id}/history | Status history |
| POST/GET | /api/applications/{id}/notes | Add / list notes |
| GET | /api/applications/stats | My dashboard numbers |
| GET | /api/admin/users | Admin: all users |
| GET | /api/admin/stats | Admin: overall stats |

Send the token as `Authorization: Bearer <token>` on every request except register / login.

## Quick test (curl)
```bash
curl -X POST localhost:8080/api/auth/register -H "Content-Type: application/json" \
  -d '{"name":"Test","email":"test@mail.com","password":"test123"}'

curl -X POST localhost:8080/api/jobs -H "Authorization: Bearer TOKEN" -H "Content-Type: application/json" \
  -d '{"title":"Java Developer","companyName":"Acme","location":"Navi Mumbai","salary":"4 LPA"}'
```

## Screenshots
_Add screenshots of Postman requests and the MySQL tables here._

## Author
Kartik Kadam - github.com/KartikK2004
