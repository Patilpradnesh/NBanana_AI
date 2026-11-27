---
name: YouTube Studio + Claude Chat
overview: Build YouTube Content Studio (Claude + Azure TTS + Deepgram) and Home chat model picker using professional system-level architecture — provider abstraction, registries, pipeline orchestrator, normalized data structures, and capability-aware algorithms.
todos:
  - id: ai-provider-layer
    content: "Phase 4 foundation: BaseProvider, AnthropicProvider, GeminiProvider, providerRegistry, modelRegistry with dynamic Anthropic sync"
    status: pending
  - id: speech-services
    content: "Speech layer: azureSpeechService + deepgramService with normalized AudioResult/TranscriptResult schemas"
    status: pending
  - id: chat-models-api
    content: "GET /api/chat/models + POST /api/chat via AnthropicProvider with model validation and retry algorithm"
    status: pending
  - id: home-model-picker
    content: "Home.jsx model picker with grouped dropdown, useReducer chat state, localStorage persistence"
    status: pending
  - id: youtube-pipeline-orchestrator
    content: "YouTubePipelineOrchestrator with stage state machine (script → seo → tts) and youtubeSchemas validation"
    status: pending
  - id: youtube-routes-controllers
    content: "Refactor youtubeController + add /tts, /transcribe, /voice-to-script, /pipeline routes"
    status: pending
  - id: youtube-studio-ui
    content: "YouTubeStudio.jsx with pipeline state context, Voiceover/Voice-to-Script/Pipeline tabs, Send to Voiceover"
    status: pending
isProject: false
---

# YouTube Content Studio + Home Chat Model Picker

## Design principle: professional system-level development

This implementation follows **industry-standard layered architecture** already defined in [NANOBANANA_MASTER_ROADMAP.md](NANOBANANA_MASTER_ROADMAP.md) Phases 4–5. We do not bolt on flat service files — we build proper abstractions, data structures, and algorithms so the system scales when you add OpenAI, database persistence, or more features later.

---

## Layered architecture

```mermaid
flowchart TB
  subgraph presentation [Presentation Layer]
    HomeUI["Home.jsx"]
    YouTubeUI["YouTubeStudio.jsx"]
    ModelPicker["ModelPicker component"]
    PipelineCtx["YouTubePipelineContext"]
  end

  subgraph api [API Layer]
    ChatRoutes["chatRoutes.js"]
    YouTubeRoutes["youtubeRoutes.js"]
    Validate["validateRequest + youtubeSchemas"]
  end

  subgraph application [Application Layer]
    ChatCtrl["chatController"]
    YouTubeCtrl["youtubeController"]
    PipelineOrch["YouTubePipelineOrchestrator"]
    ModelSelector["modelSelector.js"]
  end

  subgraph domain [Domain / Service Layer]
    ProviderReg["providerRegistry"]
    ModelReg["modelRegistry"]
    AnthropicProv["AnthropicProvider"]
    GeminiProv["GeminiProvider"]
    AzureSpeech["azureSpeechService"]
    DeepgramSTT["deepgramService"]
  end

  subgraph external [External APIs]
    AnthropicAPI["Anthropic"]
    AzureAPI["Azure Speech"]
    DeepgramAPI["Deepgram"]
  end

  HomeUI --> ModelPicker
  YouTubeUI --> PipelineCtx
  HomeUI --> ChatRoutes
  YouTubeUI --> YouTubeRoutes
  ChatRoutes --> Validate --> ChatCtrl
  YouTubeRoutes --> Validate --> YouTubeCtrl
  YouTubeCtrl --> PipelineOrch
  ChatCtrl --> ModelSelector --> ProviderReg
  PipelineOrch --> AnthropicProv
  PipelineOrch --> AzureSpeech
  PipelineOrch --> DeepgramSTT
  ProviderReg --> AnthropicProv
  ProviderReg --> GeminiProv
  ModelReg --> AnthropicProv
  AnthropicProv --> AnthropicAPI
  AzureSpeech --> AzureAPI
  DeepgramSTT --> DeepgramAPI
```

**Rule:** Controllers never call external APIs directly. All AI goes through `ProviderRegistry`; all speech goes through dedicated speech services; all multi-step YouTube work goes through `YouTubePipelineOrchestrator`.

---

## Part 0: Core data structures (schemas)

Create [Backend/src/schemas/](Backend/src/schemas/) — single source of truth for request/response shapes.

### `chatSchemas.js`

```js
// ChatMessage: { role: 'user'|'assistant', content: string, timestamp: ISO8601 }
// ChatRequest:  { message: string, model?: string, history?: ChatMessage[] }
// ChatResponse: { content: string, model: string, provider: 'anthropic' }
// ModelInfo:    { id, displayName, tier, maxInputTokens, capabilities: { vision, thinking, pdf } }
```

### `youtubeSchemas.js`

```js
// YouTubeScriptRequest:  { topic, duration, style, language, model? }
// TTSRequest:            { text, voice?, language? }
// TranscribeRequest:     { audio buffer, mimeType }
// PipelineRequest:       { topic, language, voice?, model?, stages?: ['script','titles','seo','tts'] }
// PipelineResult:        { script, titles, description, tags, hashtags, audioUrl?, stageStatus: Record }
// AudioResult:           { buffer, mimeType, durationMs }
// TranscriptResult:      { text, confidence, words? }
```

Validation middleware uses these schemas before controllers run — reject malformed input early with `400 VALIDATION_ERROR`.

---

## Part 1: AI Provider layer (Phase 4 — not shortcuts)

### Folder structure

```
Backend/src/services/ai/
├── providers/
│   ├── BaseProvider.js          ← abstract interface (from roadmap)
│   ├── GeminiProvider.js        ← wraps existing geminiService logic
│   └── AnthropicProvider.js     ← full implementation (not stub)
├── registry/
│   ├── providerRegistry.js      ← singleton, server + user key instances
│   └── modelRegistry.js         ← static metadata + dynamic Anthropic sync
├── selection/
│   └── modelSelector.js         ← capability-aware model selection algorithm
└── index.js
```

### `AnthropicProvider` (implements `BaseProvider`)

Methods:
- `listModels()` → calls `GET /v1/models`, normalizes to `ModelInfo[]`
- `generateText(prompt, { model, maxTokens, temperature })` → Messages API
- `generateStructuredOutput(prompt, schema, { model })` → JSON mode for YouTube SEO/script packages
- `testConnection()` → cheap validation call

**Retry algorithm** (shared utility in [Backend/src/utils/retryWithBackoff.js](Backend/src/utils/retryWithBackoff.js)):
- Max 3 attempts, exponential backoff (1.5s → 3s → 6s)
- Retry only on 429, 503, network timeout
- Fail fast on 401 (invalid key), 400 (bad model)

### `modelRegistry.js` — hybrid static + dynamic

**Algorithm: `syncAnthropicModels()`**
1. Fetch live list from `AnthropicProvider.listModels()`
2. Merge with static capability metadata (tier labels, feature tags)
3. Classify tier using model id pattern: `haiku` → Fast, `sonnet` → Balanced, `opus` → MostCapable
4. Sort within tier: `created_at` descending (newest first)
5. Cache result in memory with 15-minute TTL (avoid hammering Anthropic on every page load)
6. Return grouped structure:

```js
{
  groups: [
    { id: 'most_capable', label: 'Most Capable', models: ModelInfo[] },
    { id: 'balanced',     label: 'Balanced',     models: ModelInfo[] },
    { id: 'fast',         label: 'Fast',         models: ModelInfo[] }
  ],
  all: ModelInfo[],
  defaultModelId: string
}
```

### `modelSelector.js` — selection algorithm

Priority order (from roadmap Phase 5):
1. User explicitly selected `model` → validate it exists in registry, use it
2. Feature default (e.g. YouTube script → Sonnet tier)
3. Fallback to `ANTHROPIC_DEFAULT_MODEL` from env
4. Throw `MODEL_NOT_AVAILABLE` if invalid

---

## Part 2: Speech services (separate from LLM providers)

Azure TTS and Deepgram STT are **not** LLM providers — they live in their own layer:

```
Backend/src/services/speech/
├── azureSpeechService.js    ← synthesize(text, voice) → AudioResult
└── deepgramService.js       ← transcribe(buffer, mimeType) → TranscriptResult
```

This separation keeps the provider abstraction clean: LLM providers handle text/reasoning; speech services handle audio I/O.

---

## Part 3: YouTube Pipeline Orchestrator

Create [Backend/src/services/youtube/YouTubePipelineOrchestrator.js](Backend/src/services/youtube/YouTubePipelineOrchestrator.js).

### Stage state machine

```mermaid
stateDiagram-v2
  [*] --> Idle
  Idle --> ScriptGen: start(topic)
  ScriptGen --> TitlesSEO: script_done
  TitlesSEO --> TTS: seo_done
  TTS --> Complete: audio_done
  ScriptGen --> Failed: error
  TitlesSEO --> Failed: error
  TTS --> Failed: error
  Failed --> Idle: reset
  Complete --> [*]
```

### Pipeline algorithm

```js
async runPipeline({ topic, language, model, voice, stages }) {
  const result = { stageStatus: {}, data: {} };

  if (stages.includes('script')) {
    result.stageStatus.script = 'running';
    result.data.script = await anthropic.generateStructuredOutput(SCRIPT_PROMPT, SCRIPT_SCHEMA, { model });
    result.stageStatus.script = 'done';
  }

  // titles + seo can run in parallel once script exists
  if (stages.includes('titles') || stages.includes('seo')) {
    const [titles, seo] = await Promise.all([...]);
    Object.assign(result.data, { titles, tags: seo.tags, hashtags: seo.hashtags });
  }

  if (stages.includes('tts') && result.data.script) {
    result.data.audio = await azureSpeech.synthesize(result.data.script, { voice });
  }

  return result;
}
```

**Voice-to-script algorithm:**
1. `deepgram.transcribe(audioBuffer)` → raw transcript
2. `anthropic.generateText(EXPAND_PROMPT + transcript)` → polished YouTube script
3. Return `{ transcript, script }` — two distinct fields, never conflate

Controllers stay thin: validate input → call orchestrator → return via `responseHelper.success()`.

---

## Part 4: Home page chat — all Claude models

### Backend

| Route | Handler |
|-------|---------|
| `GET /api/chat/models` | Returns grouped models from `modelRegistry.syncAnthropicModels()` |
| `POST /api/chat` | `{ message, model?, history? }` → `modelSelector` → `AnthropicProvider.generateText()` |

Chat controller passes **conversation history** (last 10 messages) to Claude Messages API for multi-turn context — not single-shot prompts.

### Frontend — professional component split

Extract from [frontend/src/pages/Home.jsx](frontend/src/pages/Home.jsx):

| File | Responsibility |
|------|----------------|
| [frontend/src/components/chat/ModelPicker.jsx](frontend/src/components/chat/ModelPicker.jsx) | Grouped dropdown, capability badges, loading/error states |
| [frontend/src/hooks/useChat.js](frontend/src/hooks/useChat.js) | `useReducer` for messages + selected model + send logic |
| [frontend/src/services/chatService.js](frontend/src/services/chatService.js) | API calls: `fetchModels()`, `sendMessage()` |
| [frontend/src/constants/modelTiers.js](frontend/src/constants/modelTiers.js) | Tier labels, localStorage key |

### `useChat` state structure

```js
state = {
  messages: [{ id, role, content, model?, timestamp }],
  selectedModelId: string,
  availableModels: { groups, all, defaultModelId },
  status: 'idle' | 'loading' | 'models_loading' | 'error',
  error: string | null
}
```

Actions: `LOAD_MODELS`, `SELECT_MODEL`, `SEND_MESSAGE`, `RECEIVE_REPLY`, `SET_ERROR`

Model selection persisted in `localStorage('nb_claude_model')`. On load, validate saved model still exists in fetched list; else fall back to default.

---

## Part 5: YouTube Studio UI — pipeline state

Refactor [frontend/src/pages/YouTubeStudio.jsx](frontend/src/pages/YouTubeStudio.jsx) with:

### `YouTubePipelineContext` (React Context + useReducer)

```js
pipelineState = {
  topic: '',
  script: '',
  titles: [],
  description: '',
  tags: [],
  audioUrl: null,
  activeTab: 'script',
  stageStatus: { script: 'idle', seo: 'idle', tts: 'idle' }
}
```

Actions: `SET_SCRIPT`, `SEND_TO_VOICEOVER`, `SET_AUDIO`, `RUN_PIPELINE`, `SET_TAB`

**"Send to Voiceover"** = dispatch `SET_SCRIPT` + `SET_TAB('voiceover')` — no duplicate state, single source of truth.

New tabs: **Voiceover**, **Voice to Script**, **Full Pipeline** (alongside existing Gemini-era tabs, migrated to Claude).

Remove Gemini API key UI from YouTube Studio — server-side keys only.

---

## Part 6: Environment and config

[Backend/.env.example](Backend/.env.example):

```
ANTHROPIC_API_KEY=sk-ant-...
ANTHROPIC_DEFAULT_MODEL=claude-sonnet-4-20250514
AZURE_SPEECH_KEY=...
AZURE_SPEECH_REGION=eastus
AZURE_SPEECH_VOICE=en-US-JennyNeural
DEEPGRAM_API_KEY=...
MODEL_CACHE_TTL_MS=900000
```

[Backend/src/config/index.js](Backend/src/config/index.js): typed config object, no magic strings in services.

---

## Part 7: What stays on Gemini (unchanged this phase)

Feature pages using [ChatUI.jsx](frontend/src/components/ChatUI.jsx) continue via `GeminiProvider` until Phase 4 migration completes for those controllers. Home chat and YouTube Studio use `AnthropicProvider`.

---

## File change summary

| Action | Path |
|--------|------|
| Create | `Backend/src/services/ai/providers/BaseProvider.js` |
| Create | `Backend/src/services/ai/providers/AnthropicProvider.js` |
| Create | `Backend/src/services/ai/providers/GeminiProvider.js` |
| Create | `Backend/src/services/ai/registry/providerRegistry.js` |
| Create | `Backend/src/services/ai/registry/modelRegistry.js` |
| Create | `Backend/src/services/ai/selection/modelSelector.js` |
| Create | `Backend/src/services/speech/azureSpeechService.js` |
| Create | `Backend/src/services/speech/deepgramService.js` |
| Create | `Backend/src/services/youtube/YouTubePipelineOrchestrator.js` |
| Create | `Backend/src/schemas/chatSchemas.js` |
| Create | `Backend/src/schemas/youtubeSchemas.js` |
| Create | `Backend/src/utils/retryWithBackoff.js` |
| Create | `frontend/src/components/chat/ModelPicker.jsx` |
| Create | `frontend/src/hooks/useChat.js` |
| Create | `frontend/src/services/chatService.js` |
| Create | `frontend/src/contexts/YouTubePipelineContext.jsx` |
| Update | `Backend/src/controllers/chatController.js` |
| Update | `Backend/src/controllers/youtubeController.js` |
| Update | `Backend/src/routes/chatRoutes.js` |
| Update | `Backend/src/routes/youtubeRoutes.js` |
| Update | `frontend/src/pages/Home.jsx` |
| Update | `frontend/src/pages/YouTubeStudio.jsx` |
| Install | `@anthropic-ai/sdk`, `@deepgram/sdk` |

---

## Prerequisites

Add to local `Backend/.env` (never commit):
- `ANTHROPIC_API_KEY`
- `AZURE_SPEECH_KEY` + `AZURE_SPEECH_REGION`
- `DEEPGRAM_API_KEY`

---

## Verification checklist

- Provider layer: AnthropicProvider passes `testConnection()` with valid key
- Model registry: returns grouped, sorted models; cache TTL works
- Model selector: rejects invalid model IDs with clear error
- Home chat: all API-accessible Claude models in dropdown; selection persists
- Chat: multi-turn history sent correctly to Claude
- YouTube pipeline: stages run in order; parallel SEO step works
- Voice-to-script: transcript and expanded script returned as separate fields
- TTS: playable + downloadable audio
- Retry: 429/503 retried; 401 fails immediately
- Gemini feature pages still work via GeminiProvider
