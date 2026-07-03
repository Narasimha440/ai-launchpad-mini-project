# Gemini Chatbot Interface

A full-stack chatbot web interface with a Node.js backend proxy for the Gemini API.

## Features

- Chat message box with Send button
- Enter key sends messages
- Shift + Enter adds a new line
- Chatbot and user profile pictures
- Scrollable chat window
- Light mode and dark mode
- Line-by-line typing effect
- Backend Gemini API integration
- API key kept out of frontend code

## Project Files

```text
GeminiChatbot/
  index.html      Frontend markup
  style.css       Chat UI styling
  script.js       Frontend chat logic
  server.js       Node.js backend and Gemini API proxy
  package.json    Start script
  .env            Your private local API key file
  .env.example    Example environment file
```

## Setup

Create a `.env` file in this folder:

```text
GEMINI_API_KEY=your_gemini_api_key_here
GEMINI_MODEL=gemini-3.5-flash
```

Do not put your API key inside `index.html` or `script.js`. Browser code is visible to users.

## Run

Open PowerShell in the project folder:

```powershell
cd C:\Users\naras\Documents\Codex\2026-07-03\you-are-a-full-stack-web\outputs\GeminiChatbot
npm start
```

Then open:

```text
http://localhost:3000
```

## Run On Another Port

If port `3000` is busy:

```powershell
$env:PORT="3001"
npm start
```

Then open:

```text
http://localhost:3001
```

## Stop The Server

In the running terminal, press:

```text
Ctrl + C
```

Or stop all Node processes:

```powershell
Get-Process node | Stop-Process
```

## Troubleshooting

### EADDRINUSE

Port `3000` is already being used. Stop the old server or run on a different port.

### Missing GEMINI_API_KEY

Make sure `.env` exists and contains:

```text
GEMINI_API_KEY=your_gemini_api_key_here
```

Restart the server after editing `.env`.

### Quota Exhausted

If Gemini says quota is exhausted or unavailable, the Google AI Studio project behind your key has no available quota for that model. Try:

- Check billing/free-tier access in Google AI Studio
- Create a new API key in a project with available Gemini quota
- Change `GEMINI_MODEL` in `.env`
- Wait for the retry time shown by Gemini

## Security Note

Treat your Gemini API key like a password. If you pasted it somewhere public or shared it accidentally, rotate the key in Google AI Studio.
