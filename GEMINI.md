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
- **Storage:** Firebase Storage (planned)
- **Testing:** Jest (Unit & E2E)
- **Linting/Formatting:** ESLint, Prettier

## Architecture & Conventions
- **Modular Architecture:** The system is built in modules.
- **API Style:** REST API with `class-validator` DTOs.
- **Authentication:** Bearer Token (Firebase ID Token) guarded endpoints.
- **Database Schema:** Defined in Prisma (User, Band, Member, etc.).

## Core Module (Phase 1)
**Goal:** Authentication, User Profile, Band/Workspace creation, Membership management.
- **Entities:** `User`, `Band`, `Member`, `Role` (ADMIN, MEMBER, GUEST).
- **Key Flows:**
    - Login (Firebase verification -> DB User create/update).
    - Create Band (Transaction: Band + Admin Member).
    - Workspace Switching.

## Development Rules
1.  **Clean Code:** Write readable, maintainable, and self-documenting code.
2.  **Modular Architecture:** Maintain a strict separation of concerns using NestJS modules.
3.  **Strong Typing:** Leverage TypeScript's advanced typing features. No `any` allowed. Use DTOs, interfaces, and union types.
4.  **Testing:** All new features must have unit tests (`.spec.ts`) and optionally e2e tests.
5.  **Style:** Follow the existing `.prettierrc` and `eslint.config.mjs`.
6.  **Documentation:** Keep `GEMINI.md` updated with high-level architectural decisions.

## References
- `docs/backend_structure_v1.md` - Technical Specification.
- `docs/1_core/` - Core module detailed specs.
