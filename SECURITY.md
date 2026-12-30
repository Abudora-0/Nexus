# Security Policy

## Supported versions

Only the latest code on `main` and the current live deployment get fixes.

## Reporting a vulnerability

Please do not open a public issue for a security problem. Email abudora.dev@gmail.com with the subject "Security: Nexus" and include:

- what you found and why it matters
- steps to reproduce it
- the URL or commit you tested

You should get a reply within 7 days. Please give a fix a reasonable time to ship before sharing details publicly. Test only with your own accounts and data.

## Notes for this project

- `GROQ_API_KEY` and `GEMINI_API_KEY` belong in `backend/.env` or the host's dashboard and never in git.
- The hosted demo has no accounts. Documents stay in your browser's storage, but the passages needed to answer a question are sent to Groq, so do not upload anything private.
