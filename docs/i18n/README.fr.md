<p align="center">
  <img src="../../frontend/public/favicon.svg" width="72" height="72" alt="Nexus logo" />
</p>

# Nexus

[English](../../README.md) · [Español](README.es.md) · **Français** · [简体中文](README.zh-CN.md) · [اردو](README.ur.md)

Envoyez un PDF ou un fichier texte et posez des questions sur son contenu. Nexus tourne entièrement sur votre machine avec Ollama, vos documents restent donc chez vous. La version hébergée indexe et cherche dans votre navigateur et utilise l'offre gratuite de Groq pour les réponses.

[Démo en ligne](https://nexus-neural-archive.vercel.app) · [Guide de déploiement](../../DEPLOY.md)

> Dans la démo en ligne, vos fichiers restent dans votre navigateur et seuls les passages nécessaires à la réponse sont envoyés au modèle. Le premier envoi ou la première question télécharge un modèle de recherche d'environ 23 Mo.

<p align="center">
  <img src="https://img.shields.io/badge/FastAPI-0.115-009688?logo=fastapi&logoColor=white" alt="FastAPI" />
  <img src="https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black" alt="React" />
  <img src="https://img.shields.io/badge/TypeScript-6-3178C6?logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Python-3.10+-3776AB?logo=python&logoColor=white" alt="Python" />
  <img src="https://img.shields.io/badge/Ollama-Local_LLM-black" alt="Ollama" />
  <a href="../../LICENSE"><img src="https://img.shields.io/badge/License-PolyForm_Noncommercial-00ffd1.svg" alt="License" /></a>
</p>

<p align="center"><img src="../../docs/screenshot.png" alt="Nexus UI" width="850" /></p>

## Design

Un terminal néon et une archive de données : fond noir avec une grille de circuits en mouvement, halo cyan et magenta, titres en Orbitron sur un texte en Rajdhani, un logo hexagonal qui glitche, des barres de défilement en dégradé et un tiroir latéral anguleux qui devient un menu sur téléphone.

## Fonctionnalités

- Envoi de PDF et TXT jusqu'à 10 Mo
- Recherche sémantique, avec LanceDB en local et IndexedDB dans la démo en ligne
- Des réponses affichées token par token
- Les passages retrouvés affichés avec chaque réponse
- Un résumé de n'importe quel document envoyé
- Envoi, sélection et suppression des documents depuis le panneau latéral
- Historique conservé dans le navigateur, effaçable en un clic
- Markdown et coloration du code dans les réponses
- Une mise en page adaptée aux téléphones

## Technologies

| Élément | Local | Démo hébergée |
|---|---|---|
| Modèle de chat | `qwen2.5:1.5b` sur Ollama | `openai/gpt-oss-120b` sur Groq |
| Embeddings | `nomic-embed-text` sur Ollama | `all-MiniLM-L6-v2` dans le navigateur |

Le backend local utilise FastAPI avec LanceDB, pdfplumber et httpx, et `CHAT_PROVIDER` et `EMBED_PROVIDER` règlent chaque moitié séparément. La démo en ligne n'a pas besoin de serveur : pdf.js, Transformers.js et IndexedDB font ce travail dans le navigateur, et une fonction Vercel appelle Groq. Le frontend utilise React 19, Vite et TypeScript.

## Lancer en local

Il faut [Ollama](https://ollama.com), Python 3.10 ou plus récent et Node.js 18 ou plus récent.

Téléchargez les modèles :

```bash
ollama pull qwen2.5:1.5b
ollama pull nomic-embed-text
```

Démarrez le backend sur http://localhost:8000 :

```bash
cd backend
python -m venv venv
venv\Scripts\activate          # Windows
source venv/bin/activate       # macOS or Linux
pip install -r requirements.txt
cp .env.example .env           # defaults to LLM_PROVIDER=ollama
uvicorn main:app --reload
```

Démarrez le frontend et ouvrez http://localhost:5173 :

```bash
cd frontend
npm install
npm run dev
```

## Fonctionnement

Le fichier est découpé en fragments et chacun devient un vecteur. Quand vous posez une question, Nexus cherche uniquement dans les documents sélectionnés, prend les fragments les plus proches, les place dans l'invite et diffuse la réponse du modèle.

## Organisation du projet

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

## Licence

[PolyForm Noncommercial 1.0.0](../../LICENSE). Vous pouvez lire, exécuter, étudier et modifier ce code à des fins non commerciales. Pour le vendre, ou l'utiliser dans un produit qui rapporte de l'argent, il faut une autorisation écrite : abudora.dev@gmail.com.

Voir aussi les [mentions](../../NOTICE.md), la [politique de sécurité](../../SECURITY.md), le [guide de contribution](../../CONTRIBUTING.md) et le [code de conduite](../../CODE_OF_CONDUCT.md). Ces documents sont en anglais.
