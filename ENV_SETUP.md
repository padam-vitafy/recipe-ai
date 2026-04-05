# Local Setup Guide - Gemini API Key Integration

## How It Works

1. **docker-compose.yml has `env_file: .env.local`**
   - This tells Docker to load environment variables from `.env.local`
   - `.env.local` is in `.gitignore` - never committed to GitHub

2. **You create `.env.local` locally (not in Git)**
   ```bash
   cp .env.local.example .env.local
   ```

3. **Edit `.env.local` with your real API keys**
   ```
   MENUMIND_GEMINI_API_KEY=sk-proj-xxxxxxxxxxxxx
   MENUMIND_OPENAI_API_KEY=sk-xxxxxxxxxxxxx
   ```

4. **Docker reads it on startup**
   ```bash
   docker compose up -d
   ```
   Backend container gets the environment variables from `.env.local`

5. **backend/app/core/config.py reads them**
   ```python
   gemini_api_key: str = os.getenv("MENUMIND_GEMINI_API_KEY", "")
   ```

## Security Flow

```
Your Local Machine
├── .env.local (REAL KEYS - in .gitignore, never committed)
├── docker-compose.yml (uploaded to GitHub - has env_file: .env.local)
└── .env.local.example (GitHub - shows what keys are needed)

GitHub
├── docker-compose.yml ✅ Safe (no real keys)
├── .env.local.example ✅ Safe (placeholders only)
└── .env.local ❌ NOT HERE (protected by .gitignore)
```

## Setup Steps for You

```bash
# 1. Copy example to local (creates .env.local)
cp .env.local.example .env.local

# 2. Edit and add your real Gemini API key
nano .env.local
# or use VS Code
code .env.local

# 3. Replace placeholder with actual key
MENUMIND_GEMINI_API_KEY=sk-proj-abc123...

# 4. Save and start Docker
docker compose up -d

# 5. Verify Gemini is being used
docker logs -f project-backend-1
# Look for: "Using LLM provider: GeminiProvider"
```

## What Users See on GitHub

Users cloning from GitHub will:
1. See `.env.local.example` with placeholders
2. Copy it: `cp .env.local.example .env.local`
3. Add their own API keys
4. Run `docker compose up -d`
5. Docker automatically loads from `.env.local`

## Benefits of This Approach

✅ Real API keys never committed to Git  
✅ docker-compose.yml stays clean and shareable  
✅ `.env.local` is .gitignored automatically  
✅ Clear example template for users  
✅ Follows Docker best practices  

## Troubleshooting

**Container still says "Using LLM provider: local"?**
- Verify `.env.local` exists
- Check MENUMIND_GEMINI_API_KEY is not empty
- Run `docker compose up -d --build backend` to rebuild
- Check logs: `docker logs project-backend-1`
