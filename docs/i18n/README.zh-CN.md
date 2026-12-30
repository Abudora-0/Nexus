<p align="center">
  <img src="../../frontend/public/favicon.svg" width="72" height="72" alt="Nexus logo" />
</p>

# Nexus

[English](../../README.md) · [Español](README.es.md) · [Français](README.fr.md) · **简体中文** · [اردو](README.ur.md)

上传 PDF 或文本文件，然后针对内容提问。Nexus 可通过 Ollama 完全在你自己的电脑上运行，文档不会离开本机。托管版本在你的浏览器里完成索引和搜索，回答则使用 Groq 的免费额度。

[在线演示](https://nexus-neural-archive.vercel.app) · [部署指南](../../DEPLOY.md)

> 在托管演示中，文件只保存在你的浏览器里，只有回答所需的段落会发送给模型。首次上传或提问时会下载约 23 MB 的搜索模型。

<p align="center">
  <img src="https://img.shields.io/badge/FastAPI-0.115-009688?logo=fastapi&logoColor=white" alt="FastAPI" />
  <img src="https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black" alt="React" />
  <img src="https://img.shields.io/badge/TypeScript-6-3178C6?logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Python-3.10+-3776AB?logo=python&logoColor=white" alt="Python" />
  <img src="https://img.shields.io/badge/Ollama-Local_LLM-black" alt="Ollama" />
  <a href="../../LICENSE"><img src="https://img.shields.io/badge/License-PolyForm_Noncommercial-00ffd1.svg" alt="License" /></a>
</p>

<p align="center"><img src="../../docs/screenshot.png" alt="Nexus UI" width="850" /></p>

## 设计

霓虹终端加数据档案馆：黑色背景上漂移的电路网格，青色和洋红色辉光，Orbitron 标题配 Rajdhani 正文，带故障效果的六边形标志，渐变滚动条，以及在手机上收成菜单的棱角侧栏。

## 功能

- 上传最大 10 MB 的 PDF 和 TXT
- 语义搜索：本地存于 LanceDB，托管演示存于 IndexedDB
- 回答逐个 token 流式输出
- 每个回答附带检索到的原文段落
- 为任意已上传文档生成摘要
- 在侧栏上传、选择和删除文档
- 聊天记录保存在浏览器中，一键清除
- 回复支持 Markdown 和代码高亮
- 适配手机屏幕

## 技术栈

| 部分 | 本地 | 托管演示 |
|---|---|---|
| 对话模型 | Ollama 上的 `qwen2.5:1.5b` | Groq 上的 `openai/gpt-oss-120b` |
| 向量嵌入 | Ollama 上的 `nomic-embed-text` | Gemini 上的 浏览器中的 `all-MiniLM-L6-v2` |

本地后端是 FastAPI，配合 LanceDB、pdfplumber 和 httpx，`CHAT_PROVIDER` 和 `EMBED_PROVIDER` 可以分别切换。托管演示不需要服务器：pdf.js、Transformers.js 和 IndexedDB 在浏览器里完成这些工作，由一个 Vercel 函数调用 Groq。前端是 React 19、Vite 和 TypeScript。

## 本地运行

需要 [Ollama](https://ollama.com)、Python 3.10 或更高版本，以及 Node.js 18 或更高版本。

拉取模型：

```bash
ollama pull qwen2.5:1.5b
ollama pull nomic-embed-text
```

启动后端（http://localhost:8000）：

```bash
cd backend
python -m venv venv
venv\Scripts\activate          # Windows
source venv/bin/activate       # macOS or Linux
pip install -r requirements.txt
cp .env.example .env           # defaults to LLM_PROVIDER=ollama
uvicorn main:app --reload
```

启动前端并打开 http://localhost:5173：

```bash
cd frontend
npm install
npm run dev
```

## 工作原理

文件会被切成多个片段，每个片段转换为向量。提问时，Nexus 只在你选中的文档里搜索，取最相近的片段放进提示词，再把模型的回答流式返回。

## 项目结构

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

## 许可证

[PolyForm Noncommercial 1.0.0](../../LICENSE)。你可以出于非商业目的阅读、运行、学习和修改这些代码。如需出售，或用于任何盈利用途，必须事先取得书面许可：abudora.dev@gmail.com。

另见[声明](../../NOTICE.md)、[安全政策](../../SECURITY.md)、[贡献指南](../../CONTRIBUTING.md)和[行为准则](../../CODE_OF_CONDUCT.md)（均为英文）。
