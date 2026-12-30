<p align="center">
  <img src="frontend/public/favicon.svg" width="72" height="72" alt="Nexus logo" />
</p>

# Nexus

**English** · [Español](docs/i18n/README.es.md) · [Français](docs/i18n/README.fr.md) · [简体中文](docs/i18n/README.zh-CN.md) · [اردو](docs/i18n/README.ur.md)

Upload a PDF or text file and ask questions about it. Nexus runs entirely on your own machine with Ollama, so your documents stay with you. The hosted copy does the indexing and search in your browser and uses Groq's free tier for answers.

[Live demo](https://nexus-neural-archive.vercel.app) · [Deployment guide](DEPLOY.md)

> In the hosted demo your files stay in your browser, and only the passages needed for an answer are sent to the model. The first upload or question downloads a search model of about 23 MB.

<p align="center">
  <img src="https://img.shields.io/badge/FastAPI-0.115-009688?logo=fastapi&logoColor=white" alt="FastAPI" />
  <img src="https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black" alt="React" />
  <img src="https://img.shields.io/badge/TypeScript-6-3178C6?logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Python-3.10+-3776AB?logo=python&logoColor=white" alt="Python" />
  <img src="https://img.shields.io/badge/Ollama-Local_LLM-black" alt="Ollama" />
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-PolyForm_Noncommercial-00ffd1.svg" alt="License" /></a>
</p>

<p align="center"><img src="docs/screenshot.png" alt="Nexus UI" width="850" /></p>

## Design

A neon terminal and data archive: black background with a drifting circuit grid, cyan and magenta glow, Orbitron headings over Rajdhani body text, a glitching hexagon logo, gradient scrollbars and an angular sidebar drawer that becomes a menu on phones.

## Features

- PDF and TXT uploads up to 10 MB
- Semantic search, stored in LanceDB locally and IndexedDB in the hosted demo
- Answers that stream in token by token
- The retrieved passages shown with every answer
- A summary of any uploaded document
- Upload, select and delete documents from the sidebar
- Chat history kept in the browser, cleared with one click
- Markdown and code highlighting in replies
- A layout that works on phones

## Built with

| Part | Local | Hosted demo |
|---|---|---|
| Chat model | `qwen2.5:1.5b` on Ollama | `openai/gpt-oss-120b` on Groq |
| Embeddings | `nomic-embed-text` on Ollama | `all-MiniLM-L6-v2` in the browser |

The local backend is FastAPI with LanceDB, pdfplumber and httpx, and `CHAT_PROVIDER` and `EMBED_PROVIDER` switch each half independently. The hosted demo needs no server: pdf.js, Transformers.js and IndexedDB do that work in the browser, and one Vercel function calls Groq. The frontend is React 19, Vite and TypeScript.

## Run it locally

You need [Ollama](https://ollama.com), Python 3.10 or newer and Node.js 18 or newer.

Pull the models:

```bash
ollama pull qwen2.5:1.5b
ollama pull nomic-embed-text
```

Start the backend on http://localhost:8000:

```bash
cd backend
python -m venv venv
venv\Scripts\activate          # Windows
source venv/bin/activate       # macOS or Linux
pip install -r requirements.txt
cp .env.example .env           # defaults to LLM_PROVIDER=ollama
uvicorn main:app --reload
```

Start the frontend and open http://localhost:5173:

```bash
cd frontend
npm install
npm run dev
```

## How it works

Your file is split into chunks and each chunk is turned into a vector. When you ask a question, Nexus searches only the documents you selected, takes the closest chunks, puts them in the prompt and streams the model's answer back.

## Project layout

```
backend/
  main.py          API routes
  providers.py     Ollama, Groq and Gemini
  ingestor.py      PDF or TXT to chunks
  embedder.py      chunks to vectors
  vectorstore.py   LanceDB store and search
frontend/
  api/chat.ts         chat function for the hosted demo
  src/App.tsx         the interface
  src/api.ts          picks the browser or server backend
  src/browser/        parsing, embeddings and search in the browser
  src/server.ts       client for the FastAPI backend
  src/chatStorage.ts  chat history in localStorage
```

## License

[PolyForm Noncommercial 1.0.0](LICENSE). You may read, run, study and change this code for noncommercial purposes. Selling it, or using it in anything that makes money, needs written permission from abudora.dev@gmail.com.

See also the [notices](NOTICE.md), [security policy](SECURITY.md), [contributing guide](CONTRIBUTING.md) and [code of conduct](CODE_OF_CONDUCT.md).
