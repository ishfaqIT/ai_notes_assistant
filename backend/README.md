# AI Notes Assistant - Backend Setup

## Quick Start

1. **Install dependencies:**
   ```
   cd backend
   npm install
   ```

2. **Database Setup:**
   ```
   node init-script.js
   ```
   Or visit `http://localhost:5000/api/db/init` after starting server.

3. **Environment Setup (.env):**
   ```
   OPENAI_API_KEY=sk-your-openai-key
   SILICONFLOW_API_KEY=sk-your-siliconflow-key
   GEMINI_API_KEY=your-gemini-key
   STRIPE_SECRET_KEY=sk_test_...
   STRIPE_WEBHOOK_SECRET=whsec_...
   STRIPE_PRICE_ID=price_...
   JWT_SECRET=supersecret
   DB_HOST=localhost
   DB_USER=root
   DB_PASSWORD=
   ```
   Copy backend/.env.example → .env

4. **Start Server:**
   ```
   npm start
   ```
   Server runs on http://localhost:5000

## Endpoints
- `/api/auth/register` - Create account
- `/api/auth/login` - Login
- `/api/notes/generate` - AI Generate Notes
- `/api/features/exam-mode` - Exam Mode Notes
- `/api/features/quiz` - Generate Quiz
- etc.

## Frontend
```
cd ../frontend
npm install
npm run dev
```

## Tech Stack
- Express.js + MySQL
- OpenAI-compatible + Gemini AI providers (OpenAI / SiliconFlow / Gemini)
- JWT Auth
- CORS enabled for frontend

---

*AI integration ready (OpenAI / SiliconFlow / Gemini)! 🚀*
