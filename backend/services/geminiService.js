// AI Service — OpenAI (GPT-4o-mini) + Google Gemini (free tier: https://aistudio.google.com/apikey)
const OpenAI = require('openai');
const { GoogleGenAI } = require('@google/genai');

const getOpenAIKey = () =>
  process.env.OPENAI_API_KEY || process.env.BLACKBOX_API_KEY || process.env.SILICONFLOW_API_KEY;
const getGeminiKey = () => process.env.GEMINI_API_KEY || process.env.GOOGLE_AI_API_KEY;

const getApiKey = getOpenAIKey;

const getOpenAIClient = () => {
  const apiKey = getOpenAIKey();
  if (!apiKey) {
    throw new Error('OPENAI_API_KEY is missing');
  }
  return new OpenAI({ apiKey });
};

const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));

const mapOpenAIError = (error) => {
  const status = error?.status || error?.code;
  const message = error?.message || 'Unknown API error';

  if (status === 401 || /incorrect api key|invalid api key|api key/i.test(message)) {
    return 'Invalid/missing API key';
  }
  if (status === 429 || /rate limit|quota/i.test(message)) {
    return 'Rate limit or quota exceeded';
  }
  if ((typeof status === 'number' && status >= 500) || /timeout|network|socket|fetch failed|econnreset/i.test(message)) {
    return 'OpenAI service temporarily unavailable';
  }
  return message;
};

const callOpenAI = async (prompt, maxTokens = 1500) => {
  if (!getOpenAIKey()) {
    return { success: false, error: 'OpenAI API key not configured' };
  }

  let attempt = 0;
  const maxAttempts = 2; // one retry for transient errors

  while (attempt < maxAttempts) {
    try {
      const client = getOpenAIClient();
      const response = await client.chat.completions.create({
        model: 'gpt-4o-mini',
        messages: [{ role: 'user', content: prompt }],
        max_tokens: maxTokens,
        temperature: 0.7,
      });
      const content = response?.choices?.[0]?.message?.content?.trim();
      if (!content) {
        throw new Error('Empty response from OpenAI');
      }
      return { success: true, content };
    } catch (error) {
      const mappedError = mapOpenAIError(error);
      const status = error?.status;
      const isTransient = status === 429 || (typeof status === 'number' && status >= 500) || /temporarily unavailable|network|timeout/i.test(mappedError);

      console.error(`OpenAI API Error (attempt ${attempt + 1}/${maxAttempts}):`, error.message);

      attempt += 1;
      if (isTransient && attempt < maxAttempts) {
        await sleep(800);
        continue;
      }

      return {
        success: false,
        error: mappedError
      };
    }
  }

  return {
    success: false,
    error: 'OpenAI service temporarily unavailable'
  };
};

const mapGeminiError = (error) => {
  const message = error?.message || 'Unknown Gemini error';
  const status = error?.status ?? error?.statusCode;
  if (status === 401 || status === 403 || /api key|permission|unauthorized/i.test(message)) {
    return 'Invalid or missing Gemini API key';
  }
  if (status === 429 || /rate|quota|resource exhausted/i.test(message)) {
    return 'Gemini rate limit or quota exceeded (free tier has limits)';
  }
  if ((typeof status === 'number' && status >= 500) || /timeout|network|econnreset|fetch/i.test(message)) {
    return 'Gemini service temporarily unavailable';
  }
  return message;
};

const callGemini = async (prompt, maxTokens = 1500) => {
  const apiKey = getGeminiKey();
  if (!apiKey) {
    return { success: false, error: 'Gemini API key not configured' };
  }

  const model = process.env.GEMINI_MODEL || 'gemini-2.0-flash';
  let attempt = 0;
  const maxAttempts = 2;

  while (attempt < maxAttempts) {
    try {
      const ai = new GoogleGenAI({ apiKey });
      const response = await ai.models.generateContent({
        model,
        contents: prompt,
        config: {
          maxOutputTokens: maxTokens,
          temperature: 0.7,
        },
      });
      const content = typeof response.text === 'string' ? response.text.trim() : '';
      if (!content) {
        return { success: false, error: 'Empty response from Gemini' };
      }
      return { success: true, content };
    } catch (error) {
      const mapped = mapGeminiError(error);
      const status = error?.status ?? error?.statusCode;
      const isTransient =
        status === 429 || (typeof status === 'number' && status >= 500) || /temporarily unavailable|timeout|network/i.test(mapped);

      console.error(`Gemini API Error (attempt ${attempt + 1}/${maxAttempts}):`, error.message);

      attempt += 1;
      if (isTransient && attempt < maxAttempts) {
        await sleep(800);
        continue;
      }
      return { success: false, error: mapped };
    }
  }

  return { success: false, error: 'Gemini service temporarily unavailable' };
};

const keySetupHint = () =>
  'Set OPENAI_API_KEY or SILICONFLOW_API_KEY (OpenAI-compatible) or free GEMINI_API_KEY (https://aistudio.google.com/apikey) in backend/.env';

const isQuotaOrRateLimitError = (msg = '') =>
  /rate limit|quota exceeded|quota|resource exhausted|429|too many requests/i.test(String(msg));

const noteGenerationFallbackBody = (topic, apiError) => {
  const err = apiError || 'Unknown error';
  const quota = isQuotaOrRateLimitError(err);

  let fixSection;
  if (quota) {
    fixSection = [
      '**What this usually means**',
      'Your API key is often valid — the provider is blocking the request because of **usage limits** (free-tier cap, billing, or burst rate limit).',
      '',
      '**What you can do**',
      '- Wait a while (sometimes until the next day) and generate again.',
      '- **OpenAI:** Check usage and billing at https://platform.openai.com/usage',
      '- **Use Gemini as backup (free key):** Get `GEMINI_API_KEY` from https://aistudio.google.com/apikey → add to `backend/.env` → set `AI_PROVIDER=gemini` so Gemini is tried first.',
      '- If both keys are set and you still see this, **both** accounts may be over limit — wait or upgrade.',
    ].join('\n');
  } else if (/not configured|No AI API key|Invalid\/missing|Invalid or missing|API key not configured/i.test(String(err))) {
    fixSection = `**Fix:** ${keySetupHint()}`;
  } else {
    fixSection = [
      '**Fix:**',
      `- ${keySetupHint()}`,
      '- If the key is already set, check the error above and your network connection.',
    ].join('\n');
  }

  return [
    '# ⛔ Generation Failed',
    '',
    `**API Error:** ${err}`,
    '',
    fixSection,
    '',
    '---',
    '',
    `**Your topic:** ${topic}`,
    '',
    '_You can edit this note and type your own summary below._',
  ].join('\n');
};

/** Short help block for feature modals (exam, quiz, etc.) */
const apiFailureHelpMarkdown = (apiError) => {
  if (isQuotaOrRateLimitError(apiError)) {
    return [
      '**Quota / rate limit** — key is usually OK; wait or check provider usage. Add free `GEMINI_API_KEY` + `AI_PROVIDER=gemini` to try Google first.',
      '',
      `More: ${keySetupHint()}`,
    ].join('\n');
  }
  return `**Fix:** ${keySetupHint()}`;
};

/** Tries OpenAI and/or Gemini based on keys and AI_PROVIDER (auto | openai | gemini). */
const callLLM = async (prompt, maxTokens = 1500) => {
  const hasOpenAI = Boolean(getOpenAIKey());
  const hasGemini = Boolean(getGeminiKey());

  if (!hasOpenAI && !hasGemini) {
    return { success: false, error: `No AI API key configured. ${keySetupHint()}` };
  }

  const prefer = (process.env.AI_PROVIDER || 'auto').toLowerCase();
  const order = [];
  if (prefer === 'gemini') {
    if (hasGemini) order.push('gemini');
    if (hasOpenAI) order.push('openai');
  } else if (prefer === 'openai') {
    if (hasOpenAI) order.push('openai');
    if (hasGemini) order.push('gemini');
  } else {
    if (hasOpenAI) order.push('openai');
    if (hasGemini) order.push('gemini');
  }

  let lastError = 'All AI providers failed';
  for (const provider of order) {
    const result = provider === 'openai' ? await callOpenAI(prompt, maxTokens) : await callGemini(prompt, maxTokens);
    if (result.success) return result;
    lastError = result.error || lastError;
  }

  return { success: false, error: lastError };
};

// ─────────────────────────────────────────────
// 1. GENERATE NOTES
// ─────────────────────────────────────────────
const generateNoteContent = async (topic, category, educationLevel) => {
  const prompt = `You are a world-class "Super Tutor". Generate educational notes for: "${topic}".
Category: ${category}. Level: ${educationLevel}.

Return ONLY clean Markdown with these sections:

## ⚡ Easy Summary
(2-sentence summary any student can understand.)

## 🧠 Key Concepts
(4-6 bullet points of the most important ideas with emojis.)

## 📊 Visual Diagram
(Generate ONE valid Mermaid.js diagram using 'graph TD' or 'flowchart TD' with 4-6 nodes. Wrap in \`\`\`mermaid block.)

## 📖 Deep Dive
(Clear structured explanation using simple language with sub-headings.)

## 🌍 Real-World Examples
(2 practical examples from everyday life.)

## 🔑 Memory Trick
(A mnemonic or rhyme to remember this topic.)

## 📝 Quick Quiz
(2 multiple-choice questions with answers.)

Return ONLY the Markdown.`;

  const result = await callLLM(prompt, 1800);
  if (!result.success) {
    const errMsg = result.error || 'Generation failed';
    return {
      success: false,
      error: errMsg,
      fallback: noteGenerationFallbackBody(topic, errMsg),
    };
  }
  return { success: true, content: result.content };
};

// ─────────────────────────────────────────────
// 2. INSIGHTS
// ─────────────────────────────────────────────
const generateInsights = async (notes) => {
  if (!notes || notes.length === 0) {
    return {
      highYieldTopics: ['Start studying!', 'Pick any topic', 'Generate your first note'],
      aiSuggestion: "You haven't generated any notes yet. Pick a topic and let's start!",
      weakAreaHint: 'N/A'
    };
  }

  const noteSummary = notes.slice(0, 10).map(n => `- ${n.topic} (${n.category})`).join('\n');
  const prompt = `You are a study coach. Based on these recent study topics:
${noteSummary}

Reply with ONLY valid JSON (no markdown, no extra text):
{"highYieldTopics":["topic1","topic2","topic3"],"aiSuggestion":"2-sentence motivation.","weakAreaHint":"one weak area to study next."}`;

  const result = await callLLM(prompt, 300);
  if (!result.success) {
    return {
      highYieldTopics: ['Keep studying!', 'Review your notes', 'Try a quiz'],
      aiSuggestion: `API temporarily unavailable. ${result.error}`,
      weakAreaHint: 'Try a quiz on your most recent topic.'
    };
  }
  
  try {
    let text = result.content.replace(/```json/g, '').replace(/```/g, '').trim();
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (jsonMatch) return JSON.parse(jsonMatch[0]);
    throw new Error('No valid JSON found');
  } catch (error) {
    console.error('JSON parse error:', error.message);
    return {
      highYieldTopics: ['Keep studying!', 'Review your notes', 'Try a quiz'],
      aiSuggestion: 'Great progress! Keep reviewing your notes consistently.',
      weakAreaHint: 'Try a quiz on your most recent topic.'
    };
  }
};

// ─────────────────────────────────────────────
// 3. EXAM MODE
// ─────────────────────────────────────────────
const generateExamModeNotes = async (topic, educationLevel) => {
  const prompt = `You are an Elite Exam Strategist. Generate high-yield exam notes for: "${topic}" at level: ${educationLevel}.

Return ONLY Markdown:
## 🎯 Exam Focus: ${topic}
(Why this topic matters in exams — 2-3 sentences.)

## 🔑 Key Definitions & Formulas
(Essential terms, formulas, and concepts that are frequently tested.)

## 📝 High-Yield Points
(Bulleted list of the most critical facts to memorize.)

## ⚠️ Common Mistakes
(Mistakes students make and exactly how to avoid them.)

## 📊 Concept Map
(ONE valid Mermaid.js diagram using 'graph TD'. Wrap in \`\`\`mermaid block.)

## 💡 Exam Day Tips
(3 actionable tips for answering questions on this topic.)

Return ONLY the Markdown.`;

  const result = await callLLM(prompt, 1500);
  if (!result.success) {
    return {
      success: false,
      error: result.error,
      fallback:
        '# ⛔ Exam Mode Unavailable\n\n**API Error:** ' +
        (result.error || 'Unknown') +
        '\n\n**Topic:** ' +
        topic +
        '\n\n**Manual Exam Prep:**\n• Review key concepts\n• Practice past papers\n• Focus on weak areas\n\n' +
        apiFailureHelpMarkdown(result.error),
    };
  }
  return { success: true, content: result.content };
};

// ─────────────────────────────────────────────
// 4. QUIZ
// ─────────────────────────────────────────────
const generateQuiz = async (topic, educationLevel) => {
  const prompt = `You are a Quiz Master. Create exactly 5 multiple-choice questions on: "${topic}" for level: ${educationLevel}.

Return ONLY Markdown in this exact format for each question:

### Question 1: [question text]
A) [option]
B) [option]
C) [option]
D) [option]
**Correct Answer: [A/B/C/D]**
*Explanation: [brief explanation]*

Repeat for all 5 questions. Return ONLY the Markdown.`;

  const result = await callLLM(prompt, 1500);
  if (!result.success) {
    return {
      success: false,
      error: result.error,
      fallback: '### Sample Quiz\n**Q1:** What is your main topic?\nA) Unknown B) API down\n**Ans: B**',
    };
  }
  return { success: true, content: result.content };
};

// ─────────────────────────────────────────────
// 5. QUICK REVISION
// ─────────────────────────────────────────────
const generateRevision = async (topic, educationLevel) => {
  const prompt = `You are a Memory Expert. Create a last-minute revision guide for: "${topic}" at level: ${educationLevel}.

Return ONLY Markdown:
## ⚡ Quick Refresh: ${topic}
- **Core Concept (10 words):** [summary]
- **3 Must-Know Facts:**
  1. [fact]
  2. [fact]
  3. [fact]
- **Key Formula or Law:** [text]
- **Memory Hook:** [mnemonic or association]

## 📋 Flashcard Q&A
(5 short Q&A pairs for quick review.)

Return ONLY the Markdown.`;

  const result = await callLLM(prompt, 900);
  if (!result.success) {
    return {
      success: false,
      error: result.error,
      fallback: '## Quick Revision\n- **Core:** Review basics\n- **Practice:** Solve problems'
    };
  }
  return { success: true, content: result.content };
};

// ─────────────────────────────────────────────
// 6. PREDICT QUESTIONS
// ─────────────────────────────────────────────
const predictQuestions = async (topic, educationLevel) => {
  const prompt = `You are a Master Examiner with 20 years of experience. Predict the most likely exam questions for: "${topic}" at level: ${educationLevel}.

Return ONLY Markdown:
## 🔮 Predicted Questions: ${topic}

### 📑 Multiple Choice (2 likely questions)
- [Predicted MCQ 1]
- [Predicted MCQ 2]

### 🖊️ Short Answer (2 likely questions)
- [Predicted short answer 1]
- [Predicted short answer 2]

### 📄 Long Answer / Case Study (1 likely question)
- [Predicted long-form question]

## 🌟 Examiner's Advice
(What examiners look for in a top answer on this topic.)

Return ONLY the Markdown.`;

  const result = await callLLM(prompt, 1200);
  if (!result.success) {
    return {
      success: false,
      error: result.error,
      fallback: '## Predicted Questions\n**MCQ:** Basic concepts\n**Short:** Explain key terms'
    };
  }
  return { success: true, content: result.content };
};

const isAiConfigured = () => Boolean(getOpenAIKey() || getGeminiKey());

/** Plain text for API / UI when note generation fails (not the saved markdown). */
const plainHelpForNoteGenerationError = (apiError) => {
  const err = String(apiError || '');
  if (isQuotaOrRateLimitError(err)) {
    return [
      'Quota or rate limit — your keys may still be valid.',
      'Wait and try again, check OpenAI usage (platform.openai.com), or use a free Gemini key from aistudio.google.com/apikey with AI_PROVIDER=gemini in backend/.env.',
      'Open the newest saved note below for the full explanation.',
    ].join(' ');
  }
  if (/not configured|No AI API key|Invalid\/missing|Invalid or missing|API key not configured/i.test(err)) {
    return keySetupHint();
  }
  return `${err} — ${keySetupHint()}`;
};

module.exports = {
  generateNoteContent,
  generateInsights,
  generateExamModeNotes,
  generateQuiz,
  generateRevision,
  predictQuestions,
  isAiConfigured,
  getOpenAIKey,
  getGeminiKey,
  plainHelpForNoteGenerationError,
};
