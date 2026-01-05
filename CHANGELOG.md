# Changelog - BandSpace Backend

Wszystkie istotne zmiany w projekcie będą dokumentowane w tym pliku.

## [2026-01-05] - Moduł Muzyka (Wersjonowanie & Storage)

### Dodano
- **Storage Module:**
    - Integracja z **Cloudflare R2** (kompatybilne z S3) przy użyciu AWS SDK v3.
    - Implementacja wzorca **Presigned URLs** dla bezpiecznego przesyłania i pobierania plików (bez obciążania serwera transferem).
    - Metody `getSignedUploadUrl` (15 min) i `getSignedDownloadUrl` (1h).
- **Songs Versioning:**
    - Dodano model `SongVersion` z obsługą relacji `uploadedBy` (jako lekki obiekt autora).
    - Endpoint `POST /bands/:id/songs/upload-url`: Generowanie bezpiecznego linku do uploadu pliku audio.
    - Endpoint `POST /bands/:id/songs/:id/versions`: Rejestracja nowej wersji utworu po uploadzie.
    - Endpoint `GET /bands/:id/songs/:id/versions`: Pobieranie historii wersji.
- **Optymalizacja API:**
    - Model `Song` zwraca teraz pole `latestVersion` (obiekt) zamiast pełnej listy wersji, co pozwala na natychmiastowe odtwarzanie z listy utworów.
    - "Lazy Loading" dla pełnej historii wersji.

### Zmieniono
- **Songs Service:** Refaktoryzacja w celu obsługi logiki podpisywania URL-i przy każdym odczycie utworu.

## [2026-01-05] - Moduł Muzyka (CRUD Utworów)

### Dodano
- **Songs Module:**
    - Pełna implementacja CRUD dla utworów (`GET`, `POST`, `PATCH`, `DELETE`).
    - Endpointy: `/bands/:bandId/songs` (lista/tworzenie) oraz `/bands/:bandId/songs/:id` (szczegóły/edycja/usuwanie).
    - Walidacja danych przy użyciu `CreateSongDto` i `UpdateSongDto`.
- **Domain Models:** Utworzono `SongModel` z automatycznym mapowaniem typów Prisma.
- **Bezpieczeństwo:** Implementacja weryfikacji członkostwa w zespole przed każdą operacją na utworze.

### Zmieniono
- **Schemat Bazy Danych:**
    - Zmiana statusu `WIP` na bardziej opisowy `IN_PROGRESS` w enumie `SongStatus`.
    - Aktualizacja istniejących rekordów w bazie danych (skrypt migracyjny).
- **Lokalizacja:** Wszystkie komunikaty błędów zwracane przez API zostały przetłumaczone na język polski.
- **Standardy:** Dodano wymóg stosowania języka polskiego w komunikatach błędów do `GEMINI.md`.

### Naprawiono
- **Prisma Client:** Zsynchronizowano wygenerowanego klienta z nowym enumem statusów.

## [2026-01-05] - System Akceptacji Zaproszeń

### Dodano
- **Invitations API:**
    - Utworzono `InvitationsController` do obsługi akcji opartych na tokenach.
    - `GET /invitations/:token`: Publiczny endpoint zwracający szczegóły zespołu (nazwa, bandId) dla odbiorców zaproszeń.
    - `POST /invitations/:token/accept`: Endpoint chroniony pozwalający zalogowanemu użytkownikowi dołączyć do zespołu.
- **Bands Module:** Zarejestrowano `InvitationsController` w module zespołów.

### Zmieniono
- **Model Odpowiedzi:** Dodano `bandId` do danych zaproszenia, aby umożliwić frontendowi weryfikację istniejącego członkostwa.

## [2026-01-04] - System Zaproszeń & Refaktoryzacja Bazy

### Dodano
- **Invitations System:**
    - **Migracja Bazy Danych:** Dodano tabelę `BandInvitation` do schematu, aby zarządzać tokenami zaproszeń.
    - **API Endpoint:** `POST /bands/:id/invitations` - Generuje unikalny link zaproszeniowy ważny 7 dni.
    - **Logika Singleton:** Zaimplementowano logikę zwracania istniejącego, aktywnego tokenu zamiast generowania duplikatów (zapobieganie spamowi).
    - **Logika Odliczania:** Backend teraz oblicza i zwraca `daysRemaining` dla zaproszeń.
- **Service Layer:** Utworzono `InvitationsService` z poprawnym mapowaniem modelu domenowego (`BandInvitationModel`) i obsługą transakcji.

## [2026-01-03] - Moduł Zespołów & Modele Domenowe

### Dodano
- **Bands Module:**
    - `POST /bands`: Tworzenie nowego zespołu z transakcyjnym utworzeniem członka o roli ADMIN.
    - `GET /bands`: Pobieranie listy zespołów, do których należy użytkownik.
- **Warstwa Modeli Domenowych:** Wprowadzono dedykowaną warstwę modeli biznesowych (`UserModel`, `BandModel`, `MemberModel`) oddzielającą kontrakty API od encji bazy danych.
- **Obsługa Session Cookie:** Zaktualizowano `FirebaseStrategy` o obsługę `verifySessionCookie` (dla Weba) obok ID Tokenów (dla Mobile).

### Zmieniono
- **Refaktoryzacja Serwisów:** Serwisy mapują teraz surowe wyniki z Prismy na Modele Domenowe przy użyciu `class-transformer`.
- **Kontrakt API:** `GET /users/me` zawiera teraz pełne dane `memberships` i `band`, co umożliwia zbudowanie bogatego kontekstu na frontendzie już przy pierwszym zapytaniu.
- **Porządki Techniczne:**
    - Scentralizowano logikę `include` Prismy w `UsersService` dla zachowania spójności.
    - Usunięto dług techniczny poprzez wymuszenie ścisłego typowania odpowiedzi API.

## [2026-01-03] - Konfiguracja Środowiska (Early Session)

### Dodano
- **Obsługa CORS:** Włączono Cross-Origin Resource Sharing dla komunikacji z aplikacją frontendową.
- **Zmienne Środowiskowe:** Dodano `FRONTEND_URL` i `PORT` do `.env` dla lepszej konfiguracji.

### Zmieniono
- **Zarządzanie Portami:** Ustandaryzowano port Backendu na `3001` (aby uniknąć konfliktu z Frontendem `3000`).
- **Konfiguracja CORS:** Zastąpiono sztywny origin dynamiczną zmienną środowiskową `FRONTEND_URL`.

### Naprawiono
- **Mapowanie Profilu Użytkownika:** Naprawiono błąd, przez który `displayName` nie zapisywał się podczas tworzenia konta (poprawiono mapowanie pola `name` z tokenu Firebase w `UsersService`).

## [2026-01-02] - Inicjalizacja & Core Auth

### Dodano
- **Architektura Bazy Danych:**
    - Integracja **Prisma 7** z PostgreSQL (Docker).
    - Implementacja **Prisma Driver Adapters** (`@prisma/adapter-pg`) dla nowoczesnego zarządzania połączeniami.
    - Definicja początkowego schematu (`User`, `Band`, `Member`, `Song`, `Event`).
- **System Autentykacji:**
    - Integracja **Firebase Admin SDK** do weryfikacji tokenów.
    - Implementacja `PassportModule` z `FirebaseStrategy` (Bearer Token).
    - Stworzenie `AuthGuard('firebase')` i dekoratora `@CurrentUser()`.
- **Zarządzanie Użytkownikami (UsersModule):**
    - Implementacja "Just-in-Time" provisioning (automatyczny upsert przy logowaniu).
    - Inteligentna synchronizacja profilu (Email zawsze aktualizowany; Display Name/Photo szanowane po pierwszej konfiguracji).
    - `GET /users/me`: Endpoint pobierający profil.
    - `PATCH /users/me`: Endpoint aktualizujący profil (`displayName`, `photoURL`) z walidacją `class-validator`.

### Zmieniono
- Refaktoryzacja `DatabaseService` (kompozycja zamiast dziedziczenia).
- Zastąpienie tymczasowych endpointów auth w `AppController` dedykowanym `UsersModule`.

### Decyzje Techniczne
- Przyjęcie wzorca "Service as Repository" dla szybkości rozwoju w fazie początkowej.
- Konfiguracja obsługi poświadczeń Firebase przez zmienne środowiskowe.
