# Rakan Training Monorepo

Production-ready starter for the Rakan Training website.

## Architecture

- `api/` - ASP.NET Core Web API targeting .NET 8
- `api/src/Rakan.Domain` - domain entities and shared domain primitives
- `api/src/Rakan.Application` - application contracts and DTOs
- `api/src/Rakan.Infrastructure` - PostgreSQL, EF Core, migrations, JWT services, seed data
- `api/src/Rakan.Api` - REST controllers, Swagger, auth, Serilog, composition root
- `api/tests/Rakan.Tests` - xUnit test project
- `web/` - Angular 19 standalone application
- `web/src/app/core` - API services, auth, models
- `web/src/app/shared` - reusable components
- `web/src/app/features` - route-level features
- `web/src/app/layout` - shell layout components

## Requirements

- Docker Desktop
- .NET 8 SDK for local API development
- Node.js 22 and npm for local Angular development

## Run With Docker

```bash
docker compose up --build
```

Services:

- Web: `http://localhost:8080`
- API: `http://localhost:5000`
- Swagger: `http://localhost:5000/swagger`
- PostgreSQL: `localhost:5432`

The API runs EF Core migrations on startup and seeds local courses plus an admin user.

Default local admin:

- Email: `admin@rakan.local`
- Password: `ChangeMe123!`

## Local API Development

Start PostgreSQL through Docker:

```bash
docker compose up postgres
```

Run the API:

```bash
cd api
dotnet restore
dotnet run --project src/Rakan.Api
```

Run tests:

```bash
cd api
dotnet test
```

Create a migration after model changes:

```bash
cd api
dotnet ef migrations add MigrationName --project src/Rakan.Infrastructure --startup-project src/Rakan.Api
```

## Local Web Development

```bash
cd web
npm install
npm start
```

Angular dev server:

- `http://localhost:4200`

The local Angular app expects the API at `http://localhost:5000/api`.

## Environment Variables

API configuration can be provided through appsettings or environment variables:

- `ConnectionStrings__DefaultConnection` - PostgreSQL connection string
- `Jwt__Issuer` - JWT issuer
- `Jwt__Audience` - JWT audience
- `Jwt__Secret` - signing secret, at least 32 characters
- `Jwt__ExpiryMinutes` - token lifetime in minutes
- `Cors__Origins__0`, `Cors__Origins__1` - allowed web origins
- `Seed__AdminEmail` - seeded admin email
- `Seed__AdminPassword` - seeded admin password
- `ASPNETCORE_ENVIRONMENT` - `Development` or `Production`
- `ASPNETCORE_URLS` - API bind URL, default in Docker is `http://+:8080`

Web service variables:

- `PORT` - port Nginx listens on, set automatically by Railway
- `WEB_API_PROXY_URL` - internal API base URL for Nginx proxying, for local compose this is `http://api:8080`

See `.env.example` for local defaults.

## Railway Deployment

Deploy this as an isolated monorepo with three Railway services:

- PostgreSQL database service
- API service with root directory `/api`
- Web service with root directory `/web`

The API service uses `api/Dockerfile` and the web service uses `web/Dockerfile`. Railway requires .NET apps to use a Dockerfile and bind to `0.0.0.0:$PORT`; the API Dockerfile already does this. The Nginx web container also listens on Railway's `PORT`.

Set API variables:

- `ASPNETCORE_ENVIRONMENT=Production`
- `ConnectionStrings__DefaultConnection` from the Railway PostgreSQL service connection string
- `Jwt__Issuer=rakan-api`
- `Jwt__Audience=rakan-web`
- `Jwt__Secret=<long random secret>`
- `Jwt__ExpiryMinutes=120`
- `Cors__Origins__0=https://<your-web-domain>`
- `Seed__AdminEmail=<admin email>`
- `Seed__AdminPassword=<admin password>`

Set web variables:

- `WEB_API_PROXY_URL=http://<api-private-domain>:<api-port>`

Use Railway variable references for the web proxy URL where possible, for example referencing the API service private domain and port from the web service variables.

## REST Endpoints

- `GET /api/health`
- `POST /api/auth/login`
- `GET /api/courses`
- `GET /api/courses/{id}`
- `POST /api/courses` - JWT required
- `PUT /api/courses/{id}` - JWT required
- `DELETE /api/courses/{id}` - JWT required
- `POST /api/contact`
- `GET /api/contact/submissions` - JWT required
