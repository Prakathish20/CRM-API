# CRM API

A simple CRM REST API built with **Node.js, TypeScript, Express and PostgreSQL**.
It manages a `contacts` table with full CRUD (Create, Read, Update, Delete).

## Features
- TypeScript in strict mode
- Parameterized SQL queries (`$1, $2, ...`) to prevent SQL injection
- Request validation with [Zod](https://zod.dev)
- Central error handling (400 / 404 / 409 / 500)
- Database credentials loaded from environment variables

## Project structure
```
crm-api/
├── sql/schema.sql                    # contacts table definition
├── src/
│   ├── config/db.ts                  # PostgreSQL connection pool (reads .env)
│   ├── controllers/contactController.ts  # SQL queries + request handling
│   ├── middleware/errorHandler.ts    # error handler, 404, async wrapper
│   ├── routes/contactRoutes.ts       # route definitions
│   ├── scripts/initDb.ts             # creates the table
│   ├── types/contact.ts              # TypeScript types
│   ├── validation/contactSchema.ts   # Zod validation rules
│   ├── app.ts                        # Express app
│   └── server.ts                     # entry point
├── client/                           # React frontend (see below)
├── .env.example
├── package.json
└── tsconfig.json
```

## Prerequisites
- Node.js 18+
- PostgreSQL 13+

## Setup

### 1. Install dependencies
```bash
npm install
```

### 2. Create the database
```bash
psql -U postgres
```
```sql
CREATE USER crm_user WITH PASSWORD 'crm_pass';
CREATE DATABASE crm_db OWNER crm_user;
\q
```

### 3. Configure environment variables
```bash
cp .env.example .env
```
Edit `.env` with your own values:
```
PORT=3000
DB_HOST=localhost
DB_PORT=5432
DB_USER=crm_user
DB_PASSWORD=crm_pass
DB_NAME=crm_db
```

### 4. Create the contacts table
```bash
npm run db:init
```

### 5. Start the server
```bash
npm run dev          # development (auto-reload)
```
Or for production:
```bash
npm run build
npm start
```
The server runs at `http://localhost:3000`. Health check: `GET /health`.

## API endpoints

| Method | URL                 | Description                          | Success |
|--------|---------------------|--------------------------------------|---------|
| POST   | `/api/contacts`     | Create a contact                     | 201     |
| GET    | `/api/contacts`     | List/search (`?q=&limit=20&offset=0`) | 200    |
| GET    | `/api/contacts/:id` | Get one contact                      | 200     |
| PUT    | `/api/contacts/:id` | Update a contact (send all fields)   | 200     |
| DELETE | `/api/contacts/:id` | Delete a contact                     | 204     |

### Search
`GET /api/contacts?q=priya` matches (case-insensitive, partial) on first name, last name, email or company.
Combine with pagination: `?q=acme&limit=10&offset=0`.

### Contact fields
| Field        | Required | Rules                          |
|--------------|----------|--------------------------------|
| `first_name` | yes      | 1–100 chars                    |
| `last_name`  | yes      | 1–100 chars                    |
| `email`      | yes      | valid email, must be unique    |
| `phone`      | no       | digits, `+`, `-`, `()`, spaces |
| `company`    | no       | up to 150 chars                |
| `notes`      | no       | up to 5000 chars               |

### Error responses
| Status | When                                          |
|--------|-----------------------------------------------|
| 400    | Validation failed / invalid id / invalid JSON |
| 404    | Contact or route not found                    |
| 409    | Email already exists                          |
| 500    | Unexpected server error                       |

Example:
```json
{
  "error": "Validation failed",
  "details": [{ "field": "email", "message": "email is invalid" }]
}
```

## Try it with curl

**Create**
```bash
curl -X POST http://localhost:3000/api/contacts \
  -H "Content-Type: application/json" \
  -d '{"first_name":"Priya","last_name":"Sharma","email":"priya@example.com","phone":"+91 98765 43210","company":"Acme"}'
```

**List / search**
```bash
curl http://localhost:3000/api/contacts
curl "http://localhost:3000/api/contacts?q=priya"
```

**Get one**
```bash
curl http://localhost:3000/api/contacts/1
```

**Update**
```bash
curl -X PUT http://localhost:3000/api/contacts/1 \
  -H "Content-Type: application/json" \
  -d '{"first_name":"Priya","last_name":"Sharma","email":"priya@example.com","company":"Globex"}'
```

**Delete**
```bash
curl -X DELETE http://localhost:3000/api/contacts/1
```

## React frontend (bonus)

A simple contacts page lives in the `client/` folder (React + TypeScript + Vite).
It lists contacts, searches as you type, and adds, edits and deletes contacts.

Start the API first (`npm run dev` in the project root), then in a second terminal:

```bash
cd client
npm install
npm run dev
```

Open **http://localhost:5173**. Vite forwards `/api` requests to `http://localhost:3000`
(see `client/vite.config.ts`), so no CORS setup is needed.

```
client/
├── index.html
├── vite.config.ts      # dev server + /api proxy
└── src/
    ├── main.tsx        # entry point
    ├── App.tsx         # contacts table, search, delete confirm
    ├── ContactForm.tsx # add/edit dialog with validation messages
    ├── api.ts          # fetch calls to the API
    ├── types.ts        # TypeScript types
    └── styles.css
```

## Security notes
- Every SQL query uses placeholders (`$1`, `$2`), never string concatenation.
- `.env` is git-ignored, so never commit real credentials.
- Internal error details are logged on the server and not sent to the client.
