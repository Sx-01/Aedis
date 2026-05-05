# ◈ AEDIS — British Personal AI Assistant
### v8.0 · The Full Feature Edition

---

## What is Aedis?

Aedis is a personal AI assistant that runs in your terminal. He speaks with a refined British accent, listens to your voice, searches the web, remembers things about you, controls your PC and opens apps — all from a single command line tool.

---

## Requirements

| Tool | Version |
|------|---------|
| Node.js | 18 or higher |
| Python | 3.8 or higher |
| Windows | 10 or 11 |

---

## Installation

### 1. Install Python packages
```cmd
py -m pip install edge-tts vosk sounddevice
```

### 2. Download the Vosk voice model
Go to https://alphacephei.com/vosk/models and download:
```
vosk-model-small-en-us-0.15
```
Extract it into your aedis folder so it looks like this:
```
C:\Users\YourName\aedis\
  ├── aedis.mjs
  ├── listen.py
  ├── memory.json
  └── vosk-model-small-en-us-0.15\
```

### 3. Get your API keys

**Groq API (Free)**
- Sign up at https://console.groq.com
- Create an API key

**Serper API (Free — 2,500 searches/month)**
- Sign up at https://serper.dev
- Copy your API key

---

## Starting Aedis

Open Command Prompt and run:

```cmd
cd C:\Users\YourName\aedis
set GROQ_API_KEY=your_groq_key_here
node aedis.mjs
```

To make the API key permanent so you never have to set it again:
1. Open Start → search **Environment Variables**
2. Click **New** under User Variables
3. Name: `GROQ_API_KEY` / Value: your key
4. Click OK

---

## Voice Commands

### Wake Word
Say any of these to activate Aedis:
```
Hey Aedis
Aedis
Ok Aedis
Yo Aedis
```

### General
```
How are you?
What time is it?
Tell me a joke
My name is John        → Aedis remembers your name
```

### Web Search
```
What's the weather in Accra?
What's the Bitcoin price?
Latest news today
Who won the Champions League?
```

### Open Apps & Websites
```
Open Chrome
Open Spotify
Open Calculator
Open YouTube
Open discord
Open youtube.com
Open netflix.com
```

### PC Controls
```
Volume up
Volume down
Mute
Lock
Shutdown
Restart
Sleep
Abort shutdown
```

### Reminders
```
Remind me in 10 minutes to call John
Remind me in 1 hour to take my medicine
Remind me in 30 seconds to check the oven
```

### Notes
```
Make a note that I have a meeting tomorrow
Show my notes
Read my notes
```

### Memory
```
My name is John           → saves your name
I work as an engineer     → saves your job
Forget everything         → wipes all memory
```

### Voice Controls
```
Wake word off    → listens continuously without wake word
Wake word on     → requires "Hey Aedis" to activate
Mic off          → disables microphone
Mic on           → enables microphone
```

### Exit
```
Bye
Exit
Goodbye
```

---

## File Structure

```
aedis/
  ├── aedis.mjs                    → Main application
  ├── listen.py                    → Vosk voice recognition
  ├── memory.json                  → Your saved memory (auto created)
  └── vosk-model-small-en-us-0.15/ → Voice recognition model
```

---

## Supported Apps

| Say | Opens |
|-----|-------|
| open chrome | Google Chrome |
| open firefox | Mozilla Firefox |
| open edge | Microsoft Edge |
| open spotify | Spotify |
| open discord | Discord |
| open whatsapp | WhatsApp |
| open vscode | Visual Studio Code |
| open word | Microsoft Word |
| open excel | Microsoft Excel |
| open notepad | Notepad |
| open calculator | Calculator |
| open explorer | File Explorer |
| open task manager | Task Manager |
| open vlc | VLC Media Player |
| open zoom | Zoom |
| open teams | Microsoft Teams |
| open telegram | Telegram |
| open steam | Steam |

---

## Powered By

| Service | Purpose | Cost |
|---------|---------|------|
| Groq | AI brain (llama-3.3-70b) | Free |
| Serper | Google web search | Free (2,500/month) |
| Edge TTS | British voice output | Free |
| Vosk | Voice recognition | Free & offline |

---

## Troubleshooting

**Vosk model not found**
Make sure the model folder is inside your aedis folder and starts with `vosk-model`.

**API key not set**
Run `set GROQ_API_KEY=your_key_here` before running `node aedis.mjs`.

**Voice is slow**
This is normal on lower end hardware. Vosk processes on your CPU. Close other apps to free up resources.

**App won't open**
Make sure the app is installed. Try typing the exact app name.

**No sound**
Make sure your volume is not muted and edge-tts is installed: `py -m pip install edge-tts`

---

## Tips

- Speak clearly and at normal volume for best voice recognition
- The first session Aedis won't know your name — just tell him
- Memory is saved permanently in `memory.json`
- Say "forget everything" to start fresh
- Keep Command Prompt open while using Aedis

---

*Aedis — Always at your service, sir.*
