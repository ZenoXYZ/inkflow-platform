# WebNovel Platform

Aplikacja webowa do publikowania powieści internetowych podzielonych na rozdziały przez autorów i pozwalająca czytelnikom na ich przeglądanie i czytanie.


## Stos technologiczny

- **Backend:** Node.js, NestJS (TypeScript), Prisma ORM 7
- **Frontend:** React, TypeScript, Vite, React-Bootstrap, React Router, Fetch API
- **Baza danych:** PostgreSQL
- **Środowisko uruchomieniowe:** Docker & Docker Compose

## Struktura repozytorium (Monorepo)

```text
├── backend/          # Aplikacja serwerowa NestJS + schemat i migracje Prisma
├── frontend/         # Aplikacja kliencka React + Vite
├── docker-compose.yaml
├── .env.example
└── README.md
```

---

## Jak uruchomić projekt lokalnie

### Wymagania wstępne
- Docker oraz Docker Compose

### 1. Konfiguracja zmiennych środowiskowych
W głównym katalogu repozytorium utwórz plik `.env` na podstawie szablonu `.env.example`:

### 2. Uruchomienie przez Docker Compose

Zbuduj i uruchom wszystkie trzy kontenery (`db`, `backend`, `frontend`):

```bash
docker compose up --build -d
```

Wykonaj migracje bazy danych Prisma wewnątrz kontenera backendu:

```bash
docker compose exec backend npx prisma migrate deploy
```

Po uruchomieniu aplikacja jest dostępna pod adresami:
- **Frontend (UI):** http://localhost:5173
- **Backend (API):** http://localhost:3000

Zatrzymanie kontenerów:
```bash
docker compose down
```