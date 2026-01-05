# Gemini Context File (GEMINI.md)

## Project: BandSpace Backend

**Type:** SaaS Platform (Web & Mobile) for music bands management.
**Status:** Phase 1: CORE (Validation/Planning - Jan 2026).

## Tech Stack
- **Framework:** NestJS (Node.js)
- **Language:** TypeScript
- **Database:** PostgreSQL
- **ORM:** Prisma
- **Authentication:** Firebase Auth
- **Storage:** Cloudflare R2 (S3 Compatible) - Presigned URLs pattern
- **Testing:** Jest (Unit & E2E)
- **Linting/Formatting:** ESLint, Prettier

## Architecture & Conventions
- **Modular Architecture:** The system is built in modules.
- **API Style:** REST API with `class-validator` DTOs for input.
- **Domain Models (Clean Architecture):**
    - **Service Layer Responsibility:** Services must hide Prisma implementation details (e.g., `Prisma.UserGetPayload`). They map raw database results to **Domain Models** (e.g., `UserModel`, `BandModel`).
    - **Controller Layer:** Controllers operate ONLY on Domain Models. They receive Models from Services and return them to the client.
    - **Prisma Types:** Used strictly inside Services.
- **Authentication:** Bearer Token (Firebase ID Token) guarded endpoints.
- **Database Schema:** Defined in Prisma (User, Band, Member, etc.).

## Core Module (Phase 1)
**Goal:** Authentication, User Profile, Band/Workspace creation, Membership management.
- **Entities:** `User`, `Band`, `Member`, `Role` (ADMIN, MEMBER, GUEST).
- **Key Flows:**
    - Login (Firebase verification -> DB User create/update).
    - Create Band (Transaction: Band + Admin Member).
    - Workspace Switching (Handled by Frontend Context based on `User.memberships`).

## Development Rules
1.  **Clean Code:** Write readable, maintainable, and self-documenting code.
2.  **No Technical Debt:** Do not expose internal ORM types (Prisma) to the Controller layer. Use explicit Domain Models.
3.  **Modular Architecture:** Maintain a strict separation of concerns using NestJS modules.
4.  **Strong Typing:** Leverage TypeScript's advanced typing features. No `any` allowed. Use DTOs, interfaces, and union types.
5.  **Testing:** All new features must have unit tests (`.spec.ts`) and optionally e2e tests.
6.  **Style:** Follow the existing `.prettierrc` and `eslint.config.mjs`.
7.  **Error Messages:** All error messages returned by the API (e.g., in exceptions) MUST be in Polish.
8.  **Documentation:** Keep `GEMINI.md` updated with high-level architectural decisions.
