# Changes Summary

This document summarizes the current implementation of the AI Driven Public Health Chatbot for Disease Awareness.

## What the app currently does

- Presents a full-screen health chatbot UI with a header, disclaimer banner, sidebar, and main chat area.
- **Multilingual Support (English, Hindi, Tamil, Telugu)**:
  - Language switcher in the Header allowing instant switching between English, हिन्दी (Hindi), தமிழ் (Tamil), and తెలుగు (Telugu).
  - All UI elements (header, sidebar topics, symptom checker, medical disclaimer, inputs, and placeholders) are fully localized.
  - Instructs Google Gemini API to formulate responses natively in the selected language using respective native scripts (Devanagari, Tamil, Telugu) and appropriate terminology.
- **Nearby Hospital & Emergency Locator**:
  - Accesses user's GPS coordinates via browser geolocation (`navigator.geolocation.getCurrentPosition`).
  - Calculates real-time distance in kilometers using the Haversine formula.
  - Provides a dedicated "Nearby Hospitals" modal with filters for 24/7 Emergency, Government, and Private facilities.
  - Generates direct Google Maps turn-by-turn navigation links (`https://www.google.com/maps/dir/`).
  - Provides 1-tap emergency dial buttons for local hospital contact and national helplines: 112 (National Emergency), 108 (Ambulance), and 14416 (Tele-MANAS Mental Health Helpline).
  - Allows manual city/area search if GPS permission is denied.
- **Hybrid AI Flow**:
  - Connects to Google Gemini API via Vite dev-server proxy and OpenAI-compatible endpoint.
  - Automatically checks `VITE_GEMINI_API_KEY` / `GEMINI_API_KEY`.
  - Displays dynamic status indicators in the UI showing whether Gemini AI is connected or in offline knowledge base mode.
  - Falls back to a local knowledge base if the remote request fails or if no API key is provided.

## Main implementation areas

- `src/i18n/translations.ts` contains comprehensive translations and topics for English, Hindi, Tamil, and Telugu.
- `src/services/hospitalService.ts` handles geolocation acquisition, Haversine distance computation, and hospital retrieval.
- `src/components/HospitalModal.tsx` renders the nearby healthcare facilities locator and emergency helplines.
- `src/components/Header.tsx` provides the language dropdown selector, hospital locator button, and live AI connection status.
- `src/components/Sidebar.tsx` renders localized health topics and quick emergency access cards.
- `src/components/ChatWindow.tsx` handles localized chat inputs, symptom checker guidance, and dynamic messaging.
- `src/services/aiService.ts` directs multilingual prompts to the Gemini model with model fallback.
- `src/types/index.ts` defines shared TypeScript interfaces including `Language` and `Hospital`.
- `vercel.json` and `vite.config.ts` configure local and production API reverse-proxying.
