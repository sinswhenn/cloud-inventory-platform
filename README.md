# Cloud Product Inventory Platform (Prototype Monorepo)

A consolidated monorepo combining three related Cloud Computing coursework prototypes (originally last updated December 2025), preserving their original Git histories while removing committed artifacts (`venv/`, database binaries, generator metadata, and duplicated files).

> **Status:** Working prototype / WIP — consolidated as-is prior to refactoring and full end-to-end integration. See [Known Limitations & Refactor Roadmap](#known-limitations--refactor-roadmap).

## Repository Structure

```text
cloud-inventory-platform/
├── gateway/     # API Gateway & failover prototype (from ProyekAkhir-Cloud-Produk)
├── backend/     # Flask REST API CRUD + JWT + SQLite + Docker (from Cloud-Inventaris-Produk)
├── frontend/    # React 18 + TypeScript + Vite SPA (from React-Inventory-Management-SPA)
└── .gitignore
```

## Components

### 1. `gateway/` — API Gateway & Failover Prototype
* **Stack:** Python, Flask, `requests`
* **Files:** `gateway.py` (port `5000`), `server1.py` (port `5001`, primary), `server2.py` (port `5002`, backup)
* **Behavior:** Forwards `GET /api/v1/produk` to `server1` with a 2-second timeout. Automatically fails over to `server2` if the primary server fails, and returns HTTP `503` when both servers are unreachable.

### 2. `backend/` — Product Inventory REST API
* **Stack:** Python 3.10, Flask, Flask-CORS, PyJWT (`HS256`), SQLite (`sqlite3`), Docker (`python:3.10-slim`)
* **Endpoints (`app.py`):**
  * `GET /health` — Application and SQLite (`inventaris.db`) connectivity check
  * `POST /login` — Issues a Bearer JWT token (1-hour expiration)
  * `GET /api/v1/produk` — Public endpoint returning product records (`id`, `nama`, `stok`, `harga`)
  * `POST /api/v1/produk` — Create product (`@token_required`)
  * `PUT /api/v1/produk/<id>` — Update product (`@token_required`)
  * `DELETE /api/v1/produk/<id>` — Delete product (`@token_required`)

### 3. `frontend/` — Inventory Management SPA
* **Stack:** React 18, TypeScript, Vite, Tailwind CSS, `lucide-react`, ESLint
* **Structure:** `Header`, `ProductForm`, `ProductTable`, `AuthContext` (`localStorage`), and `services/api.ts` (Fetch API with `Authorization: Bearer` header).

## Known Limitations & Refactor Roadmap

This monorepo reflects the original December 2025 prototype code with cleanup limited to Git hygiene. Planned refactoring includes:

* **`gateway/`:** Replace in-memory mock data and `GET`-only forwarding with full request proxying to the inventory API (or an Nginx upstream configuration), plus `requirements.txt` and `Dockerfile`.
* **`backend/`:**
  * Remove unused MySQL build dependencies (`default-libmysqlclient-dev`, `pkg-config`, `gcc`) from `Dockerfile`.
  * Stop `init_db()` from running `DROP TABLE` and reseeding on every startup.
  * Add real user credential validation in `POST /login` and move `JWT_SECRET` out of source code into environment variables.
* **`frontend/`:**
  * Replace the hardcoded legacy VM base URL and `/produk` path in `services/api.ts` with environment-based configuration matching `/api/v1/produk`.
  * Replace the static mock JWT inside `login()` with a real request to `POST /login`.
  * Remove unused template dependency (`@supabase/supabase-js`).
* **Orchestration:** Add `.env.example`, Docker Compose setup, and end-to-end verification across all three tiers.

## Origin Repositories

Imported with preserved commit history using `git-filter-repo` and `git subtree add`:
* `ProyekAkhir-Cloud-Produk` → `gateway/`
* `Cloud-Inventaris-Produk` → `backend/`
* `React-Inventory-Management-SPA` → `frontend/`
