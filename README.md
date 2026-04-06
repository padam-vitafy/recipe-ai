# MenuMind Implementation Workspace

This workspace now contains a runnable implementation baseline for MenuMind:

- `frontend/`: React + Vite + Tailwind app bootstrapped with the provided `MenuMindUI.jsx`
- `backend/`: FastAPI app with initial admin/owner/chat routes based on project docs
- `docker-compose.yml`: local two-service startup

## Project Summary

MenuMind is a three-interface restaurant AI assistant platform:

- Admin Dashboard: platform oversight for restaurants, chats, and revenue.
- Restaurant Owner Portal: menu upload, branding, analytics, and QR generation.
- Customer Chat: mobile-friendly AI menu assistant with streaming responses.

Current stack and architecture:

- Frontend: React + Vite + Tailwind + React Query + Axios.
- Backend: FastAPI with JWT role-based auth.
- AI/RAG data path: PDF extraction -> chunking -> vector indexing in Qdrant -> context retrieval for chat.
- Runtime: Docker Compose with frontend, backend, and Qdrant services.

## Interface Color Codes

- Admin Dashboard
	- Background: `#1e293b` (dark slate)
	- Accent: `#f59e0b` (amber)

- Restaurant Owner Portal
	- Background: `#ffffff` (white)
	- Accent: `#16a34a` (emerald)

- Customer Chat
	- Background: `#1e1b4b` (dark slate)
	- Accent: restaurant-specific (dynamic branding)

## Quick Run

### Option A: Docker Compose

```bash
docker compose up
```

- Frontend: http://localhost:5173/app
- Backend: http://localhost:8001
- Backend docs: http://localhost:8001/docs
- Qdrant: http://localhost:6333

## Deploy on DigitalOcean (Droplet + Docker)

This project includes production deployment files for a Docker-based Droplet setup:

- `docker-compose.prod.yml`
- `backend/Dockerfile.prod`
- `frontend/Dockerfile.prod`
- `.env.prod.example`

### 1. Create a Droplet

- Ubuntu 22.04+ (recommended)
- At least 2GB RAM
- Open inbound ports: `80`, `8001`

### 2. Install Docker on Droplet

```bash
sudo apt update
sudo apt install -y ca-certificates curl gnupg
curl -fsSL https://get.docker.com | sh
sudo usermod -aG docker $USER
newgrp docker
```

### 3. Upload and configure project

```bash
git clone <your-repo-url>
cd project
cp .env.prod.example .env.prod
```

Edit `.env.prod` and set:

```bash
VITE_API_BASE_URL=http://YOUR_DROPLET_IP:8001
POSTGRES_PASSWORD=change-me-strong
```

Edit `backend/.env` and set real production values, especially:

- `MENUMIND_GEMINI_API_KEY`
- `MENUMIND_LLM_PROVIDER=gemini`
- `MENUMIND_LLM_MODEL=gemini-2.5-flash`
- `MENUMIND_FRONTEND_BASE_URL=http://YOUR_DROPLET_IP`

### 4. Build and run production stack

```bash
docker compose --env-file .env.prod -f docker-compose.prod.yml up -d --build
```

### 5. Verify deployment

```bash
docker compose -f docker-compose.prod.yml ps
curl http://YOUR_DROPLET_IP:8001/health
```

### Production URLs

- Frontend: `http://YOUR_DROPLET_IP`
- Backend API: `http://YOUR_DROPLET_IP:8001`

### Notes

- Redis and Qdrant use persistent Docker volumes in production compose.
- PostgreSQL now runs in the production compose stack with a persistent volume.
- Frontend API URL is baked at build time from `.env.prod`.
- After changing `.env.prod`, rebuild frontend with the same deploy command.

### GitHub Auto Deploy

This repo includes a GitHub Actions workflow at `.github/workflows/deploy.yml`.

Add these repository secrets in GitHub to enable automatic deploys on every push to `main`:

- `DO_HOST` = your Droplet IP, for example `134.209.97.112`
- `DO_USER` = `root`
- `DO_SSH_KEY` = the private SSH key that can log in to the Droplet

The Droplet also needs read access to this private GitHub repo so `git pull` can run without prompting. Use a separate deploy key on the server:

1. On the Droplet, generate a key pair with `ssh-keygen -t ed25519 -f ~/.ssh/recipe-ai_deploy -N ""`.
2. Add the public key from `~/.ssh/recipe-ai_deploy.pub` to the GitHub repo under `Settings -> Deploy keys` with read-only access.
3. Change the Droplet repo remote to SSH, for example `git remote set-url origin git@github.com:YOUR_USER/YOUR_REPO.git`.
4. Test that `git pull origin main` works on the Droplet without asking for a password.

The workflow SSHes into the Droplet and runs:

```bash
cd ~/recipe-ai
git pull origin main
docker compose --env-file .env.prod -f docker-compose.prod.yml up -d --build
```


### Option B: Run locally (without Docker)

#### Backend

```bash
cd backend
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload
```

#### Frontend

```bash
cd frontend
npm install
npm run dev
```

## Implemented API Endpoints (Phase 1 baseline)

- `GET /health`
- `GET /api/admin/restaurants`
- `GET /api/admin/stats`
- `GET /api/admin/restaurant/{id}`
- `DELETE /api/admin/restaurant/{id}`
- `POST /upload`
- `GET /restaurant/{id}`
- `POST /restaurant/{id}/update`
- `DELETE /menu/{id}`
- `GET /analytics/{id}`
- `GET /qr/{id}`
- `GET /chat/{id}/info`
- `POST /chat/{id}` (SSE stream)

## Next Implementation Steps

1. Replace in-memory backend store with SQLModel + migrations.
2. Implement real PDF extraction and Qdrant indexing.
3. Split `frontend/src/pages/MenuMindUI.jsx` into route-level pages + shared components.
4. Replace mock frontend interactions with hooks in `frontend/src/hooks`.
5. Add auth guards and rate limiting.
