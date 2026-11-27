# NanoBanana AI — Master Development Roadmap
> Version: 1.0 | Status: ACTIVE | Last Updated: 2026-08-17
> **Instructions for Agent:** Read every section fully before starting. Follow phases in order.
> Do NOT skip steps. Do NOT implement future phases early. Tick off each checkbox as completed.

---

## HOW TO USE THIS DOCUMENT

- Each phase has **STATUS** field — change it as you work: `[ NOT STARTED ]` → `[ IN PROGRESS ]` → `[ DONE ]`
- Each task has a checkbox `[ ]` — mark `[x]` when complete
- Every file that must be created or modified is explicitly listed with its **exact path**
- Every npm package to install is listed with the **exact install command**
- Never guess — if a detail is missing, stop and ask the human before proceeding
- After completing each phase, report back: what was done, what files were changed, any issues found

---

## CURRENT STATE OF THE CODEBASE (as of Phase 0)

```
NBanana_AI/
├── Backend/
│   ├── .env                          ← ⚠️ EXPOSED IN GIT — fix immediately
│   ├── index.js                      ← entry point, cors open wildcard
│   ├── package.json
│   ├── photoTransformOptions.js      ← dead code, not imported anywhere
│   ├── controllers/
│   │   └── NBController.js           ← all AI logic dumped here
│   └── routes/
│       └── NBRoutes.js
│
└── frontend/
    ├── .env                          ← ⚠️ EXPOSED IN GIT — fix immediately
    ├── src/
    │   ├── App.jsx
    │   ├── index.css
    │   ├── main.jsx
    │   ├── components/
    │   │   ├── ChatUI.jsx            ← reusable, good — keep it
    │   │   ├── Footer.jsx
    │   │   └── Navbar.jsx
    │   └── pages/
    │       ├── About.jsx             ← stub, just says "About"
    │       ├── CartoonStory.jsx
    │       ├── Error.jsx
    │       ├── GenerateAD.jsx        ← hardcoded 'Your Brand'
    │       ├── GenerateAnimation.jsx
    │       ├── GenerateImg.jsx
    │       ├── Home.jsx              ← BUG: reads res.data.response, backend returns res.data.data
    │       └── TransformPhoto.jsx    ← hardcoded 'Victorian era', 'vintage'
```

### Known Bugs (fix in Phase 1)
| # | Bug | File | Fix |
|---|-----|------|-----|
| 1 | Chat response never displays | `frontend/src/pages/Home.jsx` line ~55 | Change `res.data.response` → `res.data.data` |
| 2 | Hardcoded brand name | `frontend/src/pages/GenerateAD.jsx` | Remove `brand: 'Your Brand'`, use user input |
| 3 | Hardcoded era/style | `frontend/src/pages/TransformPhoto.jsx` | Add era/style input fields, remove hardcoded values |
| 4 | Dead file | `Backend/photoTransformOptions.js` | Delete this file |
| 5 | CORS wildcard open | `Backend/index.js` | Restrict to `process.env.FRONTEND_URL` |
| 6 | .env in git | Root `.gitignore` | Add proper gitignore, rotate API keys |
| 7 | Placeholder user | `frontend/src/components/Navbar.jsx` | Remove `user@example.com` placeholder |
| 8 | About page stub | `frontend/src/pages/About.jsx` | Build real About page |
| 9 | No error handling | All controllers | Add try/catch with standard error format |
| 10 | No input validation | All routes | Add validation middleware |

---

## PHASE OVERVIEW

| Phase | Name | Status | Priority |
|-------|------|--------|----------|
| 1 | Foundation & Bug Fixes | [ DONE ] | 🔴 CRITICAL — do first |
| 2 | Authentication System | [ DONE ] | 🔴 CRITICAL |
| 3 | Database Integration | [ IN PROGRESS ] | 🔴 CRITICAL |
| 4 | Provider Architecture | [ NOT STARTED ] | 🟠 HIGH |
| 5 | AI Orchestrator | [ NOT STARTED ] | 🟠 HIGH |
| 6 | Settings System | [ NOT STARTED ] | 🟠 HIGH |
| 7 | AI Workspace UI | [ NOT STARTED ] | 🟡 MEDIUM |
| 8 | Projects & Artifacts | [ NOT STARTED ] | 🟡 MEDIUM |
| 9 | Advanced AI Features | [ NOT STARTED ] | 🟢 LATER |
| 10 | Production & Testing | [ NOT STARTED ] | 🟢 LATER |

---

---

# PHASE 1 — FOUNDATION & BUG FIXES

**STATUS:** [ DONE ]
**Goal:** Clean, secure, restructured codebase with all bugs fixed.
**Estimated Time:** 1–2 days
**Must complete before:** Phase 2

---

## 1.1 — Security: Fix Exposed Credentials

### Step 1: Create root .gitignore
**File to CREATE:** `NBanana_AI/.gitignore`
```
# Environment files — NEVER commit these
.env
.env.local
.env.development
.env.production
*.env

# Node modules
node_modules/
Backend/node_modules/
frontend/node_modules/

# Build output
frontend/dist/
frontend/build/

# Logs
*.log
npm-debug.log*

# OS files
.DS_Store
Thumbs.db

# IDE
.vscode/
.idea/
```

### Step 2: Remove .env files from git history
Run these commands in terminal from the repo root:
```bash
git rm --cached Backend/.env
git rm --cached frontend/.env
git add .gitignore
git commit -m "security: remove exposed env files from tracking"
git push
```

### Step 3: Create example env files (safe to commit)
**File to CREATE:** `Backend/.env.example`
```env
# Copy this file to .env and fill in your values
# NEVER commit .env itself

PORT=5000
FRONTEND_URL=http://localhost:5173
NANO_BANANA_API_KEY=your-gemini-api-key-here
NODE_ENV=development

# Phase 2 additions (add when implementing auth)
# JWT_SECRET=generate-a-long-random-string-here
# JWT_EXPIRES_IN=7d

# Phase 3 additions (add when implementing database)
# DATABASE_URL=postgresql://user:password@localhost:5432/nanobanana
```

**File to CREATE:** `frontend/.env.example`
```env
# Copy this file to .env and fill in your values
VITE_API_URL=http://localhost:5000
```

### Step 4: Rotate your Gemini API Key
- [ ] Go to https://aistudio.google.com
- [ ] Revoke the current API key (it was exposed in git)
- [ ] Generate a new key
- [ ] Put new key in `Backend/.env` (the real file, NOT committed)

---

## 1.2 — Backend Restructure

### New Backend Folder Structure to Create
```
Backend/
├── .env                          (real file, not committed)
├── .env.example                  (safe to commit)
├── package.json
├── index.js                      ← simplified entry point only
├── src/
│   ├── app.js                    ← express app setup
│   ├── config/
│   │   └── index.js              ← all config from env vars
│   ├── routes/
│   │   ├── index.js              ← route aggregator
│   │   ├── chatRoutes.js
│   │   ├── imageRoutes.js
│   │   ├── animationRoutes.js
│   │   ├── storyRoutes.js
│   │   ├── adRoutes.js
│   │   └── transformRoutes.js
│   ├── controllers/
│   │   ├── chatController.js
│   │   ├── imageController.js
│   │   ├── animationController.js
│   │   ├── storyController.js
│   │   ├── adController.js
│   │   └── transformController.js
│   ├── services/
│   │   └── geminiService.js      ← all Gemini API calls go here
│   ├── middleware/
│   │   ├── errorHandler.js       ← global error handler
│   │   ├── requestLogger.js      ← log every request
│   │   └── validateRequest.js    ← input validation
│   └── utils/
│       ├── logger.js             ← structured logger
│       └── responseHelper.js     ← standard response format
```

### Files to CREATE:

**File:** `Backend/src/config/index.js`
```javascript
// All configuration comes from environment variables
// Never hardcode values here

module.exports = {
  port: process.env.PORT || 5000,
  nodeEnv: process.env.NODE_ENV || 'development',
  frontendUrl: process.env.FRONTEND_URL || 'http://localhost:5173',
  geminiApiKey: process.env.NANO_BANANA_API_KEY,
  
  // Validate required config on startup
  validate() {
    const required = ['NANO_BANANA_API_KEY'];
    const missing = required.filter(key => !process.env[key]);
    if (missing.length > 0) {
      throw new Error(`Missing required environment variables: ${missing.join(', ')}`);
    }
  }
};
```

**File:** `Backend/src/utils/logger.js`
```javascript
// Structured logger — never log API keys or passwords
const isDev = process.env.NODE_ENV !== 'production';

const logger = {
  info: (message, meta = {}) => {
    // Never log sensitive fields
    const safeMeta = sanitize(meta);
    console.log(JSON.stringify({ level: 'info', message, ...safeMeta, timestamp: new Date().toISOString() }));
  },
  error: (message, meta = {}) => {
    const safeMeta = sanitize(meta);
    console.error(JSON.stringify({ level: 'error', message, ...safeMeta, timestamp: new Date().toISOString() }));
  },
  warn: (message, meta = {}) => {
    const safeMeta = sanitize(meta);
    console.warn(JSON.stringify({ level: 'warn', message, ...safeMeta, timestamp: new Date().toISOString() }));
  }
};

// Remove sensitive fields before logging
function sanitize(obj) {
  const SENSITIVE = ['apiKey', 'api_key', 'password', 'token', 'secret', 'authorization', 'key'];
  if (typeof obj !== 'object' || obj === null) return obj;
  const clean = { ...obj };
  SENSITIVE.forEach(field => {
    if (clean[field]) clean[field] = '[REDACTED]';
  });
  return clean;
}

module.exports = logger;
```

**File:** `Backend/src/utils/responseHelper.js`
```javascript
// Standard response format for ALL API responses
// Use these in every controller — never send raw res.json() directly

const success = (res, data, statusCode = 200, meta = {}) => {
  return res.status(statusCode).json({
    success: true,
    data,
    meta: {
      requestId: res.locals.requestId,
      timestamp: new Date().toISOString(),
      ...meta
    }
  });
};

const error = (res, message, statusCode = 500, code = 'INTERNAL_ERROR', meta = {}) => {
  return res.status(statusCode).json({
    success: false,
    error: {
      code,
      message
    },
    meta: {
      requestId: res.locals.requestId,
      timestamp: new Date().toISOString(),
      ...meta
    }
  });
};

module.exports = { success, error };
```

**File:** `Backend/src/middleware/requestLogger.js`
```javascript
const { v4: uuidv4 } = require('uuid');
const logger = require('../utils/logger');

module.exports = (req, res, next) => {
  // Attach unique requestId to every request
  const requestId = uuidv4();
  res.locals.requestId = requestId;
  
  const start = Date.now();
  
  logger.info('Incoming request', {
    requestId,
    method: req.method,
    path: req.path,
    ip: req.ip
    // Do NOT log req.body here — may contain API keys
  });
  
  res.on('finish', () => {
    logger.info('Request completed', {
      requestId,
      method: req.method,
      path: req.path,
      statusCode: res.statusCode,
      durationMs: Date.now() - start
    });
  });
  
  next();
};
```

**File:** `Backend/src/middleware/errorHandler.js`
```javascript
const logger = require('../utils/logger');
const { error: errorResponse } = require('../utils/responseHelper');

// Global error handler — catches all unhandled errors
// Must be registered LAST in express middleware chain
module.exports = (err, req, res, next) => {
  logger.error('Unhandled error', {
    requestId: res.locals.requestId,
    message: err.message,
    stack: process.env.NODE_ENV === 'development' ? err.stack : undefined
  });
  
  // Never expose stack traces to users
  return errorResponse(
    res,
    'An unexpected error occurred. Please try again.',
    500,
    'INTERNAL_ERROR'
  );
};
```

**File:** `Backend/src/middleware/validateRequest.js`
```javascript
const { error } = require('../utils/responseHelper');

// Validate that required fields are present in req.body
// Usage: validateRequest(['message', 'topic'])
const validateRequest = (requiredFields = []) => {
  return (req, res, next) => {
    const missing = requiredFields.filter(field => {
      const value = req.body[field];
      return value === undefined || value === null || value === '';
    });
    
    if (missing.length > 0) {
      return error(
        res,
        `Missing required fields: ${missing.join(', ')}`,
        400,
        'VALIDATION_ERROR'
      );
    }
    
    next();
  };
};

module.exports = { validateRequest };
```

**File:** `Backend/src/services/geminiService.js`
```javascript
// ALL Gemini API calls go through this service
// Never call GoogleGenerativeAI directly from controllers

const { GoogleGenerativeAI } = require('@google/generative-ai');
const config = require('../config');
const logger = require('../utils/logger');

class GeminiService {
  constructor(apiKey) {
    this.apiKey = apiKey || config.geminiApiKey;
    this.client = new GoogleGenerativeAI(this.apiKey);
    this.defaultModel = 'gemini-1.5-flash';
  }

  async generateText(prompt, options = {}) {
    const {
      model = this.defaultModel,
      maxRetries = 2,
      temperature = 0.7
    } = options;

    let delay = 1500;

    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        const genModel = this.client.getGenerativeModel({ model });
        const result = await genModel.generateContent([prompt]);
        const text = result.response.text();
        return this.cleanText(text);
      } catch (err) {
        logger.warn('Gemini API attempt failed', { attempt, error: err.message });

        if (err.message.includes('API_KEY_INVALID') || err.message.includes('401')) {
          throw new Error('INVALID_API_KEY: Your API key could not be authenticated.');
        }

        if (err.message.includes('429')) {
          throw new Error('RATE_LIMITED: Too many requests. Please wait a moment.');
        }

        if ((err.message.includes('503') || err.message.includes('overloaded')) && attempt < maxRetries) {
          await new Promise(r => setTimeout(r, delay));
          delay *= 1.5;
          continue;
        }

        throw new Error(`AI_SERVICE_ERROR: ${err.message}`);
      }
    }
  }

  async generateWithImage(prompt, imageBuffer, mimeType, options = {}) {
    const { model = 'gemini-1.5-flash' } = options;

    try {
      const genModel = this.client.getGenerativeModel({ model });
      const imagePart = {
        inlineData: {
          data: imageBuffer.toString('base64'),
          mimeType
        }
      };
      const result = await genModel.generateContent([prompt, imagePart]);
      return this.cleanText(result.response.text());
    } catch (err) {
      if (err.message.includes('API_KEY_INVALID')) {
        throw new Error('INVALID_API_KEY: Your API key could not be authenticated.');
      }
      throw new Error(`AI_SERVICE_ERROR: ${err.message}`);
    }
  }

  // Remove markdown formatting from AI responses
  cleanText(text) {
    return text
      .replace(/\*\*(.*?)\*\*/g, '$1')
      .replace(/\*(.*?)\*/g, '$1')
      .replace(/#{1,6}\s/g, '')
      .replace(/`{1,3}(.*?)`{1,3}/g, '$1')
      .trim();
  }
}

// Export a singleton using the server API key
// Controllers can also instantiate with a user-provided key
const geminiService = new GeminiService();
module.exports = { GeminiService, geminiService };
```

**File:** `Backend/src/controllers/chatController.js`
```javascript
const { geminiService, GeminiService } = require('../services/geminiService');
const { success, error } = require('../utils/responseHelper');
const logger = require('../utils/logger');

exports.chat = async (req, res) => {
  try {
    const { message, apiKey } = req.body;

    // Use user-provided API key if given, otherwise use server key
    const service = apiKey ? new GeminiService(apiKey) : geminiService;

    const prompt = `You are a helpful AI assistant called NanoBanana. Respond naturally and conversationally to: ${message}
    
Be clear, friendly, and helpful. Do not use markdown formatting.`;

    const response = await service.generateText(prompt);

    return success(res, { type: 'chat', content: response });

  } catch (err) {
    logger.error('Chat controller error', { message: err.message });
    
    if (err.message.startsWith('INVALID_API_KEY')) {
      return error(res, 'Your API key could not be authenticated. Check your settings.', 401, 'INVALID_API_KEY');
    }
    if (err.message.startsWith('RATE_LIMITED')) {
      return error(res, 'Too many requests. Please wait a moment and try again.', 429, 'RATE_LIMITED');
    }
    return error(res, 'The AI service is temporarily unavailable. Please try again.', 503, 'SERVICE_UNAVAILABLE');
  }
};
```

> **NOTE FOR AGENT:** Create similar controller files for each feature:
> - `Backend/src/controllers/imageController.js` — same pattern as chatController
> - `Backend/src/controllers/animationController.js`
> - `Backend/src/controllers/storyController.js`
> - `Backend/src/controllers/adController.js`
> - `Backend/src/controllers/transformController.js`
>
> In each controller: import from `geminiService`, use `success()`/`error()` helpers, handle errors consistently.

**File:** `Backend/src/routes/index.js`
```javascript
const express = require('express');
const router = express.Router();

router.use('/chat',      require('./chatRoutes'));
router.use('/image',     require('./imageRoutes'));
router.use('/animation', require('./animationRoutes'));
router.use('/story',     require('./storyRoutes'));
router.use('/ad',        require('./adRoutes'));
router.use('/transform', require('./transformRoutes'));

// Keep old routes for backward compatibility during migration
// These will be deprecated in Phase 5
router.use('/generate-image',     require('./imageRoutes'));
router.use('/generate-animation', require('./animationRoutes'));
router.use('/cartoon-story',      require('./storyRoutes'));
router.use('/generate-ad',        require('./adRoutes'));
router.use('/transform-photo',    require('./transformRoutes'));

module.exports = router;
```

**File:** `Backend/src/app.js`
```javascript
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const config = require('./config');
const requestLogger = require('./middleware/requestLogger');
const errorHandler = require('./middleware/errorHandler');

// Validate config on startup
config.validate();

const app = express();

// ── Security Headers ──────────────────────────────────────────
app.use(helmet());

// ── CORS — restricted to known frontend URL ───────────────────
app.use(cors({
  origin: config.frontendUrl,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: true
}));

// ── Body Parsing ──────────────────────────────────────────────
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// ── Request Logging ───────────────────────────────────────────
app.use(requestLogger);

// ── Routes ────────────────────────────────────────────────────
app.use('/api', require('./routes/index'));

// ── Health Check ──────────────────────────────────────────────
app.get('/health', (req, res) => {
  res.json({ status: 'ok', service: 'NanoBanana AI', timestamp: new Date().toISOString() });
});

// ── Global Error Handler (must be last) ───────────────────────
app.use(errorHandler);

module.exports = app;
```

**File:** `Backend/index.js` (simplified — just starts the server)
```javascript
const app = require('./src/app');
const config = require('./src/config');
const logger = require('./src/utils/logger');

const server = app.listen(config.port, () => {
  logger.info(`NanoBanana backend running`, { port: config.port, env: config.nodeEnv });
});

// Graceful shutdown
process.on('SIGTERM', () => {
  logger.info('SIGTERM received, shutting down gracefully');
  server.close(() => process.exit(0));
});
```

### npm packages to install for Phase 1
```bash
cd Backend
npm install helmet uuid
npm install --save-dev nodemon
```

---

## 1.3 — Frontend Bug Fixes

### Fix 1: Home.jsx chat response bug
**File to EDIT:** `frontend/src/pages/Home.jsx`
**Find line ~55:**
```javascript
// WRONG — currently in the file:
{ from: 'nano', text: res.data && res.data.response ? res.data.response : "No response from NanoBanana." }

// REPLACE WITH:
{ from: 'nano', text: res.data?.data?.content || res.data?.data || 'Sorry, I could not get a response.' }
```

### Fix 2: GenerateAD.jsx hardcoded brand
**File to EDIT:** `frontend/src/pages/GenerateAD.jsx`
Replace the entire file with a version that has two input fields:
- Brand Name (text input)
- Product Description (text input)
Both values must be sent to the API. Remove the hardcoded `brand: 'Your Brand'`.

### Fix 3: TransformPhoto.jsx hardcoded era/style
**File to EDIT:** `frontend/src/pages/TransformPhoto.jsx`
Add a dropdown for era selection:
- Options: `Victorian Era`, `1920s Glamour`, `Medieval`, `1950s Retro`, `1980s Pop`, `Futuristic`, `Renaissance`, `Wild West`
Add a dropdown for style:
- Options: `Vintage`, `Sepia`, `Artistic`, `Cinematic`, `Oil Painting`, `Watercolor`
Send these selected values to the API. Remove hardcoded `era: 'Victorian era'` and `style: 'vintage'`.

### Fix 4: Navbar placeholder user
**File to EDIT:** `frontend/src/components/Navbar.jsx`
Remove the hardcoded `user@example.com` from the sidebar footer.
Replace with: `Guest User` and a "Sign In" link (the auth link will work after Phase 2).

### Fix 5: About page stub
**File to EDIT:** `frontend/src/pages/About.jsx`
Build a real About page with:
- What NanoBanana AI is
- List of features
- Tech stack used (React, Gemini, Node.js)
- GitHub link
- A "Get Started" button linking to Home

### Fix 6: Delete dead file
**File to DELETE:** `Backend/photoTransformOptions.js`
This file is not imported anywhere. Delete it.

---

## 1.4 — Frontend: Update API Response Handling

After restructuring the backend, all responses now follow:
```json
{ "success": true, "data": { "type": "chat", "content": "..." } }
```

**File to UPDATE:** `frontend/src/components/ChatUI.jsx`

Find where it reads the response (around line 120-130):
```javascript
const content = response.data.data || response.data.body || response.data.response || 'Generated successfully!';
```

Update to:
```javascript
const content = response.data?.data?.content 
  || response.data?.data 
  || 'Generated successfully!';
```

Also update the error handling to read:
```javascript
const errorMsg = error.response?.data?.error?.message 
  || error.response?.data?.message 
  || 'Something went wrong. Please try again.';
```

---

## 1.5 — Phase 1 Checklist

- [x] `.gitignore` created at repo root
- [x] `.env` files removed from git tracking
- [x] `.env.example` files created (safe to commit)
- [x] Gemini API key rotated (new key, old one revoked)
- [x] `Backend/photoTransformOptions.js` deleted
- [x] `Backend/src/config/index.js` created
- [x] `Backend/src/utils/logger.js` created
- [x] `Backend/src/utils/responseHelper.js` created
- [x] `Backend/src/middleware/requestLogger.js` created
- [x] `Backend/src/middleware/errorHandler.js` created
- [x] `Backend/src/middleware/validateRequest.js` created
- [x] `Backend/src/services/geminiService.js` created
- [x] `Backend/src/controllers/chatController.js` created
- [x] `Backend/src/controllers/imageController.js` created
- [x] `Backend/src/controllers/animationController.js` created
- [x] `Backend/src/controllers/storyController.js` created
- [x] `Backend/src/controllers/adController.js` created
- [x] `Backend/src/controllers/transformController.js` created
- [x] `Backend/src/routes/index.js` created
- [x] `Backend/src/app.js` created
- [x] `Backend/index.js` updated to simple entry point
- [x] `helmet` and `uuid` npm packages installed
- [x] `Home.jsx` chat bug fixed
- [x] `GenerateAD.jsx` hardcoded brand removed
- [x] `TransformPhoto.jsx` hardcoded era/style removed, dropdowns added
- [x] `Navbar.jsx` placeholder user removed
- [x] `About.jsx` real content added
- [x] `ChatUI.jsx` response reading updated
- [x] Both servers restart and all existing features still work
- [x] Test: send a chat message on Home page — response should appear
- [x] Test: generate an ad — should work without brand being hardcoded

---

---

# PHASE 2 — AUTHENTICATION SYSTEM

**STATUS:** [ DONE ]
**Goal:** Users can register, log in, log out. Sessions are secure with JWT.
**Depends on:** Phase 1 complete
**Estimated Time:** 2–3 days

---

## 2.1 — Install Required Packages

```bash
cd Backend
npm install bcryptjs jsonwebtoken cookie-parser express-rate-limit
```

```bash
cd frontend
npm install
# No new packages needed yet — will use axios for auth calls
```

---

## 2.2 — Backend: Auth Files to Create

### Folder additions inside `Backend/src/`:
```
Backend/src/
├── services/
│   └── authService.js       ← NEW
├── controllers/
│   └── authController.js    ← NEW
├── routes/
│   └── authRoutes.js        ← NEW
├── middleware/
│   ├── authenticate.js      ← NEW (JWT verification middleware)
│   └── rateLimiter.js       ← NEW
└── models/
    └── userStore.js         ← NEW (in-memory until Phase 3 adds DB)
```

**File:** `Backend/src/models/userStore.js`
```
NOTE: This is a TEMPORARY in-memory user store.
It gets replaced in Phase 3 with a real PostgreSQL database.
This is intentional — it lets us build auth logic without DB dependency first.

Store users as an array in memory.
Each user object: { id, email, name, passwordHash, createdAt, providers: [] }
Provide functions: findByEmail(), findById(), createUser(), updateUser()
```

**File:** `Backend/src/services/authService.js`
```
Responsibilities:
- hashPassword(plaintext) → returns bcrypt hash
- verifyPassword(plaintext, hash) → returns boolean
- generateToken(userId) → returns signed JWT (use JWT_SECRET from env)
- verifyToken(token) → returns decoded payload or throws
- Token expiry: read from JWT_EXPIRES_IN env var (default '7d')
- Never log passwords or tokens
```

**File:** `Backend/src/middleware/authenticate.js`
```
This middleware verifies JWT on protected routes.

How it works:
1. Read token from Authorization header: "Bearer <token>"
   OR from httpOnly cookie named 'nb_token'
2. Verify using authService.verifyToken()
3. If valid: attach user to req.user = { id, email, name }
4. If invalid/missing: return 401 error using responseHelper.error()
5. Call next() if valid

Usage: app.use('/api/protected-route', authenticate, controller)
```

**File:** `Backend/src/middleware/rateLimiter.js`
```javascript
const rateLimit = require('express-rate-limit');

// Strict limit for auth endpoints (prevent brute force)
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 10,                    // 10 attempts per window
  message: { success: false, error: { code: 'RATE_LIMITED', message: 'Too many attempts. Try again in 15 minutes.' }},
  standardHeaders: true,
  legacyHeaders: false
});

// Normal limit for AI endpoints
const aiLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 30,              // 30 requests per minute
  message: { success: false, error: { code: 'RATE_LIMITED', message: 'Too many requests. Please slow down.' }}
});

// Strict limit for file uploads
const uploadLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 10
});

module.exports = { authLimiter, aiLimiter, uploadLimiter };
```

**File:** `Backend/src/controllers/authController.js`
```
Implement these functions:

register(req, res):
- Required fields: name, email, password
- Validate: email format, password min 8 chars
- Check if email already exists → error 'EMAIL_ALREADY_EXISTS'
- Hash password with bcrypt (12 rounds)
- Create user in userStore
- Generate JWT token
- Set cookie: httpOnly, secure (in production), sameSite: 'lax', maxAge: 7 days
- Return: { user: { id, name, email }, token }
- Never return passwordHash

login(req, res):
- Required fields: email, password
- Find user by email → if not found, return generic 'INVALID_CREDENTIALS' (never say 'email not found')
- Verify password with bcryptjs.compare()
- If wrong: return 401 'INVALID_CREDENTIALS'
- Generate JWT token
- Set cookie (same as register)
- Return: { user: { id, name, email }, token }

logout(req, res):
- Clear the 'nb_token' cookie
- Return success message

getMe(req, res):
- Protected route — requires authenticate middleware
- Return req.user (id, name, email)
- Used by frontend to check if still logged in on page load

updateProfile(req, res):
- Protected route
- Allowed to update: name only (for now)
- Return updated user
```

**File:** `Backend/src/routes/authRoutes.js`
```javascript
const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const { authenticate } = require('../middleware/authenticate');
const { authLimiter } = require('../middleware/rateLimiter');

router.post('/register', authLimiter, authController.register);
router.post('/login',    authLimiter, authController.login);
router.post('/logout',               authController.logout);
router.get('/me',        authenticate, authController.getMe);
router.put('/profile',   authenticate, authController.updateProfile);

module.exports = router;
```

**Update:** `Backend/src/routes/index.js`
```javascript
// Add this line:
router.use('/auth', require('./authRoutes'));
```

**Update:** `Backend/src/.env` — add these new variables:
```
JWT_SECRET=replace-this-with-a-long-random-string-at-least-64-chars
JWT_EXPIRES_IN=7d
```

---

## 2.3 — Frontend: Auth Files to Create

### New Frontend Files:
```
frontend/src/
├── contexts/
│   └── AuthContext.jsx       ← NEW: global auth state
├── hooks/
│   └── useAuth.js            ← NEW: hook to read auth context
├── services/
│   └── authService.js        ← NEW: API calls for auth
└── pages/
    ├── Login.jsx             ← NEW
    └── Register.jsx          ← NEW
```

**File:** `frontend/src/contexts/AuthContext.jsx`
```
Create a React Context that:
- Stores: { user: null | { id, name, email }, isLoading: true/false, isAuthenticated: bool }
- On mount: calls GET /api/auth/me to check if user is already logged in
- Provides functions: login(email, password), register(name, email, password), logout()
- login(): calls POST /api/auth/login, stores user in state
- logout(): calls POST /api/auth/logout, clears user state
- Wrap the whole app with this provider in main.jsx

Important: set axios withCredentials: true for cookie-based auth
```

**File:** `frontend/src/hooks/useAuth.js`
```javascript
import { useContext } from 'react';
import { AuthContext } from '../contexts/AuthContext';

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used inside AuthProvider');
  return context;
};
```

**File:** `frontend/src/pages/Login.jsx`
```
Build a clean login page with:
- Email input field
- Password input field (with show/hide toggle)
- Login button (disabled while loading)
- Error message display (friendly, not technical)
- Link to Register page
- On success: redirect to Home

Dark & Modern style:
- Dark background (#0a0a0f)
- Card centered on screen
- NanoBanana logo/name at top
- Blue submit button
```

**File:** `frontend/src/pages/Register.jsx`
```
Build a register page with:
- Name input
- Email input
- Password input (with show/hide)
- Confirm password input (validate match client-side)
- Register button
- Link to Login page
- Password strength indicator (simple: weak/medium/strong based on length + chars)
- On success: redirect to Home and show welcome message
```

**Update:** `frontend/src/App.jsx`
```
Add routes:
<Route path="/login"    element={<Login />} />
<Route path="/register" element={<Register />} />

Wrap everything with AuthProvider from AuthContext
```

**Update:** `frontend/src/components/Navbar.jsx`
```
- Read auth state using useAuth() hook
- If logged in: show user name in sidebar footer + logout button
- If not logged in: show "Sign In" and "Register" links
```

---

## 2.4 — Phase 2 Checklist

- [x] `bcryptjs`, `jsonwebtoken`, `cookie-parser`, `express-rate-limit` installed
- [x] `Backend/src/models/userStore.js` created
- [x] `Backend/src/services/authService.js` created
- [x] `Backend/src/middleware/authenticate.js` created
- [x] `Backend/src/middleware/rateLimiter.js` created
- [x] `Backend/src/controllers/authController.js` created
- [x] `Backend/src/routes/authRoutes.js` created
- [x] Auth routes added to main routes index
- [x] JWT_SECRET and JWT_EXPIRES_IN added to `.env`
- [x] `frontend/src/contexts/AuthContext.jsx` created
- [x] `frontend/src/hooks/useAuth.js` created
- [x] `frontend/src/services/authService.js` created
- [x] `frontend/src/pages/Login.jsx` created
- [x] `frontend/src/pages/Register.jsx` created
- [x] App.jsx wrapped with AuthProvider
- [x] Login and Register routes added to App.jsx
- [x] Navbar shows login/logout based on auth state
- [x] Test: register new user → redirected to home
- [x] Test: log out → user cleared
- [x] Test: log in again → user shows in navbar
- [x] Test: refresh page → still logged in (cookie persists)
- [x] Test: 11th login attempt in 15 min → rate limited

---

---

# PHASE 3 — DATABASE INTEGRATION

**STATUS:** [ IN PROGRESS ]
**Goal:** Replace in-memory user store with PostgreSQL. Add persistent conversations and messages.
**Depends on:** Phase 2 complete
**Estimated Time:** 3–4 days

---

## 3.1 — PostgreSQL Setup

### Install PostgreSQL locally (for development):
```bash
# macOS
brew install postgresql
brew services start postgresql

# Ubuntu/Debian
sudo apt install postgresql postgresql-contrib
sudo service postgresql start

# Create database
psql -U postgres
CREATE DATABASE nanobanana;
CREATE USER nanobanana_user WITH ENCRYPTED PASSWORD 'your-password-here';
GRANT ALL PRIVILEGES ON DATABASE nanobanana TO nanobanana_user;
\q
```

### Install npm packages:
```bash
cd Backend
npm install pg knex
npm install --save-dev knex  # for migrations CLI
```

### Add to `Backend/.env`:
```
DATABASE_URL=postgresql://nanobanana_user:your-password-here@localhost:5432/nanobanana
```

---

## 3.2 — Database Schema

**File to CREATE:** `Backend/src/database/migrations/`

### Migration 001 — Users table
```sql
-- File: 20260817_001_create_users.js (knex migration format)
-- Table: users

CREATE TABLE users (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email       VARCHAR(255) UNIQUE NOT NULL,
  name        VARCHAR(255) NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  created_at  TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at  TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_users_email ON users(email);
```

### Migration 002 — Projects table
```sql
CREATE TABLE projects (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  name        VARCHAR(255) NOT NULL,
  description TEXT,
  created_at  TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at  TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_projects_user_id ON projects(user_id);
```

### Migration 003 — Conversations table
```sql
CREATE TABLE conversations (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  project_id  UUID REFERENCES projects(id) ON DELETE SET NULL,
  title       VARCHAR(500),
  status      VARCHAR(50) DEFAULT 'active',
  created_at  TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at  TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_conversations_user_id ON conversations(user_id);
CREATE INDEX idx_conversations_project_id ON conversations(project_id);
```

### Migration 004 — Messages table
```sql
CREATE TABLE messages (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  conversation_id UUID NOT NULL REFERENCES conversations(id) ON DELETE CASCADE,
  role            VARCHAR(50) NOT NULL,  -- 'user' or 'assistant'
  content         TEXT NOT NULL,
  provider        VARCHAR(100),          -- e.g. 'gemini'
  model           VARCHAR(100),          -- e.g. 'gemini-1.5-flash'
  metadata        JSONB DEFAULT '{}',    -- extra info (tokens used, etc.)
  created_at      TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_messages_conversation_id ON messages(conversation_id);
```

### Migration 005 — Provider credentials table
```sql
-- Stores user's API keys (encrypted)
CREATE TABLE provider_credentials (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id      UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  provider     VARCHAR(100) NOT NULL,   -- 'gemini', 'openai', 'anthropic'
  encrypted_key TEXT NOT NULL,          -- encrypted API key
  is_active    BOOLEAN DEFAULT true,
  created_at   TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at   TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id, provider)
);
```

### Migration 006 — User preferences table
```sql
CREATE TABLE user_preferences (
  user_id           UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  default_provider  VARCHAR(100) DEFAULT 'gemini',
  default_model     VARCHAR(200),
  response_style    VARCHAR(50) DEFAULT 'balanced',
  language          VARCHAR(50) DEFAULT 'en',
  temperature       DECIMAL(3,2) DEFAULT 0.70,
  stream_responses  BOOLEAN DEFAULT true,
  save_conversations BOOLEAN DEFAULT true,
  updated_at        TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

---

## 3.3 — Database Connection & Repositories

**File:** `Backend/src/database/knex.js`
```javascript
const knex = require('knex');
const config = require('../config');

const db = knex({
  client: 'pg',
  connection: config.databaseUrl,
  pool: { min: 2, max: 10 },
  migrations: {
    tableName: 'knex_migrations',
    directory: './migrations'
  }
});

module.exports = db;
```

**File:** `Backend/src/repositories/userRepository.js`
```
Replace userStore.js with real DB queries.
Implement:
- findByEmail(email)
- findById(id)
- create({ name, email, passwordHash })
- updateName(id, name)
- delete(id)

All functions use knex db queries.
No SQL strings — use knex query builder.
```

**File:** `Backend/src/repositories/conversationRepository.js`
```
Implement:
- findByUserId(userId, limit = 20)
- findById(id)
- create({ userId, projectId, title })
- updateTitle(id, title)
- addMessage(conversationId, { role, content, provider, model, metadata })
- getMessages(conversationId, limit = 50)
- delete(id)
```

**File:** `Backend/src/repositories/projectRepository.js`
```
Implement:
- findByUserId(userId)
- findById(id)
- create({ userId, name, description })
- update(id, { name, description })
- delete(id)
```

### Update authController.js
- Replace all `userStore` calls with `userRepository` calls
- Everything else stays the same

---

## 3.4 — Phase 3 Checklist

- [ ] PostgreSQL installed and running locally
- [ ] `nanobanana` database created
- [ ] `pg` and `knex` npm packages installed
- [ ] DATABASE_URL added to `.env`
- [ ] `Backend/src/database/knex.js` created
- [ ] All 6 migration files created
- [ ] Migrations run successfully (`npx knex migrate:latest`)
- [ ] `userRepository.js` created (replaces userStore.js)
- [ ] `conversationRepository.js` created
- [ ] `projectRepository.js` created
- [ ] `authController.js` updated to use userRepository
- [ ] Test: register → user row appears in `users` table
- [ ] Test: login → JWT still works
- [ ] Test: user data persists after server restart

---

---

# PHASE 4 — PROVIDER ARCHITECTURE

**STATUS:** [ NOT STARTED ]
**Goal:** Abstract AI providers so any provider can be added/removed without changing orchestrator logic.
**Depends on:** Phase 3 complete
**Estimated Time:** 2–3 days

---

## 4.1 — Provider Interface Design

### New folder structure inside `Backend/src/services/ai/`:
```
Backend/src/services/ai/
├── providers/
│   ├── BaseProvider.js          ← abstract interface
│   ├── GeminiProvider.js        ← implements BaseProvider
│   ├── OpenAIProvider.js        ← implements BaseProvider (stub — fill later)
│   └── AnthropicProvider.js     ← implements BaseProvider (stub — fill later)
├── registry/
│   ├── providerRegistry.js      ← manages all available providers
│   └── modelRegistry.js         ← all known models + capabilities
└── index.js                     ← exports everything cleanly
```

**File:** `Backend/src/services/ai/providers/BaseProvider.js`
```javascript
// Abstract base class — all providers must implement these methods
// Throw 'NOT_IMPLEMENTED' for capabilities the provider doesn't support

class BaseProvider {
  constructor(apiKey) {
    if (new.target === BaseProvider) {
      throw new Error('BaseProvider is abstract. Extend it instead.');
    }
    this.apiKey = apiKey;
    this.name = 'base';        // Override in subclass: 'gemini', 'openai', etc.
    this.capabilities = [];    // Override in subclass: list of what this provider can do
  }

  // Generate text response
  // Must return: { content: string, model: string, provider: string }
  async generateText(prompt, options = {}) {
    throw new Error('NOT_IMPLEMENTED: generateText');
  }

  // Analyze an image
  // Must return: { content: string, model: string, provider: string }
  async analyzeImage(prompt, imageBuffer, mimeType, options = {}) {
    throw new Error('NOT_IMPLEMENTED: analyzeImage');
  }

  // Generate an image (only providers that support this)
  // Must return: { imageData: string (base64), mimeType: string, provider: string }
  async generateImage(prompt, options = {}) {
    throw new Error('NOT_IMPLEMENTED: generateImage');
  }

  // Generate structured JSON output
  // Must return: { data: object, provider: string }
  async generateStructuredOutput(prompt, schema, options = {}) {
    throw new Error('NOT_IMPLEMENTED: generateStructuredOutput');
  }

  // Check if this provider supports a capability
  supportsCapability(capability) {
    return this.capabilities.includes(capability);
  }

  // Test if API key is valid (make a cheap test call)
  // Must return: { valid: true } or throw with clear error
  async testConnection() {
    throw new Error('NOT_IMPLEMENTED: testConnection');
  }
}

module.exports = BaseProvider;
```

**File:** `Backend/src/services/ai/providers/GeminiProvider.js`
```
Extends BaseProvider.
name = 'gemini'
capabilities = ['general_chat', 'text_generation', 'summarization', 'story_generation',
                 'advertisement', 'image_analysis', 'animation_planning', 'content_rewriting',
                 'brainstorming', 'image_transformation']

NOTE: Gemini does NOT support image generation in the free tier.
     Set a capability flag for this and handle it properly.

Implement:
- generateText(): use GeminiService logic you already built in Phase 1
- analyzeImage(): send image + prompt to gemini-1.5-flash
- generateStructuredOutput(): prompt for JSON output, parse result
- testConnection(): send "Say hello" prompt, if it responds → valid
- Do NOT implement generateImage() (not supported) — return clear error

Constructor: takes apiKey, calls super(apiKey)
```

**File:** `Backend/src/services/ai/providers/OpenAIProvider.js`
```
Extends BaseProvider.
name = 'openai'
capabilities = ['general_chat', 'text_generation', 'summarization', 'story_generation',
                 'advertisement', 'image_generation', 'image_analysis', 'coding']

NOTE: This is a stub for now. Mark all methods with:
  throw new Error('OpenAI provider not yet configured');

The STRUCTURE is what matters now. Actual implementation comes when a user provides an OpenAI key.
Implement testConnection() as a stub that returns { valid: false, message: 'Not yet implemented' }
```

**File:** `Backend/src/services/ai/providers/AnthropicProvider.js`
```
Extends BaseProvider.
name = 'anthropic'
capabilities = ['general_chat', 'text_generation', 'summarization', 'story_generation',
                 'advertisement', 'document_analysis', 'coding', 'brainstorming']

Same as OpenAI — stub for now, structure is what matters.
```

**File:** `Backend/src/services/ai/registry/modelRegistry.js`
```javascript
// Central registry of all known models
// Agent adds new models here when adding new providers

const MODELS = {
  'gemini-1.5-flash': {
    provider: 'gemini',
    modelId: 'gemini-1.5-flash',
    displayName: 'Gemini 1.5 Flash',
    capabilities: ['general_chat', 'text_generation', 'summarization', 'story_generation',
                   'advertisement', 'image_analysis', 'animation_planning'],
    contextWindow: 1000000,
    inputModalities: ['text', 'image'],
    outputModalities: ['text'],
    isDefault: true,
    enabled: true
  },
  'gemini-1.5-pro': {
    provider: 'gemini',
    modelId: 'gemini-1.5-pro',
    displayName: 'Gemini 1.5 Pro',
    capabilities: ['general_chat', 'text_generation', 'summarization', 'story_generation',
                   'advertisement', 'image_analysis', 'document_analysis', 'coding'],
    contextWindow: 2000000,
    inputModalities: ['text', 'image'],
    outputModalities: ['text'],
    isDefault: false,
    enabled: true
  },
  // OpenAI models (stubs — enabled when provider is configured)
  'gpt-4o': {
    provider: 'openai',
    modelId: 'gpt-4o',
    displayName: 'GPT-4o',
    capabilities: ['general_chat', 'text_generation', 'image_analysis', 'coding'],
    contextWindow: 128000,
    inputModalities: ['text', 'image'],
    outputModalities: ['text'],
    isDefault: false,
    enabled: false
  },
  'gpt-4o-mini': {
    provider: 'openai',
    modelId: 'gpt-4o-mini',
    displayName: 'GPT-4o Mini',
    capabilities: ['general_chat', 'text_generation'],
    contextWindow: 128000,
    inputModalities: ['text'],
    outputModalities: ['text'],
    isDefault: false,
    enabled: false
  },
  // Anthropic models (stubs)
  'claude-sonnet-4-6': {
    provider: 'anthropic',
    modelId: 'claude-sonnet-4-6',
    displayName: 'Claude Sonnet',
    capabilities: ['general_chat', 'text_generation', 'coding', 'document_analysis', 'brainstorming'],
    contextWindow: 200000,
    inputModalities: ['text'],
    outputModalities: ['text'],
    isDefault: false,
    enabled: false
  }
};

const getModelsForProvider = (provider) =>
  Object.values(MODELS).filter(m => m.provider === provider);

const getModelsForCapability = (capability) =>
  Object.values(MODELS).filter(m => m.capabilities.includes(capability) && m.enabled);

const getModel = (modelId) => MODELS[modelId] || null;

module.exports = { MODELS, getModelsForProvider, getModelsForCapability, getModel };
```

**File:** `Backend/src/services/ai/registry/providerRegistry.js`
```javascript
// Manages available provider instances
// Creates and caches provider instances by API key

const GeminiProvider = require('../providers/GeminiProvider');
const OpenAIProvider = require('../providers/OpenAIProvider');
const AnthropicProvider = require('../providers/AnthropicProvider');

const PROVIDER_MAP = {
  gemini:    GeminiProvider,
  openai:    OpenAIProvider,
  anthropic: AnthropicProvider
};

class ProviderRegistry {
  constructor() {
    this.serverProviders = {}; // providers using server API keys
    this.initServerProviders();
  }

  initServerProviders() {
    // Initialize Gemini with server API key if available
    if (process.env.NANO_BANANA_API_KEY) {
      this.serverProviders['gemini'] = new GeminiProvider(process.env.NANO_BANANA_API_KEY);
    }
  }

  // Get a provider instance for a user's API key
  getProviderForUser(providerName, apiKey) {
    const ProviderClass = PROVIDER_MAP[providerName];
    if (!ProviderClass) throw new Error(`Unknown provider: ${providerName}`);
    return new ProviderClass(apiKey);
  }

  // Get a list of all supported provider names
  getSupportedProviders() {
    return Object.keys(PROVIDER_MAP);
  }

  // Get the server-level provider (uses env key)
  getServerProvider(providerName) {
    return this.serverProviders[providerName] || null;
  }
}

const registry = new ProviderRegistry();
module.exports = registry;
```

---

## 4.2 — Phase 4 Checklist

- [ ] `Backend/src/services/ai/providers/BaseProvider.js` created
- [ ] `Backend/src/services/ai/providers/GeminiProvider.js` created and working
- [ ] `Backend/src/services/ai/providers/OpenAIProvider.js` created (stub)
- [ ] `Backend/src/services/ai/providers/AnthropicProvider.js` created (stub)
- [ ] `Backend/src/services/ai/registry/modelRegistry.js` created
- [ ] `Backend/src/services/ai/registry/providerRegistry.js` created
- [ ] Existing controllers updated to use GeminiProvider instead of geminiService directly
- [ ] Test: Gemini chat works through new provider class
- [ ] Test: Calling unsupported method throws clear NOT_IMPLEMENTED error
- [ ] Test: testConnection() returns valid for correct Gemini key
- [ ] Test: testConnection() throws INVALID_API_KEY for wrong key

---

---

# PHASE 5 — AI ORCHESTRATOR

**STATUS:** [ NOT STARTED ]
**Goal:** Single `/api/ai` endpoint. Backend determines intent, capability, provider, and model automatically.
**Depends on:** Phase 4 complete
**Estimated Time:** 3–4 days

---

## 5.1 — Orchestrator Files to Create

```
Backend/src/services/ai/
├── orchestrator/
│   └── AIOrchestrator.js       ← main orchestrator class
├── intent/
│   └── intentDetector.js       ← classify user intent from message
├── context/
│   └── contextBuilder.js       ← assemble context from conversation history
└── selection/
    └── modelSelector.js        ← choose provider + model
```

**File:** `Backend/src/services/ai/intent/intentDetector.js`
```javascript
// Maps user messages to capability strings
// In Phase 5 this uses keyword matching
// In Phase 9 this can be upgraded to use an LLM for classification

const CAPABILITY_KEYWORDS = {
  image_generation: ['generate image', 'create image', 'draw', 'visualize', 'picture of', 'illustration'],
  image_analysis: ['analyze image', 'what is in this image', 'describe this photo', 'look at this'],
  story_generation: ['story', 'cartoon', 'narrative', 'tale', 'comic', 'characters'],
  advertisement: ['advertisement', 'ad copy', 'marketing', 'campaign', 'promote', 'brand'],
  animation_planning: ['animation', 'animate', 'motion', 'video concept', 'scene'],
  image_transformation: ['transform photo', 'time travel', 'change era', 'old style', 'vintage photo'],
  summarization: ['summarize', 'summary', 'tldr', 'key points', 'brief'],
  coding: ['code', 'function', 'bug', 'debug', 'program', 'script', 'algorithm'],
  general_chat: []  // fallback
};

function detectIntent(message, hasImage = false) {
  const lower = message.toLowerCase();

  // If image is attached, likely image analysis
  if (hasImage && !lower.includes('transform') && !lower.includes('era')) {
    return 'image_analysis';
  }

  for (const [capability, keywords] of Object.entries(CAPABILITY_KEYWORDS)) {
    if (capability === 'general_chat') continue;
    if (keywords.some(kw => lower.includes(kw))) {
      return capability;
    }
  }

  return 'general_chat';
}

module.exports = { detectIntent };
```

**File:** `Backend/src/services/ai/context/contextBuilder.js`
```
Purpose: Assemble context for the AI from various sources

buildContext(options):
  options: { userId, conversationId, projectId, currentMessage }

Returns: { systemPrompt, history, userMessage }

- Load last 10 messages from conversationRepository (if conversationId given)
- Load project info from projectRepository (if projectId given)
- Build system prompt based on capability
- Return assembled context

Keep context window in mind — do not send unlimited history.
Limit to last 10 messages max.
```

**File:** `Backend/src/services/ai/selection/modelSelector.js`
```
Purpose: Pick the best provider + model for the request

selectModel(options):
  options: {
    capability: string,
    userPreferences: object,   // from user_preferences table
    userCredentials: array,    // providers the user has connected
    explicitProvider: string,  // null if 'auto'
    explicitModel: string      // null if 'auto'
  }

Returns: { providerName: string, modelId: string, apiKey: string }

Selection priority (in order):
1. If user explicitly picked provider + model → use that
2. If user explicitly picked provider only → use that provider's best model for capability
3. If user has set a default provider in preferences → use that
4. Find any provider user has connected that supports the capability
5. Fall back to server's Gemini key (if available)
6. If nothing works → throw 'NO_PROVIDER_AVAILABLE' error

Never silently switch if user explicitly requested a specific provider.
```

**File:** `Backend/src/services/ai/orchestrator/AIOrchestrator.js`
```javascript
// The single brain of the backend
// ALL AI requests flow through here

class AIOrchestrator {
  constructor({ providerRegistry, modelSelector, intentDetector, contextBuilder, conversationRepository }) {
    this.providerRegistry = providerRegistry;
    this.modelSelector = modelSelector;
    this.intentDetector = intentDetector;
    this.contextBuilder = contextBuilder;
    this.conversationRepo = conversationRepository;
  }

  async process(request) {
    // request shape:
    // { userId, conversationId, projectId, message, attachments, preferences }

    const startTime = Date.now();

    // 1. Detect intent
    const hasImage = request.attachments?.some(a => a.type === 'image');
    const capability = this.intentDetector.detectIntent(request.message, hasImage);

    // 2. Load/create conversation
    let conversationId = request.conversationId;
    if (!conversationId && request.userId) {
      const convo = await this.conversationRepo.create({
        userId: request.userId,
        title: request.message.substring(0, 60)
      });
      conversationId = convo.id;
    }

    // 3. Build context (history, project info, system prompt)
    const context = await this.contextBuilder.buildContext({
      userId: request.userId,
      conversationId,
      projectId: request.projectId,
      currentMessage: request.message,
      capability
    });

    // 4. Select provider + model
    const selection = await this.modelSelector.selectModel({
      capability,
      userPreferences: request.userPreferences || {},
      userCredentials: request.userCredentials || [],
      explicitProvider: request.preferences?.provider !== 'auto' ? request.preferences?.provider : null,
      explicitModel: request.preferences?.model !== 'auto' ? request.preferences?.model : null
    });

    // 5. Get provider instance
    const provider = this.providerRegistry.getProviderForUser(selection.providerName, selection.apiKey);

    // 6. Execute the request
    let result;
    if (hasImage && request.attachments[0]) {
      result = await provider.analyzeImage(context.userMessage, request.attachments[0].buffer, request.attachments[0].mimeType);
    } else {
      result = await provider.generateText(context.systemPrompt + '\n\n' + context.userMessage);
    }

    // 7. Save messages to conversation
    if (conversationId && request.userId) {
      await this.conversationRepo.addMessage(conversationId, { role: 'user', content: request.message });
      await this.conversationRepo.addMessage(conversationId, {
        role: 'assistant',
        content: result.content,
        provider: selection.providerName,
        model: selection.modelId
      });
    }

    // 8. Return standardized response
    return {
      success: true,
      data: {
        type: 'text',
        content: result.content,
        capability,
        conversationId,
        provider: selection.providerName,
        model: selection.modelId
      },
      meta: {
        durationMs: Date.now() - startTime
      }
    };
  }
}

module.exports = AIOrchestrator;
```

**File:** `Backend/src/routes/aiRoutes.js`
```javascript
const express = require('express');
const router = express.Router();
const multer = require('multer');
const { authenticate } = require('../middleware/authenticate');
const { aiLimiter } = require('../middleware/rateLimiter');
const aiController = require('../controllers/aiController');

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) cb(null, true);
    else cb(new Error('Only image files allowed'), false);
  }
});

// Main AI entry point
// authenticate middleware is optional — guests can use server key
router.post('/', aiLimiter, upload.array('attachments', 5), aiController.process);

module.exports = router;
```

**File:** `Backend/src/controllers/aiController.js`
```
Single controller for the /api/ai endpoint.

process(req, res):
- Parse request body: { conversationId, projectId, message, preferences }
- Extract user from req.user (may be null for guests)
- Get user preferences from DB (if authenticated)
- Get user's provider credentials from DB (if authenticated)
- Call orchestrator.process(request)
- Return standardized response using responseHelper.success()
- Handle errors: map error codes to user-friendly messages
  - NO_PROVIDER_AVAILABLE → "No AI provider is configured. Add one in Settings."
  - INVALID_API_KEY → "Your API key is invalid. Check it in Settings."
  - CAPABILITY_NOT_SUPPORTED → "This provider doesn't support [capability]."
  - Other → "The AI service is temporarily unavailable."
```

### Update `Backend/src/routes/index.js`
```javascript
// Add the new unified AI route
router.use('/ai', require('./aiRoutes'));
```

---

## 5.2 — Frontend: Connect to /api/ai

**File to UPDATE:** `frontend/src/components/ChatUI.jsx`
```
Add an option to use the new /api/ai endpoint instead of feature-specific endpoints.
The ChatUI should accept a prop: useOrchestrator={true/false}

When useOrchestrator=true:
- Send to POST /api/ai with { message, preferences: { provider: 'auto', model: 'auto' } }
- Read response from response.data.data.content

When useOrchestrator=false (legacy):
- Keep the existing behavior for backward compatibility
```

---

## 5.3 — Phase 5 Checklist

- [ ] `intentDetector.js` created and working
- [ ] `contextBuilder.js` created
- [ ] `modelSelector.js` created
- [ ] `AIOrchestrator.js` created
- [ ] `aiController.js` created
- [ ] `aiRoutes.js` created and registered
- [ ] `POST /api/ai` endpoint responds correctly
- [ ] Test: send "Tell me a joke" → capability = general_chat
- [ ] Test: send "Write a story about a cat" → capability = story_generation
- [ ] Test: send "Create an ad for my shoe brand" → capability = advertisement
- [ ] Test: conversation is saved to DB after request
- [ ] Test: second request with same conversationId loads history
- [ ] Old endpoints still work (backward compatibility)

---

---

# PHASE 6 — SETTINGS SYSTEM

**STATUS:** [ NOT STARTED ]
**Goal:** Users can manage AI providers, API keys, model preferences, and app preferences.
**Depends on:** Phase 5 complete
**Estimated Time:** 3–4 days

---

## 6.1 — Backend: Provider Credential Management

**Install encryption package:**
```bash
cd Backend
npm install node-crypto-js
# OR use Node's built-in crypto module — no extra package needed
```

**File:** `Backend/src/services/encryptionService.js`
```
Use Node.js built-in 'crypto' module.
Encryption: AES-256-GCM

Functions:
- encrypt(plaintext) → returns { iv, encryptedData, authTag } as a combined base64 string
- decrypt(encryptedString) → returns plaintext

ENCRYPTION_KEY must come from environment variable: ENCRYPTION_KEY
Generate a secure key: node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
Add to .env: ENCRYPTION_KEY=your-generated-key

NEVER log the encryption key.
NEVER return encrypted data to the frontend as-is.
```

**Add to `.env`:**
```
ENCRYPTION_KEY=generate-with-node-command-above
```

**File:** `Backend/src/controllers/settingsController.js`
```
Implement these functions (all require authentication):

getProviders(req, res):
- Return list of providers user has connected
- NEVER return the actual API key in the response
- Return: [{ provider: 'gemini', isConnected: true, isActive: true, connectedAt: '...' }]

addProvider(req, res):
- Required: provider name, apiKey
- Test the API key first using provider.testConnection()
- If invalid: return error 'INVALID_API_KEY'
- If valid: encrypt the key using encryptionService.encrypt()
- Save encrypted key to provider_credentials table
- Return: { provider: 'gemini', isConnected: true } (no key in response)

removeProvider(req, res):
- Delete provider_credentials row for this user + provider
- Return success

testProvider(req, res):
- Load encrypted key from DB
- Decrypt it
- Call provider.testConnection()
- Return: { valid: true/false, message: string }

getPreferences(req, res):
- Return user_preferences row for this user

updatePreferences(req, res):
- Validate fields (no unknown fields allowed)
- Update user_preferences row
- Return updated preferences
```

**File:** `Backend/src/routes/settingsRoutes.js`
```javascript
const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/authenticate');
const settingsController = require('../controllers/settingsController');

// All settings routes require authentication
router.use(authenticate);

router.get('/providers',              settingsController.getProviders);
router.post('/providers',             settingsController.addProvider);
router.delete('/providers/:provider', settingsController.removeProvider);
router.post('/providers/:provider/test', settingsController.testProvider);

router.get('/preferences',            settingsController.getPreferences);
router.put('/preferences',            settingsController.updatePreferences);

module.exports = router;
```

**Register in `Backend/src/routes/index.js`:**
```javascript
router.use('/settings', require('./settingsRoutes'));
```

---

## 6.2 — Frontend: Settings Pages

### New files to create:
```
frontend/src/pages/Settings/
├── index.jsx                  ← Settings layout with tabs
├── AccountSettings.jsx        ← Name, email, password
├── ProvidersSettings.jsx      ← Add/remove AI providers and keys
├── ModelSettings.jsx          ← Default model, temperature, etc.
├── BehaviorSettings.jsx       ← Response style, language
└── PrivacySettings.jsx        ← Delete data, conversation retention
```

**File:** `frontend/src/pages/Settings/index.jsx`
```
Settings page with left sidebar tabs:
- Account
- AI Providers ← most important
- Models
- AI Behavior
- Privacy

Dark & modern style matching rest of app.
Each tab renders the appropriate sub-component.
```

**File:** `frontend/src/pages/Settings/ProvidersSettings.jsx`
```
Show cards for each provider:
┌─────────────────────────────────────┐
│ 🟢 Google Gemini                    │
│    Status: Connected                │
│    [Test Connection] [Remove]       │
└─────────────────────────────────────┘

┌─────────────────────────────────────┐
│ ⚪ OpenAI                            │
│    Status: Not connected            │
│    API Key: [_________________] 👁  │
│    [Connect]                        │
└─────────────────────────────────────┘

┌─────────────────────────────────────┐
│ ⚪ Anthropic                         │
│    Status: Not connected            │
│    API Key: [_________________] 👁  │
│    [Connect]                        │
└─────────────────────────────────────┘

Behavior:
- Password input for API key (with show/hide)
- On Connect: POST /api/settings/providers with { provider, apiKey }
- Show loading spinner during connection test
- On success: show green "Connected" badge
- On failure: show friendly error message
- NEVER display a saved API key back — show "•••••••••" placeholder
- Test Connection: POST /api/settings/providers/:name/test
- Remove: DELETE /api/settings/providers/:name with confirm dialog
```

**File:** `frontend/src/pages/Settings/ModelSettings.jsx`
```
Settings form with:
- Default Provider dropdown (only shows connected providers)
- Default Model dropdown (populated based on selected provider)
- Temperature slider (0.0 to 1.0, step 0.1)
- Response Style radio buttons: Concise / Balanced / Detailed
- Stream Responses toggle switch
- Save button
```

**Add route to App.jsx:**
```javascript
import Settings from './pages/Settings';
<Route path="/settings/*" element={<Settings />} />
```

**Add to Navbar.jsx:**
```javascript
{ path: '/settings', label: 'Settings', icon: '⚙️' }
```

---

## 6.3 — Phase 6 Checklist

- [ ] `encryptionService.js` created
- [ ] ENCRYPTION_KEY generated and added to `.env`
- [ ] `settingsController.js` created
- [ ] `settingsRoutes.js` created and registered
- [ ] `frontend/src/pages/Settings/index.jsx` created
- [ ] `frontend/src/pages/Settings/ProvidersSettings.jsx` created
- [ ] `frontend/src/pages/Settings/ModelSettings.jsx` created
- [ ] Settings route added to App.jsx
- [ ] Settings link added to Navbar
- [ ] Test: add Gemini key in Settings → key encrypted and saved
- [ ] Test: key never appears in API responses
- [ ] Test: Test Connection button works
- [ ] Test: Remove provider → deleted from DB
- [ ] Test: API key shown as ••••• in UI after saving

---

---

# PHASE 7 — AI WORKSPACE UI

**STATUS:** [ NOT STARTED ]
**Goal:** A single, professional workspace for all AI interactions. Replace multiple separate chat pages.
**Depends on:** Phase 6 complete
**Estimated Time:** 4–5 days

---

## 7.1 — New Workspace Pages

```
frontend/src/pages/Workspace/
├── index.jsx                  ← Main workspace layout
├── ChatPanel.jsx              ← Message area
├── ControlPanel.jsx           ← Provider/model/capability selectors
├── ArtifactPanel.jsx          ← Sidebar showing saved outputs
└── ConversationHistory.jsx    ← List of past conversations
```

**File:** `frontend/src/pages/Workspace/index.jsx`
```
3-column layout:
LEFT SIDEBAR (280px):
  - New Chat button
  - Conversation list (from API)
  - Each item shows title + date

MAIN AREA:
  - Chat message list
  - Input bar with attachment button
  - Provider/Model selector dropdowns above input
  - Capability auto-detected but shown in UI

RIGHT PANEL (320px, collapsible):
  - Saved artifacts for this conversation
  - Each artifact has: copy, download, delete buttons

The workspace replaces these separate pages:
  - CartoonStory.jsx
  - GenerateAD.jsx
  - GenerateImg.jsx
  - GenerateAnimation.jsx

Keep old pages but add a banner:
  "This feature has moved to the AI Workspace → [Open Workspace]"
```

**File:** `frontend/src/pages/Workspace/ControlPanel.jsx`
```
Row of selectors above the chat input:
[ Provider: Auto ▼ ]  [ Model: Auto ▼ ]  [ Advanced ▼ ]

Provider dropdown options:
- Auto (recommended)
- Google Gemini (only if connected)
- OpenAI (only if connected)
- Anthropic (only if connected)

Model dropdown:
- Updates based on selected provider
- Shows only models capable of detected capability

Advanced settings (collapsible):
- Temperature slider
- Max output tokens
- System instruction textarea
```

**Add routes to App.jsx:**
```javascript
import Workspace from './pages/Workspace';
<Route path="/workspace"   element={<Workspace />} />
<Route path="/workspace/:conversationId" element={<Workspace />} />
```

---

## 7.2 — Phase 7 Checklist

- [ ] Workspace main layout created (3-column)
- [ ] ChatPanel created
- [ ] ControlPanel with provider/model selectors
- [ ] ArtifactPanel sidebar
- [ ] ConversationHistory sidebar list
- [ ] Workspace route added to App.jsx
- [ ] Workspace link in Navbar
- [ ] All AI requests go through /api/ai
- [ ] Test: start new conversation in Workspace
- [ ] Test: select Gemini provider → sends to Gemini
- [ ] Test: conversation history loads on sidebar
- [ ] Test: click past conversation → loads messages

---

---

# PHASE 8 — PROJECTS & ARTIFACTS

**STATUS:** [ NOT STARTED ]
**Goal:** Users can organize work into projects and save AI outputs as reusable artifacts.
**Depends on:** Phase 7 complete
**Estimated Time:** 3–4 days

---

## 8.1 — Artifact System

### New DB migration needed:
```sql
-- Migration 007
CREATE TABLE artifacts (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id         UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  conversation_id UUID REFERENCES conversations(id) ON DELETE SET NULL,
  project_id      UUID REFERENCES projects(id) ON DELETE SET NULL,
  type            VARCHAR(100) NOT NULL,  -- 'text', 'story', 'advertisement', 'image-description'
  title           VARCHAR(500),
  content         TEXT NOT NULL,
  version         INTEGER DEFAULT 1,
  parent_id       UUID REFERENCES artifacts(id),  -- for versioning
  metadata        JSONB DEFAULT '{}',
  created_at      TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_artifacts_user_id     ON artifacts(user_id);
CREATE INDEX idx_artifacts_project_id  ON artifacts(project_id);
```

### Backend routes to add to `settingsRoutes.js`:
```
GET  /api/artifacts              ← list user's artifacts
GET  /api/artifacts/:id         ← get one artifact
POST /api/artifacts             ← save new artifact
PUT  /api/artifacts/:id         ← update artifact title
DELETE /api/artifacts/:id       ← delete artifact
POST /api/artifacts/:id/version ← create new version from existing
```

### Frontend:
```
frontend/src/pages/Projects/
├── index.jsx           ← Project list
├── ProjectDetail.jsx   ← Single project with its conversations + artifacts
└── ArtifactViewer.jsx  ← View/edit a single artifact

Artifact actions on each item:
- 📋 Copy
- 📥 Download as .txt
- 🔄 Regenerate (sends original prompt back to /api/ai)
- ✏️ Edit title
- 🗑️ Delete
- ➕ Add to project
```

---

## 8.2 — Phase 8 Checklist

- [ ] Artifacts migration created and run
- [ ] Artifact repository created
- [ ] Artifact routes and controller created
- [ ] Projects page created
- [ ] Project detail page created
- [ ] Artifact viewer created
- [ ] Workspace saves artifacts automatically
- [ ] Test: generate content → save as artifact
- [ ] Test: create a project → add artifact to it
- [ ] Test: view artifact history (versions)
- [ ] Test: download artifact as text file

---

---

# PHASE 9 — ADVANCED AI FEATURES

**STATUS:** [ NOT STARTED ]
**Goal:** Streaming responses, provider fallback, multi-step workflows.
**Depends on:** Phase 8 complete
**Estimated Time:** 4–6 days

---

## 9.1 — Streaming Responses

**Backend:**
```
In aiController.js, detect if client accepts streaming:
If yes:
  - Set headers: Content-Type: text/event-stream, Cache-Control: no-cache
  - Send chunks as: data: {"chunk": "text here"}\n\n
  - End with: data: [DONE]\n\n
  - GeminiProvider.generateTextStream() — use Gemini streaming API

If no (fallback):
  - Return full response as before
```

**Frontend:**
```
In ChatPanel.jsx:
- Detect streaming response (Content-Type: text/event-stream)
- Use EventSource or fetch with ReadableStream
- Append each chunk to the current message as it arrives
- Show typing cursor ▋ while streaming
- When [DONE] received, mark message complete
```

---

## 9.2 — Provider Fallback

```
In AIOrchestrator.js, wrap provider call in try/catch.
If provider fails with SERVICE_UNAVAILABLE or RATE_LIMITED:
  - Check if user has automatic_fallback: true in preferences
  - If yes: find another provider that supports the capability
  - If no: return error to user with message about which provider failed
  - Never silently switch without logging it
```

---

## 9.3 — Phase 9 Checklist

- [ ] Streaming implemented in GeminiProvider
- [ ] Streaming implemented in aiController
- [ ] Frontend renders streaming messages
- [ ] Provider fallback logic implemented
- [ ] Test: chat message streams in character by character
- [ ] Test: when primary provider fails, fallback activates (if enabled)

---

---

# PHASE 10 — PRODUCTION & TESTING

**STATUS:** [ NOT STARTED ]
**Goal:** Tests, security audit, monitoring, deployment-ready.
**Depends on:** Phase 9 complete
**Estimated Time:** 5–7 days

---

## 10.1 — Testing

**Install:**
```bash
cd Backend
npm install --save-dev jest supertest

cd frontend
npm install --save-dev vitest @testing-library/react @testing-library/jest-dom
```

**Backend tests to write:**
```
Backend/tests/
├── unit/
│   ├── geminiProvider.test.js    ← test generateText, cleanText, testConnection
│   ├── intentDetector.test.js   ← test all capability detections
│   ├── modelSelector.test.js    ← test priority logic
│   └── encryptionService.test.js ← test encrypt/decrypt round-trip
├── integration/
│   ├── auth.test.js              ← register, login, logout, JWT validation
│   ├── ai.test.js                ← POST /api/ai full flow
│   └── settings.test.js         ← add/remove provider, get preferences
```

**Critical flow to test end-to-end:**
```
1. User sends message to POST /api/ai
2. intentDetector classifies it
3. modelSelector picks provider
4. Provider generates response
5. Response saved to conversation
6. UI displays result
```

---

## 10.2 — Security Audit Checklist

- [ ] No API keys in any committed files
- [ ] CORS restricted to frontend URL only
- [ ] All inputs validated before processing
- [ ] File uploads validated (MIME type checked server-side)
- [ ] Rate limiting on all endpoints
- [ ] JWT secrets are long random strings (not guessable)
- [ ] Passwords hashed with bcrypt (min 10 rounds)
- [ ] No stack traces returned in API errors
- [ ] All sensitive fields redacted from logs
- [ ] HttpOnly cookies used for JWT
- [ ] Helmet middleware configured
- [ ] Database credentials not in code

---

## 10.3 — Deployment Checklist

```
Environment variables for production (add to hosting platform):
  NODE_ENV=production
  PORT=5000
  FRONTEND_URL=https://your-production-frontend-url.com
  NANO_BANANA_API_KEY=your-real-key
  JWT_SECRET=long-random-string
  ENCRYPTION_KEY=64-char-hex-string
  DATABASE_URL=your-production-postgres-url

Frontend:
  VITE_API_URL=https://your-production-backend-url.com
```

**Recommended hosting:**
- Frontend: Vercel or Netlify (free tier fine)
- Backend: Railway or Render (PostgreSQL included)
- Or: Both on Railway (full-stack)

---

---

# EDIT OPERATIONS GUIDE

## How to Mark Progress

When your agent completes a phase or task, update this document:

### Change phase status:
Find: `**STATUS:** [ NOT STARTED ]`
Replace with: `**STATUS:** [ DONE ]`

### Check off tasks:
Find: `- [ ] Task description`
Replace with: `- [x] Task description`

---

## How to Report What Was Done

After each phase, your agent should report in this format:

```
PHASE X COMPLETION REPORT
Status: DONE / PARTIALLY DONE / BLOCKED

Files Created:
- Backend/src/services/geminiService.js
- ...

Files Modified:
- Backend/index.js
- ...

Files Deleted:
- Backend/photoTransformOptions.js

Issues Found:
- [describe any problems]

Tests Passed:
- [list what was tested]

Next: Ready for Phase X+1 / Blocked by [reason]
```

---

## How to Add New Features (not in this plan)

Add a new section at the bottom of this file:

```markdown
# FEATURE: [Feature Name]
**Requested:** [date]
**Status:** [ NOT STARTED ]
**Depends on:** Phase X

## What it does:
[description]

## Files to create:
- ...

## Files to modify:
- ...

## Checklist:
- [ ] ...
```

---

## YouTube Studio Feature (Already Implemented)

The YouTube Studio feature was implemented in a previous session.
Files delivered:
- `Backend/controllers/youtubeController.js`
- `Backend/routes/youtubeRoutes.js`
- `frontend/src/pages/YouTubeStudio.jsx`
- Updated: `Backend/index.js`, `frontend/src/App.jsx`, `frontend/src/components/Navbar.jsx`, `frontend/src/pages/Home.jsx`, `frontend/src/index.css`

**STATUS:** [ PENDING INTEGRATION — not yet applied to codebase ]

These files must be applied BEFORE starting Phase 1 of this roadmap.

---

# QUICK REFERENCE

## API Endpoints Summary

| Method | Path | Auth Required | Description |
|--------|------|--------------|-------------|
| POST | /api/auth/register | No | Register new user |
| POST | /api/auth/login | No | Login |
| POST | /api/auth/logout | No | Logout (clears cookie) |
| GET | /api/auth/me | Yes | Get current user |
| POST | /api/ai | Optional | Main AI endpoint (orchestrated) |
| POST | /api/chat | No | Legacy chat |
| POST | /api/generate-image | No | Legacy image |
| POST | /api/generate-animation | No | Legacy animation |
| POST | /api/cartoon-story | No | Legacy cartoon |
| POST | /api/generate-ad | No | Legacy ad |
| POST | /api/transform-photo | No | Legacy transform |
| POST | /api/youtube/generate-all | No | YouTube full package |
| POST | /api/youtube/script | No | YouTube script |
| POST | /api/youtube/titles-descriptions | No | Titles + description |
| POST | /api/youtube/seo-tags | No | SEO tags |
| POST | /api/youtube/thumbnail-ideas | No | Thumbnail concepts |
| POST | /api/youtube/content-ideas | No | Niche video ideas |
| GET | /api/settings/providers | Yes | List connected providers |
| POST | /api/settings/providers | Yes | Add provider + API key |
| DELETE | /api/settings/providers/:name | Yes | Remove provider |
| POST | /api/settings/providers/:name/test | Yes | Test connection |
| GET | /api/settings/preferences | Yes | Get preferences |
| PUT | /api/settings/preferences | Yes | Update preferences |
| GET | /api/artifacts | Yes | List artifacts |
| POST | /api/artifacts | Yes | Save artifact |
| DELETE | /api/artifacts/:id | Yes | Delete artifact |
| GET | /health | No | Health check |

## Frontend Routes Summary

| Path | Page | Auth Required |
|------|------|--------------|
| / | Home | No |
| /login | Login | No (redirect if logged in) |
| /register | Register | No (redirect if logged in) |
| /workspace | AI Workspace | No (limited without auth) |
| /workspace/:id | Workspace with loaded convo | No |
| /youtube-studio | YouTube Content Generator | No |
| /cartoon-studio | Cartoon Story (legacy) | No |
| /ad-maker | Ad Maker (legacy) | No |
| /time-travel | Time Travel Camera (legacy) | No |
| /generate-image | Image Generator (legacy) | No |
| /generate-animation | Animation Maker (legacy) | No |
| /projects | Projects list | Yes |
| /projects/:id | Project detail | Yes |
| /settings | Settings | Yes |
| /settings/providers | Provider settings | Yes |
| /about | About | No |

## npm Packages by Phase

| Phase | Package | Location |
|-------|---------|---------|
| 1 | helmet, uuid | Backend |
| 2 | bcryptjs, jsonwebtoken, cookie-parser, express-rate-limit | Backend |
| 3 | pg, knex | Backend |
| 10 | jest, supertest | Backend (dev) |
| 10 | vitest, @testing-library/react | Frontend (dev) |

---

*Document maintained by: Development Agent*
*Repository: https://github.com/Patilpradnesh/NBanana_AI*
