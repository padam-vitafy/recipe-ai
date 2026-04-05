---

description: Enforces fullstack architecture, naming conventions, and technology choices for PaceEquity UI + Backend (React + FastAPI + RAG + Vector DB).
alwaysApply: true
-----------------

# PaceEquity Fullstack — Architecture Rules for AI

You are working in a **fullstack project** with:

* Frontend: React + TypeScript + Tailwind + React Query + Zustand
* Backend: FastAPI + Python + Pydantic + RAG system + Vector DB

Follow every rule below when generating, editing, or reviewing code.

---

## 1️⃣ Frontend (React + TypeScript) Rules

### Layer Structure (strict import direction)

```
pages/ & features/ & common/  ←  hooks/  ←  services/  ←  api/
```

Shared layers (`types/`, `constants/`, `schemas/`, `utils/`, `lib/`, `contexts/`, `store/`) are importable by any layer.

### api/ — Pure HTTP

* One file per domain: `{domain}.api.ts`
* Uses `apiService` from `lib/api-service.ts`
* Routes from `constants/api.constants.ts`
* No React
* Function naming: **verb + noun** (`loginUser`, `getContacts`, `deleteContact`)

### services/ — React Query Layer ONLY

* One file per domain: `{domain}.service.ts`
* Contains ONLY: `useQuery`, `useMutation`, query key factories, `onError` toasts
* NO raw data fetching
* Form-backed mutations: errors inline
* Fire-and-forget mutations: toast via `onError`

### hooks/ — Feature / Orchestration

* File naming: `use{Feature}.ts`
* Imports from `services/`, `contexts/`, `utils/`, `types/`
* NEVER imports from `api/`
* Only create hooks when orchestration is needed

### pages/ — Route screens

* Full screens: `pages/{route-path}/{Feature}View.tsx`
* Compose `features/`, `common/`, hooks, services
* NEVER import from `api/`

### features/ — Domain UI modules

* Domain pieces: `features/{domain}/PascalCase.tsx`
* Import from `common/`, `hooks/`, `services/`, `schemas/`, `types/`, `utils/`
* NEVER import from `api/`

### common/ — Shared UI only

* `common/nds/`, `common/layout/`, `common/shared/`, `common/auth/AuthGuard.tsx`
* NEVER import from `api/`

---

## Shared Layers

| Layer        | File pattern            | Contents                                                           |
| ------------ | ----------------------- | ------------------------------------------------------------------ |
| `types/`     | `{domain}.types.ts`     | Interfaces, type aliases, type guards                              |
| `constants/` | `{domain}.constants.ts` | API routes, regex, UI copy, enums, static config                   |
| `schemas/`   | `{domain}.schemas.ts`   | Zod schemas + `z.infer` form types                                 |
| `utils/`     | `{domain}.utils.ts`     | Pure helpers, adapters, storage. No React.                         |
| `lib/`       | descriptive name        | Infrastructure only (`axios.ts`, `api-service.ts`, `api-error.ts`) |
| `contexts/`  | `{Name}Context.tsx`     | React Context providers                                            |
| `store/`     | `use{Name}Store.ts`     | Zustand stores                                                     |

---

## Technology Rules

* Forms: React Hook Form + `zodResolver` + Zod schema
* API calls: `apiService` from `lib/api-service.ts`
* Error handling: toast vs inline errors
* Server state: `@tanstack/react-query`
* Client state: minimal Zustand stores
* Toast: use `toast()` from `common/nds/NdsToaster`

---

## Anti-Patterns (Frontend)

* Don’t import `api/` in hooks, common, pages, features — go through services
* Don’t put `useQuery` / `useMutation` in hooks
* Don’t duplicate error handling
* Don’t use manual `useState` validation
* Don’t define interfaces in hooks or components — put in types/

---

## 2️⃣ Backend (FastAPI + Python + RAG + Vector DB) Rules

### Layer Structure (strict import direction)

```
routes/ & controllers/ & services/  ←  repositories/  ←  db/  ←  core/
```

Shared layers (`models/`, `schemas/`, `utils/`, `config/`, `logging/`) are importable by any layer.

### core/ — Application-wide infrastructure

* App factory, configuration, logging, exceptions
* No business logic
* Examples: `core/config.py`, `core/logging.py`, `core/exceptions.py`

### db/ — Database layer

* Database connections and sessions
* Vector DB integrations
* Async-friendly
* Examples: `db/session.py`, `db/vector_db.py`

### repositories/ — Data access layer

* Handles queries to DB and vector DB
* Returns raw models or embeddings
* Function naming: `get_`, `fetch_`, `insert_`, `update_`, `delete_`
* No API / HTTP logic

### services/ — Business logic / Orchestration

* Implements domain logic, RAG orchestration
* Uses repositories and external APIs
* Function naming: `process_`, `handle_`, `compute_`
* Handles embeddings, vector search, LLM orchestration
* Returns Pydantic models

### controllers/ — FastAPI routes

* Receives HTTP requests, calls services, returns JSON
* Function naming: `async def login_user()`
* Response models: Pydantic `BaseModel`
* Validate request payloads

### routes/ — Route registration

* One file per domain: `{domain}_router.py`
* Registers controllers with `APIRouter()`
* Keep routers lightweight

---

## Shared Layers (Backend)

| Layer      | File pattern         | Contents                          |
| ---------- | -------------------- | --------------------------------- |
| `models/`  | `{domain}_model.py`  | ORM models / DB schemas           |
| `schemas/` | `{domain}_schema.py` | Pydantic request/response schemas |
| `utils/`   | `{domain}_utils.py`  | Helpers, embeddings, caching      |
| `config/`  | `settings.py`        | Env vars, secrets, constants      |
| `logging/` | `logger.py`          | Standardized logging              |

---

## Naming Conventions (Backend)

| What             | Convention               | Example                                   |
| ---------------- | ------------------------ | ----------------------------------------- |
| Route files      | `{domain}_router.py`     | `auth_router.py`                          |
| Controller files | `{domain}_controller.py` | `auth_controller.py`                      |
| Service files    | `{domain}_service.py`    | `rag_service.py`                          |
| Repository files | `{domain}_repository.py` | `document_repository.py`                  |
| Model files      | `{domain}_model.py`      | `user_model.py`                           |
| Schema files     | `{domain}_schema.py`     | `auth_schema.py`                          |
| Utils            | `{domain}_utils.py`      | `embedding_utils.py`                      |
| Function naming  | verb + noun / action     | `get_user_by_email`, `compute_embeddings` |

---

## Vector DB / RAG Rules

* Separate embedding computation from retrieval
* Async preferred
* Services handle embeddings, search, ranking
* Controllers only call services
* Use caching
* Standardized Pydantic models for I/O

---

## API & Error Handling

* JSON responses only
* Standard success/error formats
* Raise custom exceptions from `core/exceptions.py`
* Controllers catch exceptions and map to HTTP status codes

---

## Testing / Quality

* Unit tests per layer
* Use pytest + async support
* Use dependency overrides in FastAPI for testability

---

## Anti-Patterns (Backend)

* Don’t mix business logic in controllers
* Don’t query DB in controllers
* Don’t embed API keys in code
* Don’t put vector search logic in controller
* Don’t skip validation or error handling
* Don’t return raw DB objects directly

---

## Adding a New Domain (Backend)

1. `models/{domain}_model.py`
2. `schemas/{domain}_schema.py`
3. `repositories/{domain}_repository.py`
4. `services/{domain}_service.py`
5. `controllers/{domain}_controller.py`
6. `routes/{domain}_router.py`
7. Register r
