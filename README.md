# SONIQ — AI-Powered Worker Protection and Assistance System

> *Every Voice Matters. Every Worker Matters.*

Hackathon frontend prototype featuring **ECHO**, a multilingual voice-first safety guidance assistant (Telugu, Tenglish, English), high-risk safety session monitoring, emergency SOS / hazard reporting, worker support resources, and a visually distinct Safety Officer Command Dashboard.

## Key Features

- **Worker Application (Warm Off-White Industrial Daylight UI)**
  - **Worker Home Dashboard**: SONIQ & ECHO branding, live safety status card, primary actions, and recent reports summary.
  - **ECHO Voice Assistant**: Microphone interface powered by the browser Web Speech API (`SpeechRecognition` & `SpeechSynthesis` where supported), Telugu / Tenglish / English language switcher, text input fallback, quick safety prompts, and saved conversation history.
  - **Safety Session**: Work zone, high-risk activity, and duration selection with live check-in countdown, functional **Check In Now** button, and a **Simulate Missed Check-In (Demo)** control.
  - **Emergency Assistance**: Simulated SOS alert panel and validated hazard reporting form with immediate category-specific safety guidance.
  - **Worker Support**: Two editable emergency contact records, safety guidelines, general welfare scheme overview, insurance guidance, and an interactive documentation checklist.

- **Safety Officer Dashboard (Dark Charcoal/Navy Command UI)**
  - Shared `localStorage` state (and cross-tab sync via the `storage` event) so worker hazard reports, SOS alerts, and missed check-in escalations appear immediately.
  - Active sessions table, missed check-in alert rail with timer reset, open incident triage (Acknowledge / Resolve + officer response notes), worker status roster, and filterable historical reports archive.

## Prototype Transparency

- All records are **simulated demonstration data** persisted in browser `localStorage` (`soniq_prototype_state_v1`).
- No backend servers, paid APIs, API keys, or offline AI models are required or claimed.
- **No real emergency calls or SMS messages are sent** by SOS or contact buttons.
- ECHO uses rule-based local safety guidance paired with browser speech APIs where available.

## Running Locally

```bash
npm install
npm run dev
```

To build for production:

```bash
npm run build
npm run preview
```
