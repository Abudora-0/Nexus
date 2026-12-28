<p align="center">
  <img src="../../frontend/public/favicon.svg" width="72" height="72" alt="Nexus logo" />
</p>

# Nexus

[English](../../README.md) · **Español** · [Français](README.fr.md) · [简体中文](README.zh-CN.md) · [اردو](README.ur.md)

Sube un PDF o un archivo de texto y hazle preguntas. Nexus funciona por completo en tu equipo con Ollama, así que tus documentos no salen de él. Hay una copia alojada que usa el mismo proceso con API de plan gratuito.

[Demo en vivo](https://nexus-chatboot.vercel.app) · [Guía de despliegue](../../DEPLOY.md)

> El servidor de la demo usa el plan gratuito de Render y se duerme tras unos 15 minutos. El primer mensaje después de una pausa puede tardar cerca de 50 segundos.

<p align="center">
  <img src="https://img.shields.io/badge/FastAPI-0.115-009688?logo=fastapi&logoColor=white" alt="FastAPI" />
  <img src="https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black" alt="React" />
  <img src="https://img.shields.io/badge/TypeScript-6-3178C6?logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Python-3.10+-3776AB?logo=python&logoColor=white" alt="Python" />
  <img src="https://img.shields.io/badge/Ollama-Local_LLM-black" alt="Ollama" />
  <a href="../../LICENSE"><img src="https://img.shields.io/badge/License-PolyForm_Noncommercial-00ffd1.svg" alt="License" /></a>
</p>

<p align="center"><img src="../../docs/screenshot.png" alt="Nexus UI" width="850" /></p>

## Diseño

Una terminal de neón y archivo de datos: fondo negro con una rejilla de circuitos en movimiento, brillo cian y magenta, títulos en Orbitron sobre texto en Rajdhani, un logo hexagonal con fallos gráficos, barras de desplazamiento con degradado y un panel lateral anguloso que en el móvil se convierte en menú.

## Funciones

- Subida de PDF y TXT de hasta 10 MB
- Búsqueda semántica sobre fragmentos guardados en LanceDB
- Respuestas que aparecen token a token
- Los pasajes recuperados junto a cada respuesta
- Resumen de cualquier documento subido
- Subir, seleccionar y borrar documentos desde el panel lateral
- Historial guardado en el navegador, que se borra con un clic
- Markdown y resaltado de código en las respuestas
- Diseño adaptado a móviles

## Tecnologías

| Parte | Local | Demo alojada |
|---|---|---|
| Modelo de chat | `qwen2.5:1.5b` en Ollama | `openai/gpt-oss-120b` en Groq |
| Embeddings | `nomic-embed-text` en Ollama | `gemini-embedding-001` en Gemini |

El backend usa FastAPI con LanceDB, pdfplumber y httpx. El frontend usa React 19, Vite y TypeScript. `CHAT_PROVIDER` y `EMBED_PROVIDER` cambian cada mitad por separado.

## Ejecútalo en local

Necesitas [Ollama](https://ollama.com), Python 3.10 o superior y Node.js 18 o superior.

Descarga los modelos:

```bash
ollama pull qwen2.5:1.5b
ollama pull nomic-embed-text
```

Arranca el backend en http://localhost:8000:

```bash
cd backend
python -m venv venv
venv\Scripts\activate          # Windows
source venv/bin/activate       # macOS or Linux
pip install -r requirements.txt
cp .env.example .env           # defaults to LLM_PROVIDER=ollama
uvicorn main:app --reload
```

Arranca el frontend y abre http://localhost:5173:

```bash
cd frontend
npm install
npm run dev
```

## Cómo funciona

El archivo se divide en fragmentos y cada uno se convierte en un vector. Cuando preguntas algo, Nexus busca solo en los documentos seleccionados, toma los fragmentos más cercanos, los añade a la instrucción y devuelve la respuesta del modelo en directo.

## Estructura del proyecto

```
backend/
  main.py          API routes
  providers.py     Ollama, Groq and Gemini
  ingestor.py      PDF or TXT to chunks
  embedder.py      chunks to vectors
  vectorstore.py   LanceDB store and search
frontend/src/
  App.tsx          the interface
  api.ts           backend calls
  chatStorage.ts   chat history in localStorage
```

## Licencia

[PolyForm Noncommercial 1.0.0](../../LICENSE). Puedes leer, ejecutar, estudiar y modificar este código con fines no comerciales. Para venderlo, o usarlo en algo que genere dinero, necesitas permiso por escrito: abudora.dev@gmail.com.

Consulta también los [avisos](../../NOTICE.md), la [política de seguridad](../../SECURITY.md), la [guía para contribuir](../../CONTRIBUTING.md) y el [código de conducta](../../CODE_OF_CONDUCT.md). Estos documentos están en inglés.
