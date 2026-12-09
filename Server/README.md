# E-Summit Server

Express + Mongoose + Redis backend for E-Summit, including asynchronous student ID verification via BullMQ and Groq OCR.

## Running Locally

Start both the API server and the BullMQ verification worker (in separate terminals) from `Server/`:

```bash
# Terminal 1: API server
npm run dev

# Terminal 2: Student verification worker
npm run worker
```

## Required Environment Variables

- `MONGODB_URI` — MongoDB connection string (used by both the API and the worker for `User` and `Verification` records).
- `REDIS_URL` — Redis connection URL (used for caching/rate-limiting in the API and as the BullMQ broker for `student-verification`).
- `GROQ_API_KEYS` / `GROQ_API_KEY_<N>` / `GROQ_API_KEY` — Groq API keys (from separate Groq accounts) used by the worker for round-robin OCR rotation and failover. Keys are loaded and deduplicated from `GROQ_API_KEYS` (comma-separated), any numbered `GROQ_API_KEY_1`, `GROQ_API_KEY_2`, ... (sorted numerically, gaps allowed), and `GROQ_API_KEY`. **Never** commit real keys; set them only in the deployment environment (or local `.env`).
- `GROQ_RPM_PER_KEY` — Optional per-key requests-per-minute budget (default `3`). Note: Groq rate/token limits (e.g. RPM, RPD, TPM, TPD) are enforced per Groq account/model, and token limits typically bind first for image requests.
- `GROQ_RPM_LIMIT` — Optional total worker RPM cap; if unset, defaults to `GROQ_RPM_PER_KEY * number of keys`.

