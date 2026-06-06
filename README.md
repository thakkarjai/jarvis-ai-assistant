# J.A.R.V.I.S — AI Voice Assistant for macOS

> Just A Rather Very Intelligent System

A voice-controlled AI assistant for macOS inspired by Iron Man's J.A.R.V.I.S. Speak to it, it listens, executes system commands or answers using AI, and responds back in voice.

![Platform](https://img.shields.io/badge/Platform-macOS-black) ![Node](https://img.shields.io/badge/Node.js-18+-green) ![AI](https://img.shields.io/badge/AI-Llama3_70B-blue) ![License](https://img.shields.io/badge/License-MIT-yellow)

---

## Demo

Say **"Hi Jarvis"** followed by any command:

| Voice Command | Action |
|---|---|
| "Hi Jarvis, open Spotify" | Opens Spotify app |
| "Hi Jarvis, open github.com" | Opens GitHub in browser |
| "Hi Jarvis, set volume to 70" | Sets Mac volume to 70% |
| "Hi Jarvis, system status" | Reports battery, volume, time |
| "Hi Jarvis, what is machine learning?" | AI answers the question |
| "Hi Jarvis, tell me a joke" | AI tells a joke |
| "Hi Jarvis, open Visual Studio Code" | Opens VS Code |
| "Hi Jarvis, mute" | Mutes system volume |

---

## Features

- 🎤 **Wake word detection** — only activates on "Hi Jarvis"
- 🤖 **AI-powered responses** — Llama 3 70B via Groq API
- 🖥️ **macOS system control** — volume, app launching via AppleScript
- 🌐 **Web launcher** — open any website by voice
- 🔊 **Voice responses** — Jarvis speaks back using Web Speech API
- 🛑 **Start / Stop control** — full control over listening state
- 🔴 **Iron Man HUD UI** — animated red dashboard interface
- 💬 **Conversation memory** — remembers last 10 messages for context

---

## Architecture
Voice Input (Web Speech API)
↓
Wake Word Detection ("Hi Jarvis")
↓
POST /api/command → Express Server
↓
Command Router
↙           ↘
System Command    AI Question
(AppleScript)    (Groq API → Llama 3)
↘           ↙
Voice Response (SpeechSynthesis)
↓
Auto-restart listening

---

## Tech Stack

| Layer | Technology | Why |
|---|---|---|
| Backend | Node.js + Express | Fast, non-blocking I/O |
| AI | Groq API — Llama 3 70B | Free tier, fast inference |
| Voice Input | Web Speech API | Browser-native, zero dependencies |
| Voice Output | SpeechSynthesis API | Browser-native, zero dependencies |
| System Control | AppleScript via child_process | Native macOS automation |
| Frontend | Vanilla HTML/CSS/JS | No framework overhead |
| Config | dotenv | Secure API key management |

---

## Setup

### Prerequisites
- Node.js 18+
- macOS
- Chrome browser
- Free [Groq API key](https://console.groq.com)

### Installation

```bash
git clone https://github.com/thakkarjai/jarvis-ai-assistant
cd jarvis-ai-assistant
npm install
cp .env.example .env
```

Open `.env` and add your Groq API key:
GROQ_API_KEY=your_key_here

### Run

```bash
npm start
```

Open **http://localhost:3000** in Chrome, click **START** and say **"Hi Jarvis"**

---

## Project Structure
jarvis/
├── server.js          # Express server, command router, Groq AI, AppleScript
├── public/
│   └── index.html     # Frontend HUD, Web Speech API, voice pipeline
├── .env               # API keys (never committed)
├── .env.example       # Template for required environment variables
├── .gitignore         # Files excluded from Git
├── package.json       # Project config and dependencies
└── README.md          # You are here

---

## Key Engineering Decisions

**Hybrid command router** — system commands like open app and set volume are handled locally via AppleScript without any API call. Only conversational queries hit the Groq API. This minimizes latency and API costs.

**Client-side conversation history** — since LLM APIs are stateless, the browser maintains a rolling window of the last 10 messages and sends it with every request, giving Jarvis conversational memory.

**Autoplay policy handling** — browsers block audio until user interaction. The START button serves as the required user gesture, after which both speech recognition and synthesis work freely.

**Wake word filtering** — uses string matching to detect "Hi Jarvis" and strips it along with polite prefixes like "can you" before sending the clean command to the router.

**dotenv for secrets** — API key stored in .env file which is gitignored, following industry standard secret management practices.

---

## Voice Commands Reference

### System Control
- "Hi Jarvis, open [app name]" — opens any Mac app
- "Hi Jarvis, open [website]" — opens any website in browser
- "Hi Jarvis, set volume to [0-100]" — sets system volume
- "Hi Jarvis, mute" — mutes system audio
- "Hi Jarvis, unmute" — unmutes system audio
- "Hi Jarvis, system status" — reports battery, volume, time

### AI Powered
- "Hi Jarvis, what is [anything]" — answers any question
- "Hi Jarvis, explain [topic]" — detailed explanation
- "Hi Jarvis, tell me a joke" — tells a joke
- "Hi Jarvis, write code for [task]" — generates code

---

## Roadmap

- [ ] MCP (Model Context Protocol) integration for plug-and-play external services
- [ ] Google Calendar — "Hi Jarvis, what is on my schedule today?"
- [ ] Gmail — "Hi Jarvis, read my latest emails"
- [ ] Spotify API — search and play songs by name
- [ ] WhatsApp messaging via contact name
- [ ] Google Maps — real-time traffic and travel time
- [ ] Porcupine wake word for true always-on listening

---

## License

MIT
