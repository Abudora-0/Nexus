# Deploying Nexus

The hosted demo is a static Vite site plus one Vercel function. There is no server or database to run.

| Step | Where it happens |
|---|---|
| Reading PDF and TXT files | The visitor's browser (pdf.js) |
| Embeddings (`all-MiniLM-L6-v2`) | The visitor's browser (Transformers.js) |
| Storage and search | The visitor's browser (IndexedDB) |
| Chat (`openai/gpt-oss-120b`) | Groq, through `frontend/api/chat.ts` |

Documents stay in the visitor's browser. Only the passages needed for an answer are sent to Groq. The search model is about 23 MB, downloads from the Hugging Face CDN on first use and is cached after that. It works best with English text.

## Deploy to Vercel

1. Get a free Groq key at <https://console.groq.com/keys>.
2. On <https://vercel.com>, import this repo and set **Root Directory** to `frontend`. The Vite preset is detected on its own.
3. Add the environment variable `GROQ_API_KEY`. Leave `VITE_API_URL` unset.
4. Deploy. A later change to an environment variable needs a redeploy.

## Staying free

The Vercel Hobby plan pauses when a limit is reached and does not bill for the overage. Groq's free tier returns an error once the limit is used up. Keep billing switched off on both.

`api/chat.ts` also caps the size of each request, allows 8 questions a minute per visitor and rejects calls from other websites.

## Using your own backend instead

Set `VITE_API_URL` to a running copy of `backend/` and the frontend sends documents and questions there. The backend needs a long-running host with these variables:

```
CHAT_PROVIDER=groq
EMBED_PROVIDER=gemini
EMBED_MODEL=gemini-embedding-001
GROQ_API_KEY=...
GEMINI_API_KEY=...
ALLOWED_ORIGINS=https://your-frontend.example
```

Build with `pip install -r requirements.txt` and start with `uvicorn main:app --host 0.0.0.0 --port $PORT`, both from `backend/`.

## Local development

`backend/.env` keeps `LLM_PROVIDER=ollama`, and `npm run dev` talks to it on port 8000. See [HOW_TO_RUN.md](HOW_TO_RUN.md). To try the in-browser mode locally, start the dev server with `VITE_API_URL` set to an empty value. The chat function only runs on Vercel or under `vercel dev`.
