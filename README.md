# Auth API

A production-ready, RESTful authentication API built with **Express.js v5**, **Prisma ORM**, **SQLite**, and **JWT**. It ships with a polished browser-based frontend so you can test every endpoint without leaving the browser.

---

## Table of Contents

1. [Features](#features)
2. [Tech Stack](#tech-stack)
3. [Project Structure](#project-structure)
4. [Getting Started](#getting-started)
   - [Prerequisites](#prerequisites)
   - [Installation](#installation)
   - [Environment Variables](#environment-variables)
   - [Database Setup](#database-setup)
   - [Running the Server](#running-the-server)
5. [API Reference](#api-reference)
   - [Health Check](#1-health-check)
   - [Register](#2-register)
   - [Login](#3-login)
   - [Get Profile](#4-get-profile)
   - [Update Profile](#5-update-profile)
6. [Frontend Interface](#frontend-interface)
7. [Architecture & Design Decisions](#architecture--design-decisions)
8. [Security](#security)
9. [License](#license)

---

## Features

- **User registration** with input validation (name, email, password).
- **User login** returning a signed JWT token.
- **Protected profile route** accessible only with a valid Bearer token.
- **Profile update** (name and/or password) for authenticated users.
- **Global error handling** with structured JSON responses.
- **Built-in frontend** — a beautiful, responsive SPA served from `/public`.
- **Postman collection** included for rapid API testing.

---

## Tech Stack

| Layer       | Technology                          |
| ----------- | ----------------------------------- |
| Runtime     | Node.js (ES Modules)                |
| Framework   | Express.js v5                       |
| ORM         | Prisma Client                       |
| Database    | SQLite (zero-config, file-based)    |
| Auth        | JSON Web Tokens (jsonwebtoken)      |
| Hashing     | bcryptjs (10 salt rounds)           |
| Security    | Helmet (HTTP headers), CORS         |
| Frontend    | Vanilla HTML, CSS, and JavaScript   |

---

## Project Structure

```
auth-api/
├── prisma/
│   └── schema.prisma          # Database schema (User model)
├── public/
│   ├── index.html              # Frontend SPA markup
│   ├── styles.css              # Frontend styles
│   └── app.js                  # Frontend logic (fetch-based)
├── scripts/
│   └── prepare-db.js           # Ensures the SQLite file exists
├── src/
│   ├── config.js               # Environment config & constants
│   ├── controllers/
│   │   └── auth.controller.js  # Business logic (register, login, profile)
│   ├── lib/
│   │   └── prisma.js           # Prisma client singleton
│   ├── middleware/
│   │   └── auth.js             # JWT authentication middleware
│   ├── routes/
│   │   └── auth.js             # Express router (thin layer)
│   ├── utils/
│   │   └── validation.js       # Input validation & sanitization
│   └── server.js               # Express app setup & startup
├── docs/
│   └── api-test-cases.md       # Comprehensive QA test matrix
├── postman/
│   └── user-auth-api.postman_collection.json
├── .env.example                # Template for environment variables
├── .gitignore
├── package.json
├── server.js                   # Entry point (imports src/server.js)
└── README.md                   # ← You are here
```

---

## Getting Started

### Prerequisites

- **Node.js** v18 or later — [download here](https://nodejs.org/)
- **npm** (ships with Node.js)

### Installation

```bash
# 1. Clone the repository
git clone <your-repo-url>
cd auth-api

# 2. Install dependencies
npm install
```

### Environment Variables

Copy the example file and set your own values:

```bash
cp .env.example .env
```

| Variable        | Default                                | Description                              |
| --------------- | -------------------------------------- | ---------------------------------------- |
| `PORT`          | `3001`                                 | Port the server will listen on.          |
| `JWT_SECRET`    | `change-this-secret-before-production` | Secret key used to sign JWT tokens.      |
| `JWT_EXPIRES_IN`| `1h`                                   | Token lifetime (e.g. `1h`, `7d`).        |

> **⚠️ Important:** Always set a strong, unique `JWT_SECRET` in production. The default value is intentionally weak and only suitable for local development.

### Database Setup

The project uses SQLite through Prisma. No external database server is required.

```bash
# Ensure the SQLite file exists and generate the Prisma client
npm run db:push
```

This single command will:
1. Create the `prisma/dev.db` file if it doesn't exist.
2. Push the schema to the database (creates the `users` table).
3. Generate the Prisma Client for your code to use.

### Running the Server

```bash
# Production
npm start

# Development (auto-restarts on file changes)
npm run dev
```

Once running, open your browser at **http://localhost:3001** to see the frontend dashboard.

---

## API Reference

All endpoints return JSON. The base path is `/api`.

### 1. Health Check

```
GET /api/health
```

**Response** `200 OK`

```json
{
  "success": true,
  "message": "Authentication API is healthy."
}
```

---

### 2. Register

```
POST /api/register
Content-Type: application/json
```

**Request Body**

| Field      | Type     | Required | Rules                           |
| ---------- | -------- | -------- | ------------------------------- |
| `name`     | `string` | Yes      | 1–80 characters, trimmed.       |
| `email`    | `string` | Yes      | Valid email, max 120 chars.      |
| `password` | `string` | Yes      | 6–128 characters.               |

**Example**

```json
{
  "name": "Alice Johnson",
  "email": "alice@example.com",
  "password": "securePass1"
}
```

**Response** `201 Created`

```json
{
  "success": true,
  "message": "User registered successfully.",
  "user": {
    "id": "clx...",
    "name": "Alice Johnson",
    "email": "alice@example.com",
    "createdAt": "2026-04-08T16:00:00.000Z",
    "updatedAt": "2026-04-08T16:00:00.000Z"
  }
}
```

---

### 3. Login

```
POST /api/login
Content-Type: application/json
```

**Request Body**

| Field      | Type     | Required |
| ---------- | -------- | -------- |
| `email`    | `string` | Yes      |
| `password` | `string` | Yes      |

**Response** `200 OK`

```json
{
  "success": true,
  "message": "Login successful.",
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "user": { "id": "...", "name": "...", "email": "..." }
}
```

---

### 4. Get Profile

```
GET /api/profile
Authorization: Bearer <token>
```

**Response** `200 OK`

```json
{
  "success": true,
  "message": "Profile fetched successfully.",
  "user": { "id": "...", "name": "...", "email": "...", "createdAt": "...", "updatedAt": "..." }
}
```

---

### 5. Update Profile

```
PUT /api/profile
Authorization: Bearer <token>
Content-Type: application/json
```

**Request Body** (at least one field required)

| Field      | Type     | Required | Rules                |
| ---------- | -------- | -------- | -------------------- |
| `name`     | `string` | No       | 1–80 characters.     |
| `password` | `string` | No       | 6–128 characters.    |

**Response** `200 OK`

```json
{
  "success": true,
  "message": "Profile updated successfully.",
  "user": { "id": "...", "name": "...", "email": "...", "createdAt": "...", "updatedAt": "..." }
}
```

---

### Error Responses

All errors follow the same shape:

```json
{
  "success": false,
  "message": "Human-readable error description."
}
```

| Status Code | Meaning                                          |
| ----------- | ------------------------------------------------ |
| `400`       | Bad request (validation error, duplicate email).  |
| `401`       | Unauthorized (missing or invalid token).          |
| `404`       | Route not found.                                  |
| `500`       | Internal server error.                            |

---

## Frontend Interface

The built-in frontend at `http://localhost:3001` provides:

- **Register** tab — create a new account.
- **Login** tab — sign in and receive a JWT.
- **Profile** tab — view your profile, copy the token, update your name or password, and log out.
- **Connection status badge** — live indicator showing whether the API is reachable.

The frontend is a static SPA (no framework) that communicates with the API using `fetch()`.

---

## Architecture & Design Decisions

1. **ES Modules** — The entire codebase uses `import`/`export` syntax (enabled via `"type": "module"` in `package.json`).

2. **Controller pattern** — Route handlers are kept thin. All business logic (hashing, token creation, database calls) lives in `src/controllers/`, making it easy to unit-test without an HTTP layer.

3. **Validation layer** — A dedicated `src/utils/validation.js` module normalizes and validates inputs *before* they reach the controller, keeping concerns separated.

4. **Prisma singleton** — `src/lib/prisma.js` caches the Prisma Client on `globalThis` in development to avoid exhausting database connections during hot-reloads.

5. **SPA fallback** — Non-API routes fall through to `index.html`, allowing the frontend to handle its own routing if needed.

---

## Security

- **Password hashing** — All passwords are hashed with `bcryptjs` (10 salt rounds) before storage. Plain-text passwords are never saved.
- **JWT authentication** — Protected endpoints require a valid `Bearer` token in the `Authorization` header.
- **Helmet** — Sets security-related HTTP headers automatically.
- **Input sanitization** — Emails are normalized (trimmed + lowercased). Names are trimmed. Lengths are bounded.
- **No password leaks** — The `sanitizeUser()` helper strips the `passwordHash` field from every API response.

---

## License

ISC
