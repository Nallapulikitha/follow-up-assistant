# Nudge

Keep track of what deserves your attention.

Nudge is a follow-up workspace for applications, interviews, meetings and personal tasks. The Next.js dashboard connects to a Spring Boot REST API backed by MySQL.

## Features

- Dashboard counts for total, pending, completed, due today, overdue and upcoming
- Create, view, edit inline, complete, reopen and delete follow-ups
- Search by title or contact, filter by category, priority and status, and sort by due or creation date
- In-app reminders and optional browser notifications
- Responsive navigation, forms and empty states

## Run locally with Docker

Install Docker Desktop with Compose, then run from the repository root.

```sh
cp .env.example .env
docker compose up --build
```

On PowerShell use `Copy-Item .env.example .env`. Open [http://localhost:3000](http://localhost:3000). The API is available at [http://localhost:8080/api/follow-ups](http://localhost:8080/api/follow-ups).

Compose starts MySQL, Spring Boot and Next.js. It enables example records in an empty database for a populated first view. Set `NUDGE_DEMO_DATA=false` in `.env` to disable examples. These records are saved in MySQL and can be edited or deleted. With demo mode enabled, restarting with an empty database inserts examples again. Use `docker compose down` to stop services. The named database volume remains on disk.

The included passwords are for local development. Use separate values for hosted environments.

## Run without containers

Requirements are Node.js 20.9+, Java 17, Maven 3.9+ and MySQL 8.4. Create a MySQL database and user matching `backend/src/main/resources/application.yml`, or supply `DB_URL`, `DB_USER` and `DB_PASSWORD` in your environment.

```sh
cd backend
mvn spring-boot:run
```

In a second terminal, from the repository root

```sh
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Flyway creates the table when the API starts. Set `NUDGE_DEMO_DATA=true` before starting the backend to seed examples. The frontend defaults to `http://localhost:8080/api`. To change it, set `NUDGE_API_URL` in `.env.local`.

## How it works

The browser calls the Next.js `/api` route. This server route forwards requests to Spring Boot using `NUDGE_API_URL`. The controller validates requests, the service applies changes and filters, and Spring Data JPA saves records in MySQL. Flyway tracks schema changes in versioned SQL files.

A pending follow-up is overdue when its due date is before the browser's local date, due today when equal, and upcoming when later. Completed status takes precedence. The dashboard refreshes every minute. Browser notifications require permission and an open dashboard. A local browser record prevents repeat notifications for the same follow-up and due date. Notifications do not run while the app is closed.

## Project structure

```
app/          Next.js pages, styles and API proxy
components/   Dashboard and reusable follow-up form
lib/          Shared TypeScript types and API client
backend/      Spring Boot, JPA and database migrations
docs/         REST API reference
postman/      Postman collection
tests/        Frontend date classification tests
compose.yaml  Local services
```

## API and Postman

See [the API reference](docs/api.md). Import [the Postman collection](postman/Nudge.postman_collection.json) and run requests in order. The create request stores the new ID for subsequent requests.

## Tests

```sh
npm test
npm run typecheck
npm run build
```

```sh
cd backend
mvn test
```

Frontend tests cover date classification. Backend tests run the Flyway migration and validate the entity mapping against H2 in MySQL mode, then exercise the REST lifecycle, filtering and validation. The Compose run exercises the MySQL migration and application integration.

## Deploy

Host the Spring Boot container and a MySQL database on a service that supports persistent Java applications and MySQL. Set `DB_URL`, `DB_USER`, `DB_PASSWORD` and the host's `PORT` as needed. Keep demo data disabled for a real workspace. The API currently has no account system, so avoid exposing a personal workspace publicly without an appropriate access layer.

For Vercel, import the GitHub repository, keep the root directory at the repository root, and select Next.js. Set `NUDGE_API_URL` to the hosted backend URL ending in `/api` in the relevant Vercel environments, then deploy. The backend and database must be reachable before the dashboard can load data. See [Vercel build settings](https://vercel.com/docs/builds/configure-a-build) and [environment variables](https://vercel.com/docs/environment-variables).

## Screenshots

Add a dashboard screenshot to `docs/screenshots/dashboard.png` after running the app.

<!-- ![Nudge dashboard](docs/screenshots/dashboard.png) -->

## Extending Nudge

Add schema changes as new files under `backend/src/main/resources/db/migration`. Keep the request and response records in sync with the TypeScript types. Authentication, email reminders, AI suggestions and calendar integrations are future additions. The current workspace is shared by everyone who can access the API.
