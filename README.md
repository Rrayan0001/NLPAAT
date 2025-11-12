# Interactive Document Q&A

Web-based assistant that ingests PDF documents, builds a local semantic index, and streams Groq-powered answers to natural language questions.

## Stack

- **Frontend:** React 19, Vite, TypeScript, Tailwind CSS
- **Backend:** FastAPI, LangChain, SentenceTransformer embeddings, Chroma vector store
- **LLM:** Groq (default `llama-3.3-70b-versatile`)
- **Deployment:** Docker (frontend + backend services)

## Prerequisites

- Node.js 20+
- Python 3.11+
- Groq API key

## Environment

1. Copy the example env files and add your Groq key:

   ```bash
   cp backend/env.example backend/.env
   # Edit backend/.env and set GROQ_API_KEY=<your key>
   # Optionally set GROQ_MODEL if you want a different Groq model

   cp frontend/env.example frontend/.env
   # Optionally override VITE_API_BASE_URL (defaults to http://localhost:8000/api)
   ```

2. The backend stores embeddings under `backend/storage/`. Keep this directory between runs to reuse the vector store.

## Local Development

### Backend

```bash
cd backend
python -m venv .venv
. .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

Key endpoints:

- `GET /api/health`
- `POST /api/upload` – multipart form-data with one or more `files`
- `POST /api/query` – JSON body `{ "question": "…" }`, returns a streaming response

### Frontend

```bash
cd frontend
npm install
npm run dev -- --host
```

Open http://localhost:5173 (or the port shown) and set `VITE_API_BASE_URL` if the backend URL differs.

## Docker Compose (Recommended for Consistent Setup)

This setup uses Docker Compose to run both frontend and backend in containers with hot-reload enabled. The frontend uses Vite proxy to communicate with the backend, so no hardcoded URLs are needed.

### Prerequisites

- Docker and Docker Compose installed
- Groq API key

### Setup

1. **Create backend environment file:**
   ```bash
   cp backend/env.example backend/.env
   # Edit backend/.env and set GROQ_API_KEY=<your key>
   ```

2. **Build and run with Docker Compose:**
   ```bash
   docker compose up --build
   ```

3. **Access the application:**
   - Frontend: http://localhost:1400
   - Backend API: http://localhost:8000
   - Health check: http://localhost:8000/api/health

### How It Works

- **Frontend:** Runs on port 1400 with Vite dev server. All `/api/*` requests are proxied to the backend container.
- **Backend:** Runs on port 8000 with auto-reload enabled. Code changes are reflected immediately.
- **Volumes:** Code directories are mounted for hot-reload. The `backend/storage` directory persists embeddings between container restarts.
- **Health Check:** The frontend waits for the backend to be healthy before starting.

### Development

With Docker Compose running, you can:
- Edit frontend code in `frontend/src/` - changes hot-reload automatically
- Edit backend code in `backend/app/` - changes hot-reload automatically (uvicorn --reload)
- Upload PDFs and ask questions through the UI
- View logs: `docker compose logs -f` (or `-f backend` / `-f frontend`)

### Stopping

```bash
docker compose down
```

To also remove volumes (clears storage):
```bash
docker compose down -v
```

## Usage Flow

1. Upload one or more PDFs via the UI. The backend extracts text with pdfplumber, chunks it (~1k tokens), embeds with SentenceTransformer, and stores embeddings in Chroma.
2. Ask a question. The frontend starts a streaming POST to `/api/query`.
3. The backend embeds the question, retrieves the top-matching chunks, formats the Groq prompt, and streams tokens back to the client.
4. The chat UI renders the response incrementally. If the answer is not present in the documents, the assistant responds with “I'm sorry, but that information is not available in the uploaded documents.”

## Testing & Verification

- **Backend:** `uvicorn app.main:app --reload` and use `curl`/HTTP clients. For quick health checks: `curl localhost:8000/api/health`.
- **Frontend:** `npm run lint`, `npm run build`.
- **End-to-end:** Upload a PDF (e.g., a report or paper) and ask questions such as “Summarize the conclusion section.”

## Notes

- The Groq key is read from `GROQ_API_KEY`. Never commit secrets.
- SentenceTransformer models download on first run; ensure the container/machine has internet access during setup.
- Adjust chunk size/overlap, Groq model, or retrieval depth via `backend/app/core/config.py` or environment variables such as `GROQ_MODEL`.

