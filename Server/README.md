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
- `GROQ_API_KEY` — Groq API key used by the worker to run multimodal OCR on uploaded student ID cards.
- `CLOUDINARY_URL` — Cloudinary connection URL used by the server to store student documents as authenticated assets. Keep it in `Server/.env`; never expose or commit it.

The API uploads student ID evidence to Cloudinary and stores only the Cloudinary asset metadata in MongoDB. OCR and the admin verification list access documents through short-lived signed URLs. Older verification records containing base64 documents remain supported.

