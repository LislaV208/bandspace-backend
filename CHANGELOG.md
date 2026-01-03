# Changelog

All notable changes to the "BandSpace Backend" project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [0.2.0] - 2026-01-03
### Added
- **CORS Support:** Enabled Cross-Origin Resource Sharing to allow communication from the Frontend application.
- **Environment Variables:** Added `FRONTEND_URL` and `PORT` to `.env` for better environment configuration.

### Changed
- **Port Management:** Standardized the Backend port to `3001` to avoid conflicts with the Frontend (running on `3000`).
- **CORS Configuration:** Replaced hardcoded origin with dynamic environment variable `FRONTEND_URL`.

### Naprawiono
- **User Profile Mapping:** Fixed a bug where `displayName` was not being saved during account creation. Corrected field mapping from Firebase Token (`name` field) in `UsersService`.

## [0.1.0] - 2026-01-02
### Added
- **Database Architecture:**
    - Integrated **Prisma 7** with PostgreSQL using Docker.
    - Implemented **Prisma Driver Adapters** (`@prisma/adapter-pg`) for modern connection management.
    - Defined initial schema (`User`, `Band`, `Member`, `Song`, `Event`).
- **Authentication System:**
    - Integrated **Firebase Admin SDK** for secure token verification.
    - Implemented `PassportModule` with `FirebaseStrategy` for Bearer Token authentication.
    - Created `AuthGuard('firebase')` and custom `@CurrentUser()` decorator.
- **User Management (UsersModule):**
    - Implemented "Just-in-Time" user provisioning (automatic upsert on login).
    - Added smart profile synchronization logic (Email synced on login; Display Name/Photo respected after initial setup).
    - `GET /users/me`: Endpoint to retrieve authenticated user profile.
    - `PATCH /users/me`: Endpoint to update user profile (`displayName`, `photoURL`) with `class-validator`.

### Changed
- Refactored `DatabaseService` to use composition and Prisma Driver Adapter instead of inheritance.
- Replaced temporary `AppController` auth endpoints with a dedicated `UsersModule`.

### Technical Decisions
- Adopted "Service as Repository" pattern for initial development speed and simplicity.
- Configured local environment handling for Firebase Credentials (`firebase-service-account.json` or Environment Variables).
