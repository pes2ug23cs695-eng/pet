# Spring Backend (Java 17, Spring Boot)

This backend is a Spring Boot replacement for the previous Node/Express API, keeping frontend-facing routes and JSON field conventions (including `_id`) compatible.

## Run

1. Configure DB env vars (optional if default local MySQL works):

```bash
export SPRING_DATASOURCE_URL='jdbc:mysql://127.0.0.1:3307/pet_adoption_db?createDatabaseIfNotExist=true&serverTimezone=UTC'
export SPRING_DATASOURCE_USERNAME='root'
export SPRING_DATASOURCE_PASSWORD=''
export JWT_SECRET='replace-with-a-long-access-secret-key-please'
export JWT_REFRESH_SECRET='replace-with-a-long-refresh-secret-key-please'
export CLIENT_URL='http://localhost:5002'
export PORT='5003'
```

2. Build and run:

```bash
mvn clean spring-boot:run
```

## Patterns Included

- Observer: `com.petadoption.patterns.observer`
- Strategy: `com.petadoption.patterns.strategy`
- Factory: `com.petadoption.patterns.factory`
- Facade: `com.petadoption.patterns.facade`

## Compatibility Routes Implemented

- `POST /auth/register`
- `POST /auth/login`
- `GET /auth/me`
- `POST /auth/refresh`
- `GET /pets`
- `GET /pets/:id`
- `GET /pets/filters`
- `POST /pets`
- `PUT /pets/:id`
- `DELETE /pets/:id`
- `POST /adoptions`
- `GET /adoptions/me`
- `GET /adoptions`
- `PATCH /adoptions/:id`
- `GET /admin/dashboard`
- `POST /donations`
- `GET /notifications/me`
- `PATCH /notifications/:id`
- `PATCH /notifications/:id/read`
- `PATCH /notifications/mark-all-read`
- `POST /volunteer/shifts/select`
- `GET /volunteer/shifts`
- `POST /volunteer/log-hours`
- `GET /health/:petId`
- `PUT /health/:petId`
- `POST /foster`
- `GET /foster`
- `PATCH /foster/:id/end`
- `POST /kennels/assign`
- `POST /meetings`
- `GET /meetings/me`
