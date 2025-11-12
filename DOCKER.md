# Docker Setup Guide

This project is now fully containerized and will work on any system with Docker installed.

## Quick Start

1. **Prerequisites:**
   - Docker and Docker Compose installed
   - Groq API key

2. **Setup:**
   ```bash
   # Copy environment file
   cp backend/env.example backend/.env
   
   # Edit backend/.env and add your Groq API key
   # GROQ_API_KEY=your_key_here
   ```

3. **Run:**
   ```bash
   docker compose up --build
   ```

4. **Access:**
   - Frontend: http://localhost:1400
   - Backend API: http://localhost:8000
   - Health check: http://localhost:8000/api/health

## How It Works

### Architecture

- **Frontend Container:** React/Vite app on port 1400
- **Backend Container:** FastAPI app on port 8000
- **Vite Proxy:** Frontend calls `/api/*`, Vite proxies to `http://backend:8000`
- **No Hardcoded URLs:** Everything uses relative paths or container names

### Key Features

1. **Hot Reload:** Code changes in `frontend/src/` and `backend/app/` are reflected immediately
2. **Health Checks:** Frontend waits for backend to be healthy before starting
3. **Persistent Storage:** `backend/storage/` persists embeddings between restarts
4. **Environment Variables:** Backend `.env` file is loaded automatically

## Development

### Making Changes

- **Frontend:** Edit files in `frontend/src/` - Vite hot-reloads automatically
- **Backend:** Edit files in `backend/app/` - Uvicorn auto-restarts with `--reload`
- **Dependencies:** If you change `requirements.txt` or `package.json`, rebuild:
  ```bash
  docker compose up --build
  ```

### Viewing Logs

```bash
# All services
docker compose logs -f

# Backend only
docker compose logs -f backend

# Frontend only
docker compose logs -f frontend
```

### Stopping

```bash
# Stop containers
docker compose down

# Stop and remove volumes (clears storage)
docker compose down -v
```

## Troubleshooting

### Port Already in Use

If port 1400 or 8000 is already in use:

1. Stop the conflicting service
2. Or change ports in `docker-compose.yml`:
   ```yaml
   ports:
     - "1401:1400"  # Change host port
   ```

### Backend Not Starting

1. Check logs: `docker compose logs backend`
2. Verify `.env` file exists and has `GROQ_API_KEY` set
3. Check health endpoint: `curl http://localhost:8000/api/health`

### Frontend Can't Connect to Backend

1. Verify backend is healthy: `curl http://localhost:8000/api/health`
2. Check frontend logs: `docker compose logs frontend`
3. Verify proxy configuration in `frontend/vite.config.ts`

### Storage Issues

If embeddings aren't persisting:

1. Check `backend/storage/` directory exists
2. Verify volume mount in `docker-compose.yml`
3. Check permissions on `backend/storage/` directory

## Production Deployment

For production, you'll want to:

1. Build optimized production images (separate Dockerfiles)
2. Use environment variables instead of `.env` files
3. Set up reverse proxy (Nginx/Traefik)
4. Use managed database/storage for embeddings
5. Set up proper logging and monitoring

See the main README.md for more details.

