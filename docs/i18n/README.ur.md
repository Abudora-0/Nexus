<div dir="rtl">

<p align="center">
  <img src="../../frontend/public/favicon.svg" width="72" height="72" alt="Nexus logo" />
</p>

# Nexus

[English](../../README.md) · [Español](README.es.md) · [Français](README.fr.md) · [简体中文](README.zh-CN.md) · **اردو**

PDF یا ٹیکسٹ فائل اپ لوڈ کریں اور اس کے بارے میں سوال پوچھیں۔ Nexus، Ollama کے ذریعے مکمل طور پر آپ کے اپنے کمپیوٹر پر چلتا ہے، اس لیے دستاویزات آپ کے پاس ہی رہتی ہیں۔ ہوسٹڈ کاپی انڈیکسنگ اور تلاش آپ کے براؤزر میں کرتی ہے اور جوابات کے لیے Groq کا مفت درجہ استعمال کرتی ہے۔

[لائیو ڈیمو](https://nexus-neural-archive.vercel.app) · [ڈپلائمنٹ گائیڈ](../../DEPLOY.md)

> ہوسٹڈ ڈیمو میں آپ کی فائلیں آپ کے براؤزر ہی میں رہتی ہیں، اور ماڈل کو صرف وہ اقتباسات بھیجے جاتے ہیں جو جواب کے لیے ضروری ہوں۔ پہلی اپ لوڈ یا سوال پر تقریباً 23 MB کا تلاش والا ماڈل ڈاؤن لوڈ ہوتا ہے۔

<p align="center">
  <img src="https://img.shields.io/badge/FastAPI-0.115-009688?logo=fastapi&logoColor=white" alt="FastAPI" />
  <img src="https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black" alt="React" />
  <img src="https://img.shields.io/badge/TypeScript-6-3178C6?logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Python-3.10+-3776AB?logo=python&logoColor=white" alt="Python" />
  <img src="https://img.shields.io/badge/Ollama-Local_LLM-black" alt="Ollama" />
  <a href="../../LICENSE"><img src="https://img.shields.io/badge/License-PolyForm_Noncommercial-00ffd1.svg" alt="License" /></a>
</p>

<p align="center"><img src="../../docs/screenshot.png" alt="Nexus UI" width="850" /></p>

## ڈیزائن

نیون ٹرمینل اور ڈیٹا آرکائیو: سیاہ پس منظر پر حرکت کرتا سرکٹ گرڈ، فیروزی اور گلابی چمک، Orbitron سرخیاں اور Rajdhani متن، جھلملاتا چھ کونوں والا لوگو، رنگین اسکرول بار اور نوکیلی سائیڈ بار جو فون پر مینو بن جاتی ہے۔

## خصوصیات

- 10 MB تک PDF اور TXT اپ لوڈ
- معنوی تلاش، مقامی طور پر LanceDB میں اور ہوسٹڈ ڈیمو میں IndexedDB میں
- جواب لفظ بہ لفظ آتا ہوا
- ہر جواب کے ساتھ وہ اقتباسات جن سے وہ بنا
- کسی بھی دستاویز کا خلاصہ
- سائیڈ بار سے دستاویز اپ لوڈ، منتخب اور حذف کرنا
- چیٹ کی تاریخ براؤزر میں محفوظ، ایک کلک سے صاف
- جوابات میں Markdown اور کوڈ کی رنگین نمائش
- فون پر بھی درست ترتیب

## کس سے بنا ہے

| حصہ | مقامی | ہوسٹڈ ڈیمو |
|---|---|---|
| چیٹ ماڈل | Ollama پر `qwen2.5:1.5b` | Groq پر `openai/gpt-oss-120b` |
| ایمبیڈنگز | Ollama پر `nomic-embed-text` | Gemini پر براؤزر میں `all-MiniLM-L6-v2` |

مقامی بیک اینڈ FastAPI، LanceDB، pdfplumber اور httpx پر ہے، اور `CHAT_PROVIDER` اور `EMBED_PROVIDER` سے دونوں حصے الگ الگ بدلے جا سکتے ہیں۔ ہوسٹڈ ڈیمو کو کسی سرور کی ضرورت نہیں: pdf.js، Transformers.js اور IndexedDB یہ کام براؤزر میں کرتے ہیں، اور Vercel کا ایک فنکشن Groq کو کال کرتا ہے۔ فرنٹ اینڈ React 19، Vite اور TypeScript پر ہے۔

## اپنے کمپیوٹر پر چلائیں

آپ کو [Ollama](https://ollama.com)، Python 3.10 یا نیا اور Node.js 18 یا نیا ورژن چاہیے۔

ماڈل ڈاؤن لوڈ کریں:

</div>

```bash
ollama pull qwen2.5:1.5b
ollama pull nomic-embed-text
```

<div dir="rtl">

بیک اینڈ http://localhost:8000 پر چلائیں:

</div>

```bash
cd backend
python -m venv venv
venv\Scripts\activate          # Windows
source venv/bin/activate       # macOS or Linux
pip install -r requirements.txt
cp .env.example .env           # defaults to LLM_PROVIDER=ollama
uvicorn main:app --reload
```

<div dir="rtl">

فرنٹ اینڈ چلائیں اور http://localhost:5173 کھولیں:

</div>

```bash
cd frontend
npm install
npm run dev
```

<div dir="rtl">

## یہ کیسے کام کرتا ہے

فائل کو ٹکڑوں میں بانٹا جاتا ہے اور ہر ٹکڑا ایک ویکٹر بن جاتا ہے۔ سوال پوچھنے پر Nexus صرف منتخب دستاویزات میں تلاش کرتا ہے، سب سے قریبی ٹکڑے پرامپٹ میں ڈالتا ہے اور ماڈل کا جواب ساتھ ساتھ دکھاتا ہے۔

## پروجیکٹ کی ساخت

</div>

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

<div dir="rtl">

## لائسنس

[PolyForm Noncommercial 1.0.0](../../LICENSE)۔ آپ غیر تجارتی مقاصد کے لیے یہ کوڈ پڑھ، چلا، سیکھ اور تبدیل کر سکتے ہیں۔ اسے بیچنے یا کسی کمائی والے کام میں استعمال کرنے کے لیے تحریری اجازت ضروری ہے: abudora.dev@gmail.com

مزید دیکھیں: [نوٹس](../../NOTICE.md)، [سیکیورٹی پالیسی](../../SECURITY.md)، [تعاون کی گائیڈ](../../CONTRIBUTING.md) اور [ضابطہ اخلاق](../../CODE_OF_CONDUCT.md)۔ یہ دستاویزات انگریزی میں ہیں۔

</div>
